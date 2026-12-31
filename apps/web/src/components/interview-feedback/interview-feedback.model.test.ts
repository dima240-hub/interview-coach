import { describe, expect, it } from "vitest";
import type { FeedbackItem } from "@/schemas/feedback";
import { pointLists } from "./interview-feedback.model";

function item(strengths: string[], weakPoints: string[]): FeedbackItem {
  return {
    category: "technical",
    text: "How does React decide when to re-render a component?",
    score: 3,
    strengths,
    weakPoints,
    modelAnswer: "I'd say a component re-renders when its state or props change.",
  };
}

describe("pointLists", () => {
  it("returns the Strengths, then the Weak Points, with their labels", () => {
    expect(pointLists(item(["Named state and props"], ["No example"]))).toEqual([
      { key: "strengths", label: "Strengths", points: ["Named state and props"] },
      { key: "weak-points", label: "Weak Points", points: ["No example"] },
    ]);
  });

  it("omits an empty list", () => {
    expect(pointLists(item([], ["No example"]))).toEqual([
      { key: "weak-points", label: "Weak Points", points: ["No example"] },
    ]);
  });

  it("returns no lists when both are empty", () => {
    expect(pointLists(item([], []))).toEqual([]);
  });
});
