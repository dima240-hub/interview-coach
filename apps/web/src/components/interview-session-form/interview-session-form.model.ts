import { fieldErrorProps } from "@/components/field-error";
import { FormField } from "@/components/form-field";
import type { InterviewQuestion } from "@/schemas/interview-question";
import {
  type InterviewSessionInput,
  interviewSessionInputSchema,
} from "@/schemas/interview-session-input";
import type { FieldErrors } from "@/types/field";
import { readText } from "@/utils/form-data";
import { toFieldErrors } from "@/utils/zod-errors";

export type InterviewSessionFieldName = keyof InterviewSessionInput;

export const fieldNames = interviewSessionInputSchema.keyof().options;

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

export function mapFields(
  toValue: (name: InterviewSessionFieldName) => string,
): InterviewSessionValues {
  return Object.fromEntries(
    fieldNames.map((name) => [name, toValue(name)]),
  ) as InterviewSessionValues;
}

// Shared by the form and its action, so the browser skips the server for invalid fields.
export function parseInterviewSessionForm(formData: FormData) {
  const values = mapFields((name) => readText(formData, name));
  const result = interviewSessionInputSchema.safeParse(values);
  return result.success
    ? { status: "valid" as const, values, input: result.data }
    : { status: "invalid" as const, values, errors: toFieldErrors(result.error) };
}

export const initialInterviewSessionFormState: InterviewSessionFormState = {
  status: "idle",
  values: mapFields(() => ""),
};

export const PENDING_LABEL = "Generating Interview Questions…";

export const InterviewSessionField = FormField<InterviewSessionFieldName>;
export const interviewSessionFieldErrorProps = fieldErrorProps<InterviewSessionFieldName>;
