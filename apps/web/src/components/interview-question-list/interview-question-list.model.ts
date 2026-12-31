import type { InterviewQuestion, InterviewQuestionDifficulty } from "@/schemas/interview-question";

export type InterviewQuestionListProps = {
  questions: InterviewQuestion[];
};

export const difficultyLabels: Record<InterviewQuestionDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
