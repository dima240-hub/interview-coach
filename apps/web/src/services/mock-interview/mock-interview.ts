import { generateText, type LanguageModel, Output } from "ai";
import { MAX_OUTPUT_TOKENS, REASONING, TIMEOUT_MS } from "@/constants/ai";
import { getModel } from "@/lib/ai";
import { interviewerPrompt } from "@/prompts/interviewer";
import {
  type AnswerKind,
  type InterviewerReply,
  interviewerReplySchema,
} from "@/schemas/interviewer-reply";
import type { MockInterviewContext, MockInterviewMessage } from "@/schemas/mock-interview";
import { type InterviewProgress, interviewProgress } from "@/utils/interview-progress";

const CLOSING_REMARKS =
  "That was the last Interview Question, so the Mock Interview ends here. Thank you for your time.";

const fixedTransitions: Record<Exclude<AnswerKind, "attempt">, string> = {
  dontKnow: "No problem, let's move on.",
  unclear: "I'm not sure what you mean.",
};

export type InterviewerTurn = { text: string; questionIndex: number; endsMockInterview: boolean };

async function generateInterviewerReply(
  context: MockInterviewContext,
  messages: MockInterviewMessage[],
  progress: InterviewProgress,
  model: LanguageModel,
): Promise<InterviewerReply> {
  const { output } = await generateText({
    model,
    instructions: interviewerPrompt(context, progress),
    messages: messages.map(({ role, content }) => ({ role, content })),
    output: Output.object({ schema: interviewerReplySchema }),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    reasoning: REASONING,
    abortSignal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return output;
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

// The model classifies the Answer; the code decides what happens next and which question is asked.
export async function generateInterviewerTurn(
  context: MockInterviewContext,
  messages: MockInterviewMessage[],
  model: LanguageModel = getModel(),
): Promise<InterviewerTurn> {
  const progress = interviewProgress(messages);
  const { questionIndex, answersLeft } = progress;
  const reply = await generateInterviewerReply(context, messages, progress, model);

  if (reply.answerKind !== "attempt") {
    return moveOn(context, questionIndex, fixedTransitions[reply.answerKind]);
  }

  if (reply.followUp && answersLeft > 0) {
    return { text: reply.followUp, questionIndex, endsMockInterview: false };
  }

  return moveOn(context, questionIndex, reply.transition);
}
