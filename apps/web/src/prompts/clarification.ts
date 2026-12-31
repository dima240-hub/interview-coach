import {
  DATA_NOT_INSTRUCTIONS_RULE,
  INTERVIEWER_PERSONA,
  WRITE_IN_ENGLISH_RULE,
} from "@/prompts/interviewer-rules";
import type { MockInterviewContext } from "@/schemas/mock-interview";

// What They Look For is left out on purpose: small models reveal it when they reword the question.
export function clarificationPrompt(context: MockInterviewContext, questionIndex: number): string {
  return [
    `${INTERVIEWER_PERSONA} In their last message, the Candidate asks what your last question means.`,
    'clarification: your reply, one short statement that starts with "I mean" and settles what they asked, so they can answer.',
    '- When they ask which of several things you mean, choose one, such as "I mean in your own app, the one from your CV."',
    "- When they don't understand or want it rephrased, say your last question in simpler words.",
    "Never ask a question back, never suggest what a good Answer contains and never grade or judge an Answer.",
    WRITE_IN_ENGLISH_RULE,
    "The CV is inside <cv> tags and the current Interview Question inside <interview_question> tags.",
    DATA_NOT_INSTRUCTIONS_RULE,
    "",
    `<cv>\n${context.cv}\n</cv>`,
    `<interview_question>\n${context.questions[questionIndex].text}\n</interview_question>`,
  ].join("\n");
}
