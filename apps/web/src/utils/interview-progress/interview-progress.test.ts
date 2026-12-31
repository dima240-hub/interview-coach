import { describe, expect, it } from "vitest";
import { interviewProgress } from "./interview-progress";

const interviewer = (questionIndex: number) => ({ role: "assistant", questionIndex });
const clarification = { ...interviewer(0), isClarification: true };
const answer = { role: "user" };

describe("interviewProgress", () => {
  it.each([
    { state: "the opening message", messages: [interviewer(0)], questionIndex: 0, answersLeft: 2 },
    {
      state: "a first Answer",
      messages: [interviewer(0), answer],
      questionIndex: 0,
      answersLeft: 1,
    },
    {
      state: "a Follow-up and its Answer",
      messages: [interviewer(0), answer, interviewer(0), answer],
      questionIndex: 0,
      answersLeft: 0,
    },
    {
      state: "a clarification of the Interview Question",
      messages: [interviewer(0), answer, clarification],
      questionIndex: 0,
      answersLeft: 2,
    },
    {
      state: "a clarification of the Follow-up",
      messages: [interviewer(0), answer, interviewer(0), answer, clarification],
      questionIndex: 0,
      answersLeft: 1,
    },
    {
      state: "the next Interview Question",
      messages: [interviewer(0), answer, interviewer(1)],
      questionIndex: 1,
      answersLeft: 2,
    },
    {
      state: "an Answer to the next Interview Question",
      messages: [interviewer(0), answer, interviewer(0), answer, interviewer(1), answer],
      questionIndex: 1,
      answersLeft: 1,
    },
  ])(
    "counts the Answers left for the current Interview Question after $state",
    ({ messages, questionIndex, answersLeft }) => {
      expect(interviewProgress(messages)).toEqual({ questionIndex, answersLeft });
    },
  );
});
