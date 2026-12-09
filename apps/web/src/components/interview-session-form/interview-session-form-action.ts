import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { readText } from "@/utils/form-data";
import {
  type InterviewSessionInput,
  interviewSessionInputSchema,
} from "@/schemas/interview-session-input";
import { toFieldErrors } from "@/utils/zod-errors";
import {
  type InterviewSessionFormState,
  mapFields,
} from "./interview-session-form.model";

type SubmitInterviewSession = (input: InterviewSessionInput) => Promise<void>;

const placeholderSubmit: SubmitInterviewSession = () =>
  new Promise((resolve) => setTimeout(resolve, 1000));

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

  try {
    await submit(result.data);
  } catch (error) {
    console.error("Interview Session submit failed:", error);
    return { status: "error", values, message: GENERAL_ERROR_MESSAGE };
  }

  return { status: "success", values: result.data };
}
