import { describe, expect, it } from "vitest";
import type { MockInterviewUIMessage } from "@/schemas/mock-interview";
import {
  answerErrorMessage,
  interviewerAnnouncement,
  isMockInterviewComplete,
  messagesWithText,
  progressHint,
} from "./mock-interview.model";

const interviewerMessage: MockInterviewUIMessage = {
  id: "reply-1",
  role: "assistant",
  metadata: { questionIndex: 1 },
  parts: [
    { type: "text", text: "Thank you. " },
    { type: "text", text: "Tell me about a time you disagreed with a teammate." },
  ],
};

const answer: MockInterviewUIMessage = {
  id: "answer-1",
  role: "user",
  parts: [{ type: "text", text: "When its state or props change." }],
};

describe("messagesWithText", () => {
  it.each([
    { problem: "no parts", parts: [] },
    { problem: "only spaces", parts: [{ type: "text" as const, text: "  " }] },
  ])("leaves out an Interviewer message with $problem", ({ parts }) => {
    const empty: MockInterviewUIMessage = { ...interviewerMessage, id: "empty", parts };

    expect(messagesWithText([interviewerMessage, answer, empty])).toEqual([
      interviewerMessage,
      answer,
    ]);
  });
});

describe("progressHint", () => {
  const opening: MockInterviewUIMessage = {
    id: "opening",
    role: "assistant",
    metadata: { questionIndex: 0 },
    parts: [{ type: "text", text: "Let's begin. Why React?" }],
  };

  const clarification: MockInterviewUIMessage = {
    ...opening,
    id: "clarification",
    metadata: { questionIndex: 0, isClarification: true },
  };

  it.each([
    { messages: [opening], left: 2 },
    { messages: [opening, answer, clarification], left: 2 },
    { messages: [opening, answer], left: 1 },
    { messages: [opening, answer, answer], left: 0 },
  ])("shows $left Answers left and which Interview Question comes next", ({ messages, left }) => {
    expect(progressHint(2, messages)).toBe(
      `Interview Question 1 of 2. Answers left: ${left}. Next: Interview Question 2.`,
    );
  });

  it("says the Mock Interview ends after the last Interview Question", () => {
    expect(progressHint(2, [opening, answer, interviewerMessage])).toBe(
      "Interview Question 2 of 2. Answers left: 2. Next: the end of the Mock Interview.",
    );
  });
});

describe("answerErrorMessage", () => {
  it.each([
    { answer: "", error: "Answer is required." },
    { answer: "   ", error: "Answer is required." },
    { answer: " a ", error: "Answer must be at least 2 characters." },
    { answer: "ok", error: undefined },
  ])("returns $error for '$answer'", ({ answer, error }) => {
    expect(answerErrorMessage(answer)).toBe(error);
  });
});

describe("isMockInterviewComplete", () => {
  const closing: MockInterviewUIMessage = {
    id: "closing",
    role: "assistant",
    metadata: { questionIndex: 2, endsMockInterview: true },
    parts: [{ type: "text", text: "Thank you for your time." }],
  };
  const sixAnswers = Array.from({ length: 6 }, () => [interviewerMessage, answer]).flat();

  it("is complete once the Interviewer has ended it", () => {
    expect(isMockInterviewComplete([interviewerMessage, answer, closing])).toBe(true);
  });

  it("is not complete after the last allowed Answer until the closing remarks arrive", () => {
    expect(isMockInterviewComplete(sixAnswers)).toBe(false);
    expect(isMockInterviewComplete([...sixAnswers, closing])).toBe(true);
  });

  it("is not complete after any other Interviewer message", () => {
    expect(isMockInterviewComplete([answer, interviewerMessage])).toBe(false);
  });
});

describe("interviewerAnnouncement", () => {
  it.each(["submitted", "streaming"] as const)(
    "announces that the Interviewer is typing while %s",
    (status) => {
      expect(interviewerAnnouncement([interviewerMessage, answer], status)).toBe(
        "Interviewer is typing…",
      );
    },
  );

  it("announces the whole Interviewer message once it is finished", () => {
    expect(interviewerAnnouncement([answer, interviewerMessage], "ready")).toBe(
      "Thank you. Tell me about a time you disagreed with a teammate.",
    );
  });

  it("announces nothing when the last message is an Answer", () => {
    expect(interviewerAnnouncement([interviewerMessage, answer], "ready")).toBe("");
  });

  it("announces nothing after a failed turn", () => {
    expect(interviewerAnnouncement([answer, interviewerMessage], "error")).toBe("");
  });
});
