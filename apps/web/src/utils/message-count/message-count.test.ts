import { describe, expect, it } from "vitest";
import { countAnswers, countClarifications } from "./message-count";

describe("countAnswers", () => {
  it("counts only the Candidate's messages as Answers", () => {
    const messages = [
      { role: "assistant" },
      { role: "user" },
      { role: "assistant" },
      { role: "user" },
    ];

    expect(countAnswers(messages)).toBe(2);
  });

  it("does not count a request for clarification as an Answer", () => {
    const messages = [
      { role: "assistant" },
      { role: "user" },
      { role: "assistant", isClarification: true },
      { role: "user" },
    ];

    expect(countAnswers(messages)).toBe(1);
    expect(countClarifications(messages)).toBe(1);
  });

  it("ignores a clarification that does not reply to the Candidate", () => {
    const messages = [
      { role: "assistant" },
      { role: "user" },
      { role: "assistant", isClarification: true },
      { role: "assistant", isClarification: true },
    ];

    expect(countClarifications(messages)).toBe(1);
    expect(countAnswers(messages)).toBe(0);
  });

  it("returns 0 when the Candidate has not answered yet", () => {
    expect(countAnswers([{ role: "assistant" }])).toBe(0);
  });
});
