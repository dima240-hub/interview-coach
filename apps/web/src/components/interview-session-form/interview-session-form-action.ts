import { z } from "zod";
import {
  type InterviewSessionInput,
  interviewSessionInputSchema,
} from "@/lib/interview-session-input";
import {
  fieldNames,
  type InterviewSessionFieldErrors,
  type InterviewSessionFormState,
  mapFields,
} from "./interview-session-form.model";

type SubmitInterviewSession = (input: InterviewSessionInput) => Promise<void>;

const placeholderSubmit: SubmitInterviewSession = () =>
  new Promise((resolve) => setTimeout(resolve, 1000));

function readText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function submitInterviewSessionForm(
  _previousState: InterviewSessionFormState,
  formData: FormData,
  submit: SubmitInterviewSession = placeholderSubmit,
): Promise<InterviewSessionFormState> {
  const values = mapFields((name) => readText(formData, name));

  const result = interviewSessionInputSchema.safeParse(values);
  if (!result.success) {
    return { status: "invalid", values, errors: toFieldErrors(result.error) };
  }

  await submit(result.data);

  return { status: "success", values: result.data };
}

function toFieldErrors(
  error: z.ZodError<InterviewSessionInput>,
): InterviewSessionFieldErrors {
  const { fieldErrors } = z.flattenError(error);
  return Object.fromEntries(
    fieldNames.map((name) => [name, fieldErrors[name]?.[0]]),
  );
}
