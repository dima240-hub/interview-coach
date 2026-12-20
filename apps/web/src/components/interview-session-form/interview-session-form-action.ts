"use server";

import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { interviewSessionInputSchema } from "@/schemas/interview-session-input";
import { generateInterviewQuestions } from "@/services/interview-question-generator";
import { readText } from "@/utils/form-data";
import { toFieldErrors } from "@/utils/zod-errors";
import { type InterviewSessionFormState, mapFields } from "./interview-session-form.model";

export async function submitInterviewSessionForm(
  _previousState: InterviewSessionFormState,
  formData: FormData,
): Promise<InterviewSessionFormState> {
  const values = mapFields((name) => readText(formData, name));

  const result = interviewSessionInputSchema.safeParse(values);
  if (!result.success) {
    return { status: "invalid", values, errors: toFieldErrors(result.error) };
  }

  try {
    const questions = await generateInterviewQuestions(result.data);
    return { status: "success", values: result.data, questions };
  } catch (error) {
    console.error("Interview Question generation failed:", error);
    return { status: "error", values, message: GENERAL_ERROR_MESSAGE };
  }
}
