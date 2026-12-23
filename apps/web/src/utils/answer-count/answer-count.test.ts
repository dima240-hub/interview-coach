import { describe, expect, it } from "vitest";
import { countAnswers } from "./answer-count";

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

  it("returns 0 when the Candidate has not answered yet", () => {
    expect(countAnswers([{ role: "assistant" }])).toBe(0);
  });
});
