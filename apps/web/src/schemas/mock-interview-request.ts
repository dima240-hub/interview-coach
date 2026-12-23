import { z } from "zod";
import { ANSWER_MAX_LENGTH, ANSWERS_PER_INTERVIEW_QUESTION } from "@/constants/mock-interview";
import { INTERVIEW_QUESTION_COUNT, interviewQuestionSchema } from "@/schemas/interview-question";
import { interviewSessionInputSchema } from "@/schemas/interview-session-input";
import { countAnswers } from "@/utils/answer-count";

export const MAX_ANSWERS = INTERVIEW_QUESTION_COUNT * ANSWERS_PER_INTERVIEW_QUESTION;

export const mockInterviewContextSchema = interviewSessionInputSchema.extend({
  questions: z
    .array(interviewQuestionSchema.pick({ text: true, whatTheyLookFor: true }))
    .length(INTERVIEW_QUESTION_COUNT),
});

// Accepts the UI messages useChat sends and keeps only their text, so no other part reaches the model.
const mockInterviewMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    parts: z.array(z.looseObject({ type: z.string(), text: z.string().optional() })),
  })
  .transform(({ role, parts }) => ({
    role,
    content: parts
      .flatMap((part) => (part.type === "text" && part.text !== undefined ? [part.text] : []))
      .join(""),
  }))
  .refine(({ role, content }) => role !== "user" || content.length <= ANSWER_MAX_LENGTH, {
    message: `An Answer has at most ${ANSWER_MAX_LENGTH.toLocaleString("en-US")} characters.`,
  });

export const mockInterviewRequestSchema = z.object({
  context: mockInterviewContextSchema,
  messages: z
    .array(mockInterviewMessageSchema)
    .min(1)
    .refine((messages) => countAnswers(messages) <= MAX_ANSWERS, {
      message: `A Mock Interview has at most ${MAX_ANSWERS} Answers.`,
    }),
});

export type MockInterviewContext = z.infer<typeof mockInterviewContextSchema>;

export type MockInterviewMessage = z.infer<typeof mockInterviewMessageSchema>;
