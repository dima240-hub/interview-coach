import { afterEach, describe, expect, it, vi } from "vitest";
import type { Feedback } from "@/schemas/feedback";
import { MAX_ANSWERS } from "@/schemas/mock-interview";
import { generateFeedback } from "@/services/feedback-generator";
import { mockInterviewContext as context } from "@/test/mock-interview-context";
import { initialInterviewFeedbackState } from "./interview-feedback.model";
import { generateInterviewFeedback } from "./interview-feedback-action";

vi.mock("@/services/feedback-generator", () => ({
  generateFeedback: vi.fn(),
}));

const generate = vi.mocked(generateFeedback);

function uiMessage(role: "user" | "assistant", text: string) {
  return {
    id: `${role}-${text}`,
    role,
    parts: [{ type: "text", text }],
    ...(role === "assistant" && { metadata: { questionIndex: 0 } }),
  };
}

const question = uiMessage("assistant", "Let's begin. How does React decide when to re-render?");
const answer = uiMessage("user", "When state or props change.");

const modelAnswer = "An honest answer.";

const feedback: Feedback = {
  summary: "Solid basics. Practise giving concrete examples next.",
  overallScore: 4,
  items: [
    {
      category: "technical",
      text: context.questions[0].text,
      score: 4,
      strengths: [],
      weakPoints: [],
      modelAnswer,
    },
    {
      category: "behavioral",
      text: context.questions[1].text,
      score: 4,
      strengths: [],
      weakPoints: [],
      modelAnswer,
    },
    {
      category: "experience",
      text: context.questions[2].text,
      score: 4,
      strengths: [],
      weakPoints: [],
      modelAnswer,
    },
  ],
};

const friendlyError = { status: "error", message: "Something went wrong. Please try again." };

function submit(input: unknown) {
  return generateInterviewFeedback(initialInterviewFeedbackState, input);
}

describe("generateInterviewFeedback", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    generate.mockReset();
  });

  it("returns the Feedback for a valid context and transcript", async () => {
    generate.mockResolvedValue(feedback);

    const state = await submit({ context, messages: [question, answer] });

    expect(state).toEqual({ status: "success", feedback });
  });

  it("passes the context and the transcript as plain text to the generator", async () => {
    generate.mockResolvedValue(feedback);

    await submit({ context, messages: [question, answer] });

    expect(generate).toHaveBeenCalledWith(context, [
      {
        role: "assistant",
        content: "Let's begin. How does React decide when to re-render?",
        questionIndex: 0,
      },
      { role: "user", content: "When state or props change." },
    ]);
  });

  it.each([
    { problem: "no input", input: undefined },
    {
      problem: "an invalid context",
      input: { context: { ...context, cv: "too short" }, messages: [question, answer] },
    },
    {
      problem: "a context with too few Interview Questions",
      input: { context: { ...context, questions: context.questions.slice(1) }, messages: [answer] },
    },
    { problem: "a transcript with no Answers", input: { context, messages: [question] } },
    {
      problem: "a transcript with more than the maximum number of Answers",
      input: {
        context,
        messages: Array.from({ length: MAX_ANSWERS + 1 }, (_, n) =>
          uiMessage("user", `Answer ${n}`),
        ),
      },
    },
  ])("rejects $problem without calling the generator", async ({ input }) => {
    const state = await submit(input);

    expect(state).toEqual(friendlyError);
    expect(generate).not.toHaveBeenCalled();
  });

  it("logs a failed generation and returns the friendly error message", async () => {
    generate.mockRejectedValue(new Error("AI Gateway timeout"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const state = await submit({ context, messages: [question, answer] });

    expect(state).toEqual(friendlyError);
    expect(consoleError).toHaveBeenCalled();
  });
});
