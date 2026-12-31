import type { InterviewQuestion } from "@/schemas/interview-question";
import {
  type InterviewSessionInput,
  interviewSessionInputSchema,
} from "@/schemas/interview-session-input";
import type { FieldErrors } from "@/types/field";
import { readText } from "@/utils/form-data";
import { toFieldErrors } from "@/utils/zod";

export type InterviewSessionFieldName = keyof InterviewSessionInput;

export type InterviewSessionValues = Record<InterviewSessionFieldName, string>;

export type InterviewSessionFieldErrors = FieldErrors<InterviewSessionFieldName>;

export type InterviewSessionFormState =
  | { status: "idle"; values: InterviewSessionValues }
  | { status: "success"; values: InterviewSessionValues; questions: InterviewQuestion[] }
  | {
      status: "invalid";
      values: InterviewSessionValues;
      errors: InterviewSessionFieldErrors;
    }
  | { status: "error"; values: InterviewSessionValues; message: string };

// Shared by the form and its action, so the browser skips the server for invalid fields.
export function parseInterviewSessionForm(formData: FormData) {
  const values: InterviewSessionValues = { cv: readText(formData, "cv") };
  const result = interviewSessionInputSchema.safeParse(values);
  return result.success
    ? { status: "valid" as const, values, input: result.data }
    : { status: "invalid" as const, values, errors: toFieldErrors(result.error) };
}

export const initialInterviewSessionFormState: InterviewSessionFormState = {
  status: "idle",
  values: { cv: "" },
};

export const PENDING_LABEL = "Generating Interview Questions…";
