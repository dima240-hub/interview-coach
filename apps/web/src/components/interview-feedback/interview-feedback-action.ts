"use server";

import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { feedbackRequestSchema } from "@/schemas/feedback";
import { generateFeedback } from "@/services/feedback-generator";
import type { InterviewFeedbackState } from "./interview-feedback.model";

export async function generateInterviewFeedback(
  _previousState: InterviewFeedbackState,
  input: unknown,
): Promise<InterviewFeedbackState> {
  const result = feedbackRequestSchema.safeParse(input);
  if (!result.success) return { status: "error", message: GENERAL_ERROR_MESSAGE };

  try {
    const feedback = await generateFeedback(result.data.context, result.data.messages);
    return { status: "success", feedback };
  } catch (error) {
    console.error("Feedback generation failed:", error);
    return { status: "error", message: GENERAL_ERROR_MESSAGE };
  }
}
