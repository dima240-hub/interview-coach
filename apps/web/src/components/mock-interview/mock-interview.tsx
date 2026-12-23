"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { type KeyboardEvent, useEffect, useId, useRef } from "react";
import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { ANSWER_MAX_LENGTH } from "@/constants/mock-interview";
import { readText } from "@/utils/form-data";
import {
  interviewerAnnouncement,
  isMockInterviewComplete,
  MOCK_INTERVIEW_API,
  type MockInterviewProps,
  messageText,
  openingMessage,
} from "./mock-interview.model";

export function MockInterview({ context }: MockInterviewProps) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const answerRef = useRef<HTMLTextAreaElement>(null);
  const { messages, sendMessage, regenerate, error, status } = useChat({
    transport: new DefaultChatTransport({ api: MOCK_INTERVIEW_API, body: { context } }),
    messages: [openingMessage(context)],
  });

  const complete = isMockInterviewComplete(messages);
  const canSend = !complete && status === "ready";

  useEffect(() => {
    const focused = document.activeElement;
    const focusLost = focused === document.body || sectionRef.current?.contains(focused);
    if (canSend && focusLost) answerRef.current?.focus();
  }, [canSend]);

  function sendAnswer(formData: FormData) {
    const answer = readText(formData, "answer").trim();
    if (answer && canSend) void sendMessage({ text: answer });
  }

  function sendOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (canSend) event.currentTarget.form?.requestSubmit();
  }

  return (
    <section ref={sectionRef} aria-labelledby={headingId} className="flex flex-col gap-4">
      <h2 id={headingId} className="text-body font-semibold tracking-tight">
        Mock Interview
      </h2>
      <div role="log" aria-live="off" aria-labelledby={headingId}>
        <ol className="flex flex-col gap-3">
          {messages.map((message) => (
            <li key={message.id} className="rounded-md border border-border bg-surface p-4">
              <p className="font-medium">{message.role === "user" ? "You" : "Interviewer"}</p>
              <p className="whitespace-pre-wrap">{messageText(message)}</p>
            </li>
          ))}
        </ol>
      </div>
      <p aria-live="polite" className="sr-only">
        {interviewerAnnouncement(messages, status)}
      </p>
      <div role="alert">
        {error && (
          <div className="flex flex-col items-start gap-2 rounded-md border border-error bg-surface px-3 py-2">
            <p className="text-error">{GENERAL_ERROR_MESSAGE}</p>
            <button type="button" onClick={() => regenerate()} className="button-primary">
              Try again
            </button>
          </div>
        )}
      </div>
      {complete && <p className="font-medium">Mock Interview complete</p>}
      <form action={sendAnswer} className="flex flex-col gap-2">
        <label htmlFor="answer" className="font-medium">
          Your Answer
        </label>
        <textarea
          ref={answerRef}
          id="answer"
          name="answer"
          rows={4}
          maxLength={ANSWER_MAX_LENGTH}
          disabled={!canSend}
          onKeyDown={sendOnEnter}
          className="w-full field"
        />
        <button type="submit" disabled={!canSend} className="button-primary">
          Send Answer
        </button>
      </form>
    </section>
  );
}
