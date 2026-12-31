import type { InterviewQuestionCategory } from "@/schemas/interview-question";

export const INTERVIEW_QUESTIONS_PER_CATEGORY = 1;

export const categoryLabels: Record<InterviewQuestionCategory, string> = {
  technical: "Technical",
  behavioral: "Behavioral",
  experience: "Experience",
};

export const INTERVIEW_QUESTION_TEXT_MAX_LENGTH = 300;

export const WHAT_THEY_LOOK_FOR_MAX_LENGTH = 200;
