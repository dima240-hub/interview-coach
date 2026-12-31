import type { UIMessage } from "ai";
import { z } from "zod";
import {
  ANSWER_MAX_LENGTH,
  ANSWER_MIN_LENGTH,
  ANSWERS_PER_INTERVIEW_QUESTION,
} from "@/constants/mock-interview";
import { INTERVIEW_QUESTION_COUNT, interviewQuestionSchema } from "@/schemas/interview-question";
import { interviewSessionInputSchema } from "@/schemas/interview-session-input";
import { countAnswers, countClarifications } from "@/utils/message-count";
import { requiredText } from "@/utils/zod";

export const MAX_ANSWERS = INTERVIEW_QUESTION_COUNT * ANSWERS_PER_INTERVIEW_QUESTION;

// One for each Interview Question and each Follow-up, so one for each Answer.
const MAX_CLARIFICATIONS = MAX_ANSWERS;

export const answerSchema = requiredText("Answer", ANSWER_MIN_LENGTH, ANSWER_MAX_LENGTH);

export const mockInterviewContextSchema = interviewSessionInputSchema.extend({
  questions: z
    .array(interviewQuestionSchema.pick({ category: true, text: true, whatTheyLookFor: true }))
    .length(INTERVIEW_QUESTION_COUNT),
});

// On every Interviewer message: the Interview Question it belongs to.
const interviewerMetadataSchema = z.object({
  questionIndex: z
    .number()
    .int()
    .min(0)
    .max(INTERVIEW_QUESTION_COUNT - 1),
  endsMockInterview: z.boolean().optional(),
  isClarification: z.boolean().optional(),
});

export type MockInterviewUIMessage = UIMessage<z.infer<typeof interviewerMetadataSchema>>;

// Accepts the UI messages useChat sends and keeps only their text, questionIndex and isClarification.
const mockInterviewMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    parts: z.array(z.looseObject({ type: z.string(), text: z.string().optional() })),
    metadata: interviewerMetadataSchema.optional(),
  })
  .transform(({ role, parts, metadata }) => ({
    role,
    content: parts
      .flatMap((part) => (part.type === "text" && part.text !== undefined ? [part.text] : []))
      .join(""),
    ...(role === "assistant" && {
      questionIndex: metadata?.questionIndex,
      isClarification: metadata?.isClarification,
    }),
  }))
  .refine(({ role, content }) => role !== "user" || answerSchema.safeParse(content).success, {
    message: "Invalid Answer.",
  })
  .refine(({ role, questionIndex }) => role !== "assistant" || questionIndex !== undefined, {
    message: "An Interviewer message needs its Interview Question.",
  });

export const mockInterviewRequestSchema = z.object({
  context: mockInterviewContextSchema,
  messages: z
    .array(mockInterviewMessageSchema)
    .min(1)
    .refine((messages) => countAnswers(messages) <= MAX_ANSWERS, {
      message: `A Mock Interview has at most ${MAX_ANSWERS} Answers.`,
    })
    .refine((messages) => countClarifications(messages) <= MAX_CLARIFICATIONS, {
      message: `A Mock Interview has at most ${MAX_CLARIFICATIONS} Clarifications.`,
    }),
});

export type MockInterviewContext = z.infer<typeof mockInterviewContextSchema>;

export type MockInterviewMessage = z.infer<typeof mockInterviewMessageSchema>;
