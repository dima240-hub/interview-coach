"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { type KeyboardEvent, type SubmitEvent, useEffect, useId, useRef, useState } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { FieldError, fieldErrorId } from "@/components/field-error";
import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { ANSWER_MAX_LENGTH } from "@/constants/mock-interview";
import { useRestoreFocus } from "@/hooks/use-restore-focus";
import type { MockInterviewUIMessage } from "@/schemas/mock-interview";
import { isFocusFree } from "@/utils/focus";
import { readText } from "@/utils/form-data";
import {
  answerErrorMessage,
  INTERVIEWER_TYPING,
  interviewerAnnouncement,
  isMockInterviewComplete,
  MOCK_INTERVIEW_API,
  type MockInterviewProps,
  messagesWithText,
  messageText,
  openingMessage,
  progressHint,
} from "./mock-interview.model";

export function MockInterview({ context, onComplete }: MockInterviewProps) {
  const headingId = useId();

  const sectionRef = useRef<HTMLElement>(null);
  const answerRef = useRef<HTMLTextAreaElement>(null);

  const [answerError, setAnswerError] = useState<string>();

  const { messages, sendMessage, regenerate, error, status } = useChat<MockInterviewUIMessage>({
    transport: new DefaultChatTransport({ api: MOCK_INTERVIEW_API, body: { context } }),
    messages: [openingMessage(context)],
    onFinish: ({ messages, isAbort, isDisconnect, isError }) => {
      const replySucceeded = !isAbort && !isDisconnect && !isError;
      if (replySucceeded && isMockInterviewComplete(messages)) onComplete(messages);
    },
  });

  const complete = status === "ready" && isMockInterviewComplete(messages);
  const canAnswer = !complete && status === "ready";

  useRestoreFocus(sectionRef, answerRef, canAnswer);

  // Keeps the newest message and the form in view, unless the Candidate has moved to another field.
  useEffect(() => {
    const section = sectionRef.current;
    if (status !== "streaming" && isFocusFree(section)) section?.scrollIntoView({ block: "end" });
  }, [status]);

  const validateBeforeSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    const errorMessage = answerErrorMessage(readText(new FormData(event.currentTarget), "answer"));
    if (errorMessage) event.preventDefault();
    setAnswerError(errorMessage);
  };

  const sendAnswer = (formData: FormData) => {
    if (canAnswer) void sendMessage({ text: readText(formData, "answer").trim() });
  };

  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (canAnswer) event.currentTarget.form?.requestSubmit();
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      className="flex scroll-mb-24 flex-col gap-4"
    >
      <h2 id={headingId} className="text-body font-semibold tracking-tight">
        Mock Interview
      </h2>
      <div role="log" aria-live="off" aria-labelledby={headingId}>
        <ol className="flex flex-col gap-3">
          {messagesWithText(messages).map((message) => (
            <li key={message.id} className="rounded-md border border-border bg-surface p-4">
              <p className="font-medium">{message.role === "user" ? "You" : "Interviewer"}</p>
              <p className="whitespace-pre-wrap">{messageText(message)}</p>
            </li>
          ))}
          {status === "submitted" && (
            <li aria-hidden className="p-4 text-muted">
              {INTERVIEWER_TYPING}
            </li>
          )}
        </ol>
      </div>
      <p aria-live="polite" className="sr-only">
        {interviewerAnnouncement(messages, status)}
      </p>
      <ErrorAlert
        message={error ? GENERAL_ERROR_MESSAGE : undefined}
        onRetry={() => regenerate()}
        sectionRef={sectionRef}
      />
      {complete ? (
        <p className="font-medium">Mock Interview complete</p>
      ) : (
        <form action={sendAnswer} onSubmit={validateBeforeSubmit} className="flex flex-col gap-2">
          <label htmlFor="answer" className="self-start font-medium">
            Your Answer
          </label>
          <p id="answer-progress" className="text-small text-muted">
            {progressHint(context.questions.length, messages)}
          </p>
          <textarea
            ref={answerRef}
            id="answer"
            name="answer"
            onChange={() => setAnswerError(undefined)}
            aria-required
            aria-invalid={answerError !== undefined}
            aria-describedby={
              answerError ? `answer-progress ${fieldErrorId("answer")}` : "answer-progress"
            }
            rows={4}
            maxLength={ANSWER_MAX_LENGTH}
            disabled={!canAnswer}
            onKeyDown={sendOnEnter}
            className="w-full field"
          />
          <FieldError name="answer" message={answerError} />
          <button type="submit" disabled={!canAnswer} className="button-primary">
            Send Answer
          </button>
        </form>
      )}
    </section>
  );
}
