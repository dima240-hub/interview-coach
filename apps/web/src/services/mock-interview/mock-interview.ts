import { generateText, type LanguageModel, Output } from "ai";
import type { z } from "zod";
import { MAX_OUTPUT_TOKENS, REASONING, TIMEOUT_MS } from "@/constants/ai";
import { getModel } from "@/lib/ai";
import { clarificationPrompt } from "@/prompts/clarification";
import { interviewerPrompt } from "@/prompts/interviewer";
import {
  clarificationReplySchema,
  type InterviewerReply,
  interviewerReplySchema,
} from "@/schemas/interviewer-reply";
import type { MockInterviewContext, MockInterviewMessage } from "@/schemas/mock-interview";
import { type InterviewProgress, interviewProgress } from "@/utils/interview-progress";

const CLOSING_REMARKS =
  "That was the last Interview Question, so the Mock Interview ends here. Thank you for your time.";

const DEFAULT_TRANSITION = "Thank you.";

export type InterviewerTurn = {
  text: string;
  questionIndex: number;
  endsMockInterview: boolean;
  isClarification?: boolean;
};

type ModelCall = {
  messages: MockInterviewMessage[];
  model: LanguageModel;
  abortSignal: AbortSignal;
};

async function generateReply<Reply>(
  instructions: string,
  schema: z.ZodType<Reply>,
  { messages, model, abortSignal }: ModelCall,
): Promise<Reply> {
  const { output } = await generateText({
    model,
    instructions,
    messages: messages.map(({ role, content }) => ({ role, content })),
    output: Output.object({ schema }),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    reasoning: REASONING,
    abortSignal,
  });
  return output;
}

async function generateClarification(
  context: MockInterviewContext,
  questionIndex: number,
  call: ModelCall,
): Promise<string | null> {
  try {
    const { clarification } = await generateReply(
      clarificationPrompt(context, questionIndex),
      clarificationReplySchema,
      call,
    );
    return clarification;
  } catch (error) {
    console.error("Clarification failed:", error);
    return null;
  }
}

function moveOn(
  context: MockInterviewContext,
  questionIndex: number,
  transition: string,
): InterviewerTurn {
  const nextIndex = questionIndex + 1;
  const nextQuestion = context.questions[nextIndex];
  if (!nextQuestion) {
    return { text: `${transition} ${CLOSING_REMARKS}`, questionIndex, endsMockInterview: true };
  }
  return {
    text: `${transition} ${nextQuestion.text}`,
    questionIndex: nextIndex,
    endsMockInterview: false,
  };
}

function replyToAttempt(
  context: MockInterviewContext,
  { questionIndex, answersLeft }: InterviewProgress,
  { followUp, transition }: InterviewerReply,
): InterviewerTurn {
  if (followUp && answersLeft > 0) {
    return { text: followUp, questionIndex, endsMockInterview: false };
  }
  return moveOn(context, questionIndex, transition || DEFAULT_TRANSITION);
}

async function clarify(
  context: MockInterviewContext,
  questionIndex: number,
  call: ModelCall,
): Promise<InterviewerTurn> {
  const lastInterviewerMessage = call.messages.findLast((message) => message.role === "assistant");
  if (!lastInterviewerMessage || lastInterviewerMessage.isClarification) {
    return moveOn(context, questionIndex, "Let's move on.");
  }
  const clarification = await generateClarification(context, questionIndex, call);
  return {
    text: clarification ?? lastInterviewerMessage.content,
    questionIndex,
    endsMockInterview: false,
    isClarification: true,
  };
}

// The model classifies the Candidate's last message; the code decides what happens next and which question is asked.
export async function generateInterviewerTurn(
  context: MockInterviewContext,
  messages: MockInterviewMessage[],
  model: LanguageModel = getModel(),
): Promise<InterviewerTurn> {
  const progress = interviewProgress(messages);
  const { questionIndex } = progress;
  const call = { messages, model, abortSignal: AbortSignal.timeout(TIMEOUT_MS) };
  const reply = await generateReply(
    interviewerPrompt(context, progress),
    interviewerReplySchema,
    call,
  );

  switch (reply.messageKind) {
    // Tried to answer: ask a Follow-up if something is missing, else move on.
    case "attempt":
      return replyToAttempt(context, progress, reply);
    // Asked what the question means: explain it once and stay, so they can still answer.
    case "clarificationRequest":
      return clarify(context, questionIndex, call);
    // Doesn't know or wants to skip: move on, a Follow-up would not help.
    case "dontKnow":
      return moveOn(context, questionIndex, "No problem, let's move on.");
    // Anything else ("gg", another topic): move on, there is no Answer to follow up on.
    case "unclear":
      return moveOn(context, questionIndex, "I'm not sure what you mean.");
  }
}
