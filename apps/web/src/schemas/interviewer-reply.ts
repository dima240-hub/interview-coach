import { z } from "zod";

const answerKindSchema = z.enum(["attempt", "dontKnow", "unclear"]);

// followUp and transition are used only for an attempt; the server words every other reply.
export const interviewerReplySchema = z.object({
  answerKind: answerKindSchema,
  followUp: z.string().trim().nullable(),
  transition: z.string().trim().min(1),
});

export type AnswerKind = z.infer<typeof answerKindSchema>;

export type InterviewerReply = z.infer<typeof interviewerReplySchema>;
