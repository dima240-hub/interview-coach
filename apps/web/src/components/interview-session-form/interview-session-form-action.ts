"use server";

import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { generateInterviewQuestions } from "@/services/interview-question-generator";
import {
  type InterviewSessionFormState,
  parseInterviewSessionForm,
} from "./interview-session-form.model";

export async function submitInterviewSessionForm(
  _previousState: InterviewSessionFormState,
  formData: FormData,
): Promise<InterviewSessionFormState> {
  const parsed = parseInterviewSessionForm(formData);
  if (parsed.status === "invalid") return parsed;

  try {
    const questions = await generateInterviewQuestions(parsed.input);
    return { status: "success", values: parsed.input, questions };
  } catch (error) {
    console.error("Interview Question generation failed:", error);
    return { status: "error", values: parsed.values, message: GENERAL_ERROR_MESSAGE };
  }
}
