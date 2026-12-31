import type { ChatStatus, UIMessage } from "ai";
import {
  answerSchema,
  type MockInterviewContext,
  type MockInterviewUIMessage,
} from "@/schemas/mock-interview";
import { interviewProgress } from "@/utils/interview-progress";

export type MockInterviewProps = {
  context: MockInterviewContext;
  onComplete: (messages: MockInterviewUIMessage[]) => void;
};

export const MOCK_INTERVIEW_API = "/api/mock-interview";

export const INTERVIEWER_TYPING = "Interviewer is typing…";

export function messageText(message: UIMessage): string {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");
}

// useChat adds a reply as soon as its metadata arrives, before its text.
export function messagesWithText(messages: MockInterviewUIMessage[]): MockInterviewUIMessage[] {
  return messages.filter((message) => messageText(message).trim() !== "");
}

export function openingMessage(context: MockInterviewContext): MockInterviewUIMessage {
  return {
    id: "opening",
    role: "assistant",
    parts: [{ type: "text", text: `Let's begin. ${context.questions[0]?.text ?? ""}`.trim() }],
    metadata: { questionIndex: 0 },
  };
}

export function answerErrorMessage(answer: string): string | undefined {
  return answerSchema.safeParse(answer).error?.issues[0]?.message;
}

export function isMockInterviewComplete(messages: MockInterviewUIMessage[]): boolean {
  return messages.at(-1)?.metadata?.endsMockInterview === true;
}

export function progressHint(questionCount: number, messages: MockInterviewUIMessage[]): string {
  const { questionIndex, answersLeft } = interviewProgress(
    messages.map(({ role, metadata }) => ({ role, questionIndex: metadata?.questionIndex })),
  );
  const number = questionIndex + 1;
  const next =
    number < questionCount ? `Interview Question ${number + 1}` : "the end of the Mock Interview";
  return `Interview Question ${number} of ${questionCount}. Answers left: ${answersLeft}. Next: ${next}.`;
}

export function interviewerAnnouncement(messages: UIMessage[], status: ChatStatus): string {
  if (status === "submitted" || status === "streaming") return INTERVIEWER_TYPING;
  const last = messages.at(-1);
  return status === "ready" && last?.role === "assistant" ? messageText(last) : "";
}
