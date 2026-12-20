import { describe, expect, it } from "vitest";
import { z } from "zod";
import { toFieldErrors } from "./zod-errors";

const schema = z.object({
  jobTitle: z.string().min(1, "Job title is required.").max(5, "Job title is too long."),
  cv: z.string().min(1, "CV is required."),
});

function fieldErrorsFor(input: unknown) {
  const result = schema.safeParse(input);
  if (result.success) {
    throw new Error("Expected the input to be invalid.");
  }
  return toFieldErrors(result.error);
}

describe("toFieldErrors", () => {
  it("keeps the first message of each invalid field", () => {
    expect(fieldErrorsFor({ jobTitle: "", cv: "" })).toEqual({
      jobTitle: "Job title is required.",
      cv: "CV is required.",
    });
  });

  it("leaves out fields that are valid", () => {
    expect(fieldErrorsFor({ jobTitle: "Too long title", cv: "Five years of React." })).toEqual({
      jobTitle: "Job title is too long.",
    });
  });
});
