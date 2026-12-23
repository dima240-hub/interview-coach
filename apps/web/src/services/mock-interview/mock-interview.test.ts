import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it } from "vitest";
import type { MockInterviewContext, MockInterviewMessage } from "@/schemas/mock-interview-request";
import { streamInterviewerTurn } from "./mock-interview";

const context: MockInterviewContext = {
  cv: "Frontend developer with five years of React and TypeScript.",
  jobTitle: "Senior Frontend Developer",
  jobDescription: "We are looking for a frontend developer to build our web app.",
  questions: [
    {
      text: "How does React decide when to re-render a component?",
      whatTheyLookFor: "State and props changes, parent re-renders, and memoization.",
    },
    {
      text: "Tell me about a time you disagreed with a teammate.",
      whatTheyLookFor: "A calm, respectful resolution focused on the outcome.",
    },
    {
      text: "Which TypeScript project are you most proud of?",
      whatTheyLookFor: "Ownership, concrete impact and the trade-offs made.",
    },
  ],
};

const messages: MockInterviewMessage[] = [
  {
    role: "assistant",
    content: "Let's begin. How does React decide when to re-render a component?",
  },
  { role: "user", content: "When its state or props change." },
];

function mockModel(deltas: string[] = ["Thank you."]) {
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: "text-start", id: "text-1" },
          ...deltas.map((delta) => ({ type: "text-delta" as const, id: "text-1", delta })),
          { type: "text-end", id: "text-1" },
          {
            type: "finish",
            finishReason: { unified: "stop", raw: undefined },
            usage: {
              inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
              outputTokens: { total: 5, text: 5, reasoning: undefined },
            },
          },
        ],
      }),
    }),
  });
}

async function runTurn(model: MockLanguageModelV4) {
  const result = streamInterviewerTurn(context, messages, model);
  const text = await result.text;
  return { text, prompt: model.doStreamCalls[0].prompt };
}

describe("streamInterviewerTurn", () => {
  it("sends the CV, Job Description and Interview Questions with What They Look For in the system prompt, inside their tags", async () => {
    const { prompt } = await runTurn(mockModel());

    const system = prompt
      .flatMap((message) => (message.role === "system" ? [message.content] : []))
      .join("\n");
    expect(system).toContain(`<cv>\n${context.cv}\n</cv>`);
    expect(system).toContain(`<job_description>\n${context.jobDescription}\n</job_description>`);
    expect(system).toContain(
      [
        "<interview_questions>",
        "1. How does React decide when to re-render a component?",
        "   What They Look For: State and props changes, parent re-renders, and memoization.",
        "2. Tell me about a time you disagreed with a teammate.",
        "   What They Look For: A calm, respectful resolution focused on the outcome.",
        "3. Which TypeScript project are you most proud of?",
        "   What They Look For: Ownership, concrete impact and the trade-offs made.",
        "</interview_questions>",
      ].join("\n"),
    );
  });

  it("sends the Candidate's Answers to the model as user messages, not in the system prompt", async () => {
    const { prompt } = await runTurn(mockModel());

    expect(prompt.filter((message) => message.role !== "system")).toEqual([
      {
        role: "assistant",
        content: [
          {
            type: "text",
            text: "Let's begin. How does React decide when to re-render a component?",
          },
        ],
      },
      { role: "user", content: [{ type: "text", text: "When its state or props change." }] },
    ]);
    const system = prompt.find((message) => message.role === "system");
    expect(system?.content).not.toContain("When its state or props change.");
  });

  it("offers the model the endMockInterview tool, with no input", async () => {
    const model = mockModel();
    await runTurn(model);

    expect(model.doStreamCalls[0].tools).toEqual([
      expect.objectContaining({
        type: "function",
        name: "endMockInterview",
        inputSchema: expect.objectContaining({ type: "object", properties: {} }),
      }),
    ]);
  });

  it("returns the Interviewer's streamed text", async () => {
    const { text } = await runTurn(mockModel(["Thank you. ", "Next question: ", "why React?"]));

    expect(text).toBe("Thank you. Next question: why React?");
  });
});
