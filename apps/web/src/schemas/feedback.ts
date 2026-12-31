import { z } from "zod";
import {
  FEEDBACK_POINTS_MAX,
  MODEL_ANSWER_MAX_LENGTH,
  SCORE_MAX,
  SCORE_MIN,
} from "@/constants/feedback";
import { INTERVIEW_QUESTION_COUNT, type InterviewQuestion } from "@/schemas/interview-question";
import { mockInterviewRequestSchema } from "@/schemas/mock-interview";
import { countAnswers } from "@/utils/message-count";

export const feedbackRequestSchema = mockInterviewRequestSchema.refine(
  ({ messages }) => countAnswers(messages) >= 1,
  { path: ["messages"], message: "A Mock Interview transcript has at least 1 Answer." },
);

const feedbackPointsSchema = z.array(z.string().min(1)).max(FEEDBACK_POINTS_MAX);

export const generatedFeedbackSchema = z.object({
  summary: z.string().min(1),
  items: z
    .array(
      z.object({
        index: z.number().int(),
        score: z.number().int().min(SCORE_MIN).max(SCORE_MAX),
        strengths: feedbackPointsSchema,
        weakPoints: feedbackPointsSchema,
        modelAnswer: z.string().min(1).max(MODEL_ANSWER_MAX_LENGTH),
      }),
    )
    .length(INTERVIEW_QUESTION_COUNT)
    .refine((items) => items.every((item, position) => item.index === position + 1), {
      message: `Items must have the indices 1 to ${INTERVIEW_QUESTION_COUNT}, in order.`,
    }),
});

type GeneratedFeedback = z.infer<typeof generatedFeedbackSchema>;

export type FeedbackItem = Pick<InterviewQuestion, "category" | "text"> &
  Omit<GeneratedFeedback["items"][number], "index">;

export type Feedback = Pick<GeneratedFeedback, "summary"> & {
  overallScore: number;
  items: FeedbackItem[];
};
