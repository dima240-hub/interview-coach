import { NoObjectGeneratedError } from "ai";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { MODEL_ANSWER_MAX_LENGTH } from "@/constants/feedback";
import type { generatedFeedbackSchema } from "@/schemas/feedback";
import type { MockInterviewMessage } from "@/schemas/mock-interview";
import { mockInterviewContext as context } from "@/test/mock-interview-context";
import { mockModel } from "@/test/mock-model";
import { generateFeedback } from "./feedback-generator";

const messages: MockInterviewMessage[] = [
  { role: "assistant", content: "Let's begin. How does React decide when to re-render?" },
  { role: "user", content: "When state or props change." },
];

const summary = "Solid basics. Practise giving concrete examples next.";

const modelAnswers = [
  "In my React work, a component re-renders when its state or props change, or when its parent re-renders.",
  "On my last team I disagreed about a library choice; we compared both in a spike and picked the faster one.",
  "I'm most proud of migrating our dashboard to TypeScript, which cut production bugs noticeably.",
];

type GeneratedFeedbackItem = z.infer<typeof generatedFeedbackSchema>["items"][number];

function item(
  index: number,
  score: number,
  fields: Partial<Pick<GeneratedFeedbackItem, "strengths" | "weakPoints" | "modelAnswer">> = {},
) {
  return {
    index,
    score,
    strengths: [],
    weakPoints: [],
    modelAnswer: "An honest answer.",
    ...fields,
  };
}

describe("generateFeedback", () => {
  it("labels a Clarification and its request in the transcript", async () => {
    const model = mockModel({ summary, items: [item(1, 3), item(2, 3), item(3, 3)] });

    await generateFeedback(
      context,
      [
        messages[0],
        { role: "user", content: "In my app?" },
        { role: "assistant", content: "I mean in your own app.", isClarification: true },
        messages[1],
      ],
      model,
    );

    const transcript = JSON.stringify(model.doGenerateCalls[0].prompt);
    expect(transcript).toContain("Candidate (request for Clarification): In my app?");
    expect(transcript).toContain("Interviewer (Clarification): I mean in your own app.");
    expect(transcript).toContain("Candidate: When state or props change.");
  });

  it("returns the summary, each Interview Question with its Score, Strengths, Weak Points and Model Answer, and the average as Overall Score", async () => {
    const model = mockModel({
      summary,
      items: [
        {
          index: 1,
          score: 4,
          strengths: ["Named state and props as triggers"],
          weakPoints: ["Missed that a parent re-render re-renders its children"],
          modelAnswer: modelAnswers[0],
        },
        {
          index: 2,
          score: 2,
          strengths: [],
          weakPoints: ["No concrete example", "No outcome"],
          modelAnswer: modelAnswers[1],
        },
        {
          index: 3,
          score: 5,
          strengths: ["Clear ownership", "Measured impact", "Honest trade-offs"],
          weakPoints: [],
          modelAnswer: modelAnswers[2],
        },
      ],
    });

    const feedback = await generateFeedback(context, messages, model);

    expect(feedback).toEqual({
      summary,
      overallScore: 11 / 3,
      items: [
        {
          category: "technical",
          text: "How does React decide when to re-render a component?",
          score: 4,
          strengths: ["Named state and props as triggers"],
          weakPoints: ["Missed that a parent re-render re-renders its children"],
          modelAnswer: modelAnswers[0],
        },
        {
          category: "behavioral",
          text: "Tell me about a time you disagreed with a teammate.",
          score: 2,
          strengths: [],
          weakPoints: ["No concrete example", "No outcome"],
          modelAnswer: modelAnswers[1],
        },
        {
          category: "experience",
          text: "Which TypeScript project are you most proud of?",
          score: 5,
          strengths: ["Clear ownership", "Measured impact", "Honest trade-offs"],
          weakPoints: [],
          modelAnswer: modelAnswers[2],
        },
      ],
    });
  });

  it("returns a repeated Strength or Weak Point only once", async () => {
    const model = mockModel({
      summary,
      items: [
        item(1, 4, { strengths: ["Clear", "Clear"], weakPoints: ["No example", "No example"] }),
        item(2, 2),
        item(3, 5),
      ],
    });

    const feedback = await generateFeedback(context, messages, model);

    expect(feedback.items[0]).toMatchObject({ strengths: ["Clear"], weakPoints: ["No example"] });
  });

  it.each([
    {
      problem: "too few items",
      items: [item(1, 4), item(2, 2)],
    },
    {
      problem: "too many items",
      items: [item(1, 4), item(2, 2), item(3, 5), item(4, 3)],
    },
    {
      problem: "a duplicated index",
      items: [item(1, 4), item(1, 2), item(3, 5)],
    },
    {
      problem: "indices out of order",
      items: [item(2, 2), item(1, 4), item(3, 5)],
    },
    {
      problem: "an index starting at 0",
      items: [item(0, 4), item(1, 2), item(2, 5)],
    },
    {
      problem: "a Score below 1",
      items: [item(1, 0), item(2, 2), item(3, 5)],
    },
    {
      problem: "a Score above 5",
      items: [item(1, 6), item(2, 2), item(3, 5)],
    },
    {
      problem: "a Score that is not an integer",
      items: [item(1, 3.5), item(2, 2), item(3, 5)],
    },
    {
      problem: "more than 3 Strengths",
      items: [item(1, 4, { strengths: ["a", "b", "c", "d"] }), item(2, 2), item(3, 5)],
    },
    {
      problem: "more than 3 Weak Points",
      items: [item(1, 4), item(2, 2, { weakPoints: ["a", "b", "c", "d"] }), item(3, 5)],
    },
    {
      problem: "an empty Strength",
      items: [item(1, 4, { strengths: [""] }), item(2, 2), item(3, 5)],
    },
    {
      problem: "an empty Model Answer",
      items: [item(1, 4, { modelAnswer: "" }), item(2, 2), item(3, 5)],
    },
    {
      problem: `a Model Answer over ${MODEL_ANSWER_MAX_LENGTH} characters`,
      items: [
        item(1, 4),
        item(2, 2, { modelAnswer: "a".repeat(MODEL_ANSWER_MAX_LENGTH + 1) }),
        item(3, 5),
      ],
    },
  ])("rejects output with $problem", async ({ items }) => {
    const model = mockModel({ summary, items });

    await expect(generateFeedback(context, messages, model)).rejects.toThrow(
      NoObjectGeneratedError,
    );
  });

  it("rejects output with an empty summary", async () => {
    const model = mockModel({
      summary: "",
      items: [item(1, 4), item(2, 2), item(3, 5)],
    });

    await expect(generateFeedback(context, messages, model)).rejects.toThrow(
      NoObjectGeneratedError,
    );
  });
});
