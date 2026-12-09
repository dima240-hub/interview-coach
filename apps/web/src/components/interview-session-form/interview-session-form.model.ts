import { fieldErrorProps } from "@/components/field-error";
import { FormField } from "@/components/form-field";
import type { FieldErrors } from "@/types/field";
import {
  type InterviewSessionInput,
  interviewSessionInputSchema,
} from "@/schemas/interview-session-input";

export type InterviewSessionFieldName = keyof InterviewSessionInput;

// The schema is the one list of field names; everything below derives from it.
export const fieldNames = interviewSessionInputSchema.keyof().options;

export type InterviewSessionValues = Record<InterviewSessionFieldName, string>;

export type InterviewSessionFieldErrors = FieldErrors<InterviewSessionFieldName>;

// `values` is always returned, so the uncontrolled fields can show the text
// again after React resets the form (ADR 0001).
export type InterviewSessionFormState =
  | { status: "idle" | "success"; values: InterviewSessionValues }
  | {
      status: "invalid";
      values: InterviewSessionValues;
      errors: InterviewSessionFieldErrors;
    }
  | { status: "error"; values: InterviewSessionValues; message: string };

// Builds one value per field name.
export function mapFields(
  toValue: (name: InterviewSessionFieldName) => string,
): InterviewSessionValues {
  return Object.fromEntries(
    fieldNames.map((name) => [name, toValue(name)]),
  ) as InterviewSessionValues;
}

export const initialInterviewSessionFormState: InterviewSessionFormState = {
  status: "idle",
  values: mapFields(() => ""),
};

export const fieldClassName =
  "w-full rounded-md border border-black/20 bg-transparent px-3 py-2 dark:border-white/25";

// FormField and fieldErrorProps pinned to this form's field names,
// so a typo in a field name fails the type check.
export const InterviewSessionField = FormField<InterviewSessionFieldName>;
export const interviewSessionFieldErrorProps =
  fieldErrorProps<InterviewSessionFieldName>;
