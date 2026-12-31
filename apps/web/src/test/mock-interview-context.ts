import type { MockInterviewContext } from "@/schemas/mock-interview";

export const mockInterviewContext: MockInterviewContext = {
  cv: "Frontend developer with five years of React and TypeScript. ".repeat(4).trim(),
  questions: [
    {
      category: "technical",
      text: "How does React decide when to re-render a component?",
      whatTheyLookFor: "State and props changes, parent re-renders, and memoization.",
    },
    {
      category: "behavioral",
      text: "Tell me about a time you disagreed with a teammate.",
      whatTheyLookFor: "A calm, respectful resolution focused on the outcome.",
    },
    {
      category: "experience",
      text: "Which TypeScript project are you most proud of?",
      whatTheyLookFor: "Ownership, concrete impact and the trade-offs made.",
    },
  ],
};
