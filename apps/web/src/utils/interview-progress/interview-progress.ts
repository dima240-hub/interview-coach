import { ANSWERS_PER_INTERVIEW_QUESTION } from "@/constants/mock-interview";
import { type CountedMessage, countAnswers } from "@/utils/message-count";

export type InterviewProgress = { questionIndex: number; answersLeft: number };

export function interviewProgress(
  messages: (CountedMessage & { questionIndex?: number })[],
): InterviewProgress {
  const questionIndex =
    messages.findLast((message) => message.questionIndex !== undefined)?.questionIndex ?? 0;
  const askedAt = messages.findIndex((message) => message.questionIndex === questionIndex);
  const answers = countAnswers(messages.slice(Math.max(0, askedAt)));
  return { questionIndex, answersLeft: Math.max(0, ANSWERS_PER_INTERVIEW_QUESTION - answers) };
}
