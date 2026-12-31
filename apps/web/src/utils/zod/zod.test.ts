import { describe, expect, it } from "vitest";
import { z } from "zod";
import { requiredText, toFieldErrors } from "./zod";

const schema = z.object({
  answer: z.string().min(1, "Answer is required.").max(5, "Answer is too long."),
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
    expect(fieldErrorsFor({ answer: "", cv: "" })).toEqual({
      answer: "Answer is required.",
      cv: "CV is required.",
    });
  });

  it("leaves out fields that are valid", () => {
    expect(fieldErrorsFor({ answer: "Too long answer", cv: "Five years of React." })).toEqual({
      answer: "Answer is too long.",
    });
  });
});

describe("requiredText", () => {
  const nameSchema = requiredText("Name", 2, 1000);

  const firstMessageFor = (input: string) => nameSchema.safeParse(input).error?.issues[0]?.message;

  it.each(["", "   "])("reports %j as missing", (input) => {
    expect(firstMessageFor(input)).toBe("Name is required.");
  });

  it("reports text outside the length limits", () => {
    expect(firstMessageFor("a")).toBe("Name must be at least 2 characters.");
    expect(firstMessageFor("a".repeat(1001))).toBe("Name must be at most 1,000 characters.");
  });

  it("accepts and trims text at the length limits", () => {
    expect(nameSchema.parse(" ab ")).toBe("ab");
    expect(nameSchema.parse("a".repeat(1000))).toHaveLength(1000);
  });
});
