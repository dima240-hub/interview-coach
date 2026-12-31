import { describe, expect, it } from "vitest";
import type { MockInterviewMessage } from "@/schemas/mock-interview";
import { mockInterviewContext as context } from "@/test/mock-interview-context";
import { mockModel } from "@/test/mock-model";
import { generateInterviewerTurn } from "./mock-interview";

const interviewer = (questionIndex: number, content: string): MockInterviewMessage => ({
  role: "assistant",
  content,
  questionIndex,
});

const candidate = (content: string): MockInterviewMessage => ({ role: "user", content });

const messages = [
  interviewer(0, "Let's begin. How does React decide when to re-render a component?"),
  candidate("When its state or props change."),
];

const lastQuestionMessages = [
  interviewer(2, "Which TypeScript project are you most proud of?"),
  candidate("A dashboard."),
];

const transition = "Got it, state changes.";
const followUp = "What about its children?";
const attempt = { answerKind: "attempt", followUp: null, transition };

const nextQuestionTurn = {
  text: `${transition} Tell me about a time you disagreed with a teammate.`,
  questionIndex: 1,
  endsMockInterview: false,
};

const closingTurn = {
  text: `${transition} That was the last Interview Question, so the Mock Interview ends here. Thank you for your time.`,
  questionIndex: 2,
  endsMockInterview: true,
};

async function promptFor(transcript: MockInterviewMessage[]) {
  const model = mockModel(attempt);
  await generateInterviewerTurn(context, transcript, model);
  const { prompt } = model.doGenerateCalls[0];
  const system = prompt
    .flatMap((message) => (message.role === "system" ? [message.content] : []))
    .join("\n");
  return { system, conversation: prompt.filter((message) => message.role !== "system") };
}

describe("generateInterviewerTurn", () => {
  it("sends the CV and only the Interview Questions asked so far, inside their tags", async () => {
    const { system } = await promptFor([
      ...messages,
      interviewer(1, "Tell me about a time you disagreed with a teammate."),
      candidate("Once, about testing."),
    ]);

    expect(system).toContain(`<cv>\n${context.cv}\n</cv>`);
    expect(system).toContain(
      [
        "<interview_questions>",
        "1. How does React decide when to re-render a component?",
        "   What They Look For: State and props changes, parent re-renders, and memoization.",
        "2. Tell me about a time you disagreed with a teammate.",
        "   What They Look For: A calm, respectful resolution focused on the outcome.",
        "</interview_questions>",
      ].join("\n"),
    );
    expect(system).not.toContain(context.questions[2].text);
  });

  it("sends the whole conversation as messages, not in the system prompt", async () => {
    const { system, conversation } = await promptFor(messages);

    expect(conversation).toEqual([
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
    expect(system).not.toContain("When its state or props change.");
  });

  it("asks the model's Follow-up and stays on the Interview Question", async () => {
    const model = mockModel({ ...attempt, followUp });

    expect(await generateInterviewerTurn(context, messages, model)).toEqual({
      text: followUp,
      questionIndex: 0,
      endsMockInterview: false,
    });
  });

  it.each([
    { position: "an earlier", transcript: messages, turn: nextQuestionTurn },
    { position: "the last", transcript: lastQuestionMessages, turn: closingTurn },
  ])(
    "moves on from $position Interview Question when there is no Follow-up",
    async ({ transcript, turn }) => {
      expect(await generateInterviewerTurn(context, transcript, mockModel(attempt))).toEqual(turn);
    },
  );

  it.each([
    { position: "an earlier", transcript: messages, turn: nextQuestionTurn },
    { position: "the last", transcript: lastQuestionMessages, turn: closingTurn },
  ])(
    "moves on from $position Interview Question after 2 Answers, even if the model asks a Follow-up",
    async ({ transcript, turn }) => {
      const { questionIndex = 0 } = transcript[0];

      const result = await generateInterviewerTurn(
        context,
        [...transcript, interviewer(questionIndex, "Can you say more?"), candidate("No.")],
        mockModel({ ...attempt, followUp }),
      );

      expect(result).toEqual(turn);
    },
  );

  it.each([
    { answerKind: "dontKnow", reply: "No problem, let's move on." },
    { answerKind: "unclear", reply: "I'm not sure what you mean." },
  ])(
    "replies to a $answerKind Answer with a fixed sentence and moves on, ignoring any Follow-up",
    async ({ answerKind, reply }) => {
      const model = mockModel({ answerKind, followUp, transition });

      expect(await generateInterviewerTurn(context, messages, model)).toEqual({
        ...nextQuestionTurn,
        text: `${reply} ${context.questions[1].text}`,
      });
    },
  );

  it.each([
    { problem: "an unknown kind of Answer", reply: { ...attempt, answerKind: "great" } },
    {
      problem: "a blank Follow-up and transition",
      reply: { ...attempt, followUp: " ", transition: " " },
    },
  ])("throws instead of returning an empty message for $problem", async ({ reply }) => {
    await expect(generateInterviewerTurn(context, messages, mockModel(reply))).rejects.toThrow();
  });
});
