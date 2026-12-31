import { afterEach, describe, expect, it, vi } from "vitest";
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
const attempt = { messageKind: "attempt", followUp: null, transition };
const clarification = "I mean components in general, client or server.";
// Answers both model calls: the reply and then the clarification.
const clarificationRequest = { ...attempt, messageKind: "clarificationRequest", clarification };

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
  afterEach(() => {
    vi.restoreAllMocks();
  });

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
    { asked: "an earlier Interview Question", transcript: messages, questionIndex: 0 },
    { asked: "the last Interview Question", transcript: lastQuestionMessages, questionIndex: 2 },
    {
      asked: "a Follow-up",
      transcript: [...messages, interviewer(0, followUp), candidate("Which children?")],
      questionIndex: 0,
    },
  ])("clarifies $asked and stays on it", async ({ transcript, questionIndex }) => {
    const model = mockModel(clarificationRequest);

    expect(await generateInterviewerTurn(context, transcript, model)).toEqual({
      text: clarification,
      questionIndex,
      endsMockInterview: false,
      isClarification: true,
    });
  });

  it("writes the clarification without knowing What They Look For", async () => {
    const model = mockModel(clarificationRequest);

    await generateInterviewerTurn(context, messages, model);

    expect(model.doGenerateCalls).toHaveLength(2);
    const clarificationCall = JSON.stringify(model.doGenerateCalls[1].prompt);
    expect(clarificationCall).toContain(context.questions[0].text);
    expect(clarificationCall).toContain("When its state or props change.");
    for (const { whatTheyLookFor } of context.questions) {
      expect(clarificationCall).not.toContain(whatTheyLookFor);
    }
  });

  it.each([
    { problem: "blank", clarification: " " },
    { problem: "missing", clarification: undefined },
  ])("logs a $problem clarification and repeats what it asked", async ({ clarification }) => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const model = mockModel({ ...clarificationRequest, clarification });

    expect(await generateInterviewerTurn(context, messages, model)).toEqual({
      text: "Let's begin. How does React decide when to re-render a component?",
      questionIndex: 0,
      endsMockInterview: false,
      isClarification: true,
    });
    expect(consoleError).toHaveBeenCalledWith(expect.any(String), expect.any(Error));
  });

  it.each([
    { position: "an earlier", transcript: messages, turn: nextQuestionTurn },
    { position: "the last", transcript: lastQuestionMessages, turn: closingTurn },
  ])(
    "moves on from $position Interview Question when a clarification is requested twice in a row",
    async ({ transcript, turn }) => {
      const { questionIndex = 0 } = transcript[0];

      const result = await generateInterviewerTurn(
        context,
        [
          ...transcript,
          { ...interviewer(questionIndex, clarification), isClarification: true },
          candidate("What do you mean?"),
        ],
        mockModel(clarificationRequest),
      );

      expect(result).toEqual({ ...turn, text: turn.text.replace(transition, "Let's move on.") });
    },
  );

  it("can still ask a Follow-up about the Answer given after a clarification", async () => {
    const result = await generateInterviewerTurn(
      context,
      [
        ...messages,
        { ...interviewer(0, clarification), isClarification: true },
        candidate("When its state changes."),
      ],
      mockModel({ ...attempt, followUp }),
    );

    expect(result).toEqual({ text: followUp, questionIndex: 0, endsMockInterview: false });
  });

  it.each([
    { messageKind: "dontKnow", reply: "No problem, let's move on." },
    { messageKind: "unclear", reply: "I'm not sure what you mean." },
  ])(
    "replies to a $messageKind message with a fixed sentence and moves on, ignoring any Follow-up",
    async ({ messageKind, reply }) => {
      const model = mockModel({ messageKind, followUp, transition });

      expect(await generateInterviewerTurn(context, messages, model)).toEqual({
        ...nextQuestionTurn,
        text: `${reply} ${context.questions[1].text}`,
      });
    },
  );

  it.each([null, " "])(
    "moves on with a fixed sentence when the transition is %j",
    async (blank) => {
      const model = mockModel({ ...attempt, followUp: blank, transition: blank });

      expect(await generateInterviewerTurn(context, messages, model)).toEqual({
        ...nextQuestionTurn,
        text: `Thank you. ${context.questions[1].text}`,
      });
    },
  );

  it("throws when the model returns an unknown kind of message", async () => {
    const model = mockModel({ ...attempt, messageKind: "great" });

    await expect(generateInterviewerTurn(context, messages, model)).rejects.toThrow();
  });
});
