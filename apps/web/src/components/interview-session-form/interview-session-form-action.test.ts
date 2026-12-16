import { afterEach, describe, expect, it, vi } from "vitest";
import { initialInterviewSessionFormState } from "./interview-session-form.model";
import { submitInterviewSessionForm } from "./interview-session-form-action";

const values = {
  cv: "Frontend developer with five years of React and TypeScript. ".repeat(4).trim(),
  jobTitle: "Senior Frontend Developer",
  jobDescription: "We are looking for a frontend developer to build our web app. ".repeat(2).trim(),
};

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
  });

  it("returns a success state with the submitted values", async () => {
    const submit = vi.fn().mockResolvedValue(undefined);

    const state = await submitInterviewSessionForm(
      initialInterviewSessionFormState,
      toFormData(values),
      submit,
    );

    expect(state).toEqual({ status: "success", values });
  });

  it("calls the submit function once with the submitted values", async () => {
    const submit = vi.fn().mockResolvedValue(undefined);

    await submitInterviewSessionForm(initialInterviewSessionFormState, toFormData(values), submit);

    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith(values);
  });

  it("passes the trimmed values to the submit function", async () => {
    const submit = vi.fn().mockResolvedValue(undefined);

    await submitInterviewSessionForm(
      initialInterviewSessionFormState,
      toFormData({
        cv: `  ${values.cv}\n`,
        jobTitle: `\t${values.jobTitle}  `,
        jobDescription: `\n${values.jobDescription} `,
      }),
      submit,
    );

    expect(submit).toHaveBeenCalledWith(values);
  });

  it("returns a general error with the submitted values when the submit function throws", async () => {
    const submit = vi.fn().mockRejectedValue(new Error("Anthropic API timeout"));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {
      // Silences the expected server log, so the test output stays clean.
    });

    const state = await submitInterviewSessionForm(
      initialInterviewSessionFormState,
      toFormData(values),
      submit,
    );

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
  ] as const)("returns only a %s error when it is %s", async (field, _case, value, message) => {
    const submit = vi.fn().mockResolvedValue(undefined);
    const submitted: Record<string, string> = { ...values };
    if (value === undefined) delete submitted[field];
    else submitted[field] = value;

    const state = await submitInterviewSessionForm(
      initialInterviewSessionFormState,
      toFormData(submitted),
      submit,
    );

    expect(state).toEqual({
      status: "invalid",
      values: { ...values, [field]: value ?? "" },
      errors: { [field]: message },
    });
    expect(submit).not.toHaveBeenCalled();
  });

  it("returns every field error at once", async () => {
    const submit = vi.fn().mockResolvedValue(undefined);
    const submitted = { cv: "too short", jobTitle: "", jobDescription: "  " };

    const state = await submitInterviewSessionForm(
      initialInterviewSessionFormState,
      toFormData(submitted),
      submit,
    );

    expect(state).toEqual({
      status: "invalid",
      values: submitted,
      errors: {
        cv: "CV must be at least 200 characters.",
        jobTitle: "Job Title is required.",
        jobDescription: "Job Description is required.",
      },
    });
    expect(submit).not.toHaveBeenCalled();
  });
});
