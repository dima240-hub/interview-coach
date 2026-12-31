import { NoObjectGeneratedError } from "ai";
import { describe, expect, it } from "vitest";
import {
  INTERVIEW_QUESTION_TEXT_MAX_LENGTH,
  WHAT_THEY_LOOK_FOR_MAX_LENGTH,
} from "@/constants/interview-question";
import type { InterviewSessionInput } from "@/schemas/interview-session-input";
import { mockModel } from "@/test/mock-model";
import { generateInterviewQuestions } from "./interview-question-generator";

const input: InterviewSessionInput = {
  cv: "Frontend developer with five years of React and TypeScript.",
};

const technicalQuestion = {
  category: "technical",
  text: "How does React decide when to re-render a component?",
  whatTheyLookFor: "A clear grasp of state, props and parent re-renders.",
};

const behavioralQuestion = {
  category: "behavioral",
  text: "Tell me about a time you disagreed with a teammate.",
  whatTheyLookFor: "Respectful conflict handling and a concrete outcome.",
};

const experienceQuestion = {
  category: "experience",
  text: "Which TypeScript project are you most proud of?",
  whatTheyLookFor: "Ownership of a real project and the impact it had.",
};

describe("generateInterviewQuestions", () => {
  it("returns 3 easy Interview Questions sorted technical, behavioral, experience", async () => {
    const model = mockModel({
      questions: [experienceQuestion, technicalQuestion, behavioralQuestion],
    });

    const questions = await generateInterviewQuestions(input, model);

    expect(questions).toEqual([
      {
        category: "technical",
        difficulty: "easy",
        text: "How does React decide when to re-render a component?",
        whatTheyLookFor: "A clear grasp of state, props and parent re-renders.",
      },
      {
        category: "behavioral",
        difficulty: "easy",
        text: "Tell me about a time you disagreed with a teammate.",
        whatTheyLookFor: "Respectful conflict handling and a concrete outcome.",
      },
      {
        category: "experience",
        difficulty: "easy",
        text: "Which TypeScript project are you most proud of?",
        whatTheyLookFor: "Ownership of a real project and the impact it had.",
      },
    ]);
  });

  it.each([
    {
      problem: "a missing category",
      questions: [technicalQuestion, behavioralQuestion, { ...behavioralQuestion, text: "Why?" }],
    },
    {
      problem: "a duplicated category",
      questions: [technicalQuestion, technicalQuestion, behavioralQuestion],
    },
    {
      problem: "too few questions",
      questions: [technicalQuestion, behavioralQuestion],
    },
    {
      problem: "too many questions",
      questions: [technicalQuestion, behavioralQuestion, experienceQuestion, technicalQuestion],
    },
    {
      problem: `question text over ${INTERVIEW_QUESTION_TEXT_MAX_LENGTH} characters`,
      questions: [
        { ...technicalQuestion, text: "a".repeat(INTERVIEW_QUESTION_TEXT_MAX_LENGTH + 1) },
        behavioralQuestion,
        experienceQuestion,
      ],
    },
    {
      problem: `What They Look For over ${WHAT_THEY_LOOK_FOR_MAX_LENGTH} characters`,
      questions: [
        { ...technicalQuestion, whatTheyLookFor: "a".repeat(WHAT_THEY_LOOK_FOR_MAX_LENGTH + 1) },
        behavioralQuestion,
        experienceQuestion,
      ],
    },
  ])("rejects output with $problem", async ({ questions }) => {
    const model = mockModel({ questions });

    await expect(generateInterviewQuestions(input, model)).rejects.toThrow(NoObjectGeneratedError);
  });

  it("sends the CV to the model inside its tags", async () => {
    const model = mockModel({
      questions: [technicalQuestion, behavioralQuestion, experienceQuestion],
    });

    await generateInterviewQuestions(input, model);

    const userText = model.doGenerateCalls[0].prompt
      .flatMap((message) => (message.role === "user" ? message.content : []))
      .map((part) => (part.type === "text" ? part.text : ""))
      .join("\n");
    expect(userText).toContain(`<cv>\n${input.cv}\n</cv>`);
  });
});
