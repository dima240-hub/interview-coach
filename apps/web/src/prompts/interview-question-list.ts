import type { MockInterviewContext } from "@/schemas/mock-interview";

export function interviewQuestionListPrompt(questions: MockInterviewContext["questions"]): string {
  return questions
    .map(
      (question, index) =>
        `${index + 1}. ${question.text}\n   What They Look For: ${question.whatTheyLookFor}`,
    )
    .join("\n");
}
