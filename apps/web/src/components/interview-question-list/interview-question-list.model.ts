import type {
  InterviewQuestion,
  InterviewQuestionCategory,
  InterviewQuestionDifficulty,
} from "@/schemas/interview-question";

export type InterviewQuestionListProps = {
  questions: InterviewQuestion[];
};

export const categoryLabels: Record<InterviewQuestionCategory, string> = {
  technical: "Technical",
  behavioral: "Behavioral",
  experience: "Experience",
};

export const difficultyLabels: Record<InterviewQuestionDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
