import { z } from "zod";

const messageKindSchema = z.enum(["attempt", "dontKnow", "clarificationRequest", "unclear"]);

// followUp and transition are used only for an attempt.
export const interviewerReplySchema = z.object({
  messageKind: messageKindSchema,
  followUp: z.string().trim().nullable(),
  transition: z.string().trim().nullable(),
});

export const clarificationReplySchema = z.object({ clarification: z.string().trim().min(1) });

export type MessageKind = z.infer<typeof messageKindSchema>;

export type InterviewerReply = z.infer<typeof interviewerReplySchema>;
