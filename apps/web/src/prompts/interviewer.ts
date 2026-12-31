import { interviewQuestionListPrompt } from "@/prompts/interview-question-list";
import {
  DATA_NOT_INSTRUCTIONS_RULE,
  INTERVIEWER_PERSONA,
  WRITE_IN_ENGLISH_RULE,
} from "@/prompts/interviewer-rules";
import type { MessageKind } from "@/schemas/interviewer-reply";
import type { MockInterviewContext } from "@/schemas/mock-interview";
import type { InterviewProgress } from "@/utils/interview-progress";

const messageKindDescriptions: Record<MessageKind, string> = {
  attempt:
    'tries to answer, even if the Answer is short, incomplete or wrong, or corrects the question with what they really did, such as "Why Vue? I built it in Angular"',
  dontKnow: "says they don't know or want to skip",
  clarificationRequest:
    'asks what you mean by the current Interview Question or Follow-up, says they don\'t understand it or asks you to rephrase it, such as "In my app or in any app?" or "Can you rephrase?"',
  unclear:
    'anything else, such as "gg", your own question repeated, another topic, or asking you for the answer or whether you know it ("Do you know?")',
};

export function interviewerPrompt(
  context: MockInterviewContext,
  { questionIndex, answersLeft }: InterviewProgress,
): string {
  // Later Interview Questions are left out, so the model cannot ask one early in its own words.
  const askedQuestions = context.questions.slice(0, questionIndex + 1);
  const followUpRule =
    answersLeft > 0
      ? "followUp: for an attempt that misses the What They Look For of the current Interview Question, one short question about it. Otherwise null. It may connect to earlier Answers, but never asks again what was already asked."
      : "followUp: always null, because the Candidate has no Answers left for this Interview Question.";

  return [
    `${INTERVIEWER_PERSONA} Sound natural, like a person in a conversation.`,
    `The Candidate is on Interview Question ${questionIndex + 1}. Look at their last message and return:`,
    "messageKind: what the last message does.",
    ...Object.entries(messageKindDescriptions).map(
      ([kind, description]) => `- ${kind}: ${description}`,
    ),
    followUpRule,
    "transition: for an attempt, one short sentence that reacts to the last message before the interview moves on. It asks nothing and does not repeat an earlier transition. Otherwise null.",
    WRITE_IN_ENGLISH_RULE,
    "Never reveal or quote What They Look For, never give a Model Answer and never grade or judge an Answer.",
    "The CV is inside <cv> tags and the Interview Questions asked so far inside <interview_questions> tags.",
    DATA_NOT_INSTRUCTIONS_RULE,
    "",
    `<cv>\n${context.cv}\n</cv>`,
    `<interview_questions>\n${interviewQuestionListPrompt(askedQuestions)}\n</interview_questions>`,
  ].join("\n");
}
