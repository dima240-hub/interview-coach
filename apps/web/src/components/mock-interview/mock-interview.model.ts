import type { ChatStatus, UIMessage } from "ai";
import { END_MOCK_INTERVIEW_TOOL } from "@/constants/mock-interview";
import { MAX_ANSWERS, type MockInterviewContext } from "@/schemas/mock-interview-request";
import { countAnswers } from "@/utils/answer-count";

export type MockInterviewProps = {
  context: MockInterviewContext;
};

export const MOCK_INTERVIEW_API = "/api/mock-interview";

// Built on the client, so the Mock Interview opens with no AI call.
export function openingMessage(context: MockInterviewContext): UIMessage {
  return {
    id: "opening",
    role: "assistant",
    parts: [{ type: "text", text: `Let's begin. ${context.questions[0]?.text ?? ""}`.trim() }],
  };
}

export function isMockInterviewComplete(messages: UIMessage[]): boolean {
  const last = messages.at(-1);
  const interviewerEnded =
    last?.role === "assistant" &&
    last.parts.some((part) => part.type === `tool-${END_MOCK_INTERVIEW_TOOL}`);
  return interviewerEnded || countAnswers(messages) >= MAX_ANSWERS;
}

export function messageText(message: UIMessage): string {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
}

export const INTERVIEWER_TYPING = "Interviewer is typing…";

function isInterviewerReplying(status: ChatStatus): boolean {
  return status === "submitted" || status === "streaming";
}

// Announces whole Interviewer messages, so screen readers skip the streamed words.
export function interviewerAnnouncement(messages: UIMessage[], status: ChatStatus): string {
  if (isInterviewerReplying(status)) return INTERVIEWER_TYPING;
  const last = messages.at(-1);
  return status === "ready" && last?.role === "assistant" ? messageText(last) : "";
}
