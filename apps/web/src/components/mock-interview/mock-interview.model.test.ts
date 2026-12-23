import type { UIMessage } from "ai";
import { describe, expect, it } from "vitest";
import { interviewerAnnouncement } from "./mock-interview.model";

const interviewerMessage: UIMessage = {
  id: "reply-1",
  role: "assistant",
  parts: [
    { type: "text", text: "Thank you. " },
    { type: "text", text: "Tell me about a time you disagreed with a teammate." },
  ],
};

const answer: UIMessage = {
  id: "answer-1",
  role: "user",
  parts: [{ type: "text", text: "When its state or props change." }],
};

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
