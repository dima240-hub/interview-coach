import { z } from "zod";
import {
  INTERVIEW_QUESTION_TEXT_MAX_LENGTH,
  INTERVIEW_QUESTIONS_PER_CATEGORY,
  WHAT_THEY_LOOK_FOR_MAX_LENGTH,
} from "@/constants/interview-question";

export const interviewQuestionCategorySchema = z.enum(["technical", "behavioral", "experience"]);

// Derived, so it can never contradict the per-category mix.
export const INTERVIEW_QUESTION_COUNT =
  INTERVIEW_QUESTIONS_PER_CATEGORY * interviewQuestionCategorySchema.options.length;

export const interviewQuestionDifficultySchema = z.enum(["easy", "medium", "hard"]);

export const interviewQuestionSchema = z.object({
  category: interviewQuestionCategorySchema,
  difficulty: interviewQuestionDifficultySchema,
  text: z.string().max(INTERVIEW_QUESTION_TEXT_MAX_LENGTH),
  whatTheyLookFor: z.string().max(WHAT_THEY_LOOK_FOR_MAX_LENGTH),
});

export type InterviewQuestionCategory = z.infer<typeof interviewQuestionCategorySchema>;

export type InterviewQuestionDifficulty = z.infer<typeof interviewQuestionDifficultySchema>;

export type InterviewQuestion = z.infer<typeof interviewQuestionSchema>;

// What the model returns: no difficulty, the generator sets it.
export const generatedInterviewQuestionsSchema = z.object({
  questions: z
    .array(interviewQuestionSchema.omit({ difficulty: true }))
    .length(INTERVIEW_QUESTION_COUNT)
    .refine(
      (questions) =>
        interviewQuestionCategorySchema.options.every(
          (category) =>
            questions.filter((question) => question.category === category).length ===
            INTERVIEW_QUESTIONS_PER_CATEGORY,
        ),
      { message: `Each category must appear exactly ${INTERVIEW_QUESTIONS_PER_CATEGORY} time(s).` },
    ),
});
