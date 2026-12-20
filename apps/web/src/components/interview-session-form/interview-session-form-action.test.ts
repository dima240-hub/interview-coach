import { afterEach, describe, expect, it, vi } from "vitest";
import type { InterviewQuestion } from "@/schemas/interview-question";
import { generateInterviewQuestions } from "@/services/interview-question-generator";
import { initialInterviewSessionFormState } from "./interview-session-form.model";
import { submitInterviewSessionForm } from "./interview-session-form-action";

// Replaces the real generator, so no test calls the AI Gateway.
vi.mock("@/services/interview-question-generator", () => ({
  generateInterviewQuestions: vi.fn(),
}));

const generate = vi.mocked(generateInterviewQuestions);

const values = {
  cv: "Frontend developer with five years of React and TypeScript. ".repeat(4).trim(),
  jobTitle: "Senior Frontend Developer",
  jobDescription: "We are looking for a frontend developer to build our web app. ".repeat(2).trim(),
};

const questions: InterviewQuestion[] = [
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
];

function submit(input: Record<string, string>) {
  return submitInterviewSessionForm(initialInterviewSessionFormState, toFormData(input));
}

function toFormData(input: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [name, value] of Object.entries(input)) {
    formData.append(name, value);
  }
  return formData;
}

describe("submitInterviewSessionForm", () => {
  // Restores spies even when a test fails before reaching its end.
  afterEach(() => {
    vi.restoreAllMocks();
    generate.mockReset();
  });

  it("returns a success state with the generated Interview Questions and the submitted values", async () => {
    generate.mockResolvedValue(questions);

    const state = await submit(values);

    expect(state).toEqual({ status: "success", values, questions });
  });

  it("calls the generator once with the submitted values", async () => {
    generate.mockResolvedValue(questions);

    await submit(values);

    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate).toHaveBeenCalledWith(values);
  });

  it("passes the trimmed values to the generator", async () => {
    generate.mockResolvedValue(questions);

    await submit({
      cv: `  ${values.cv}\n`,
      jobTitle: `\t${values.jobTitle}  `,
      jobDescription: `\n${values.jobDescription} `,
    });

    expect(generate).toHaveBeenCalledWith(values);
  });

  it("returns a general error with the submitted values when the generator throws", async () => {
    generate.mockRejectedValue(new Error("AI Gateway timeout"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {
      // Silences the expected server log, so the test output stays clean.
    });

    const state = await submit(values);

    expect(state).toEqual({
      status: "error",
      values,
      message: "Something went wrong. Please try again.",
    });
    expect(consoleError).toHaveBeenCalled();
  });

  it.each([
    ["cv", "missing", undefined, "CV is required."],
    ["cv", "whitespace-only", " \n\t ", "CV is required."],
    ["cv", "below its minimum", "a".repeat(199), "CV must be at least 200 characters."],
    ["cv", "above its maximum", "a".repeat(20_001), "CV must be at most 20,000 characters."],
    ["jobTitle", "missing", undefined, "Job Title is required."],
    ["jobTitle", "whitespace-only", "   ", "Job Title is required."],
    ["jobTitle", "below its minimum", "a", "Job Title must be at least 2 characters."],
    ["jobTitle", "above its maximum", "a".repeat(101), "Job Title must be at most 100 characters."],
    ["jobDescription", "missing", undefined, "Job Description is required."],
    ["jobDescription", "whitespace-only", "\n \n", "Job Description is required."],
    [
      "jobDescription",
      "below its minimum",
      "a".repeat(99),
      "Job Description must be at least 100 characters.",
    ],
    [
      "jobDescription",
      "above its maximum",
      "a".repeat(10_001),
      "Job Description must be at most 10,000 characters.",
    ],
  ] as const)(
    "returns only a %s error without calling the generator when it is %s",
    async (field, _case, value, message) => {
      const submitted: Record<string, string> = { ...values };
      if (value === undefined) delete submitted[field];
      else submitted[field] = value;

      const state = await submit(submitted);

      expect(state).toEqual({
        status: "invalid",
        values: { ...values, [field]: value ?? "" },
        errors: { [field]: message },
      });
      expect(generate).not.toHaveBeenCalled();
    },
  );

  it("returns every field error at once", async () => {
    const submitted = { cv: "too short", jobTitle: "", jobDescription: "  " };

    const state = await submit(submitted);

    expect(state).toEqual({
      status: "invalid",
      values: submitted,
      errors: {
        cv: "CV must be at least 200 characters.",
        jobTitle: "Job Title is required.",
        jobDescription: "Job Description is required.",
      },
    });
    expect(generate).not.toHaveBeenCalled();
  });
});
