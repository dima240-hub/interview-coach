import { generateText, type LanguageModel, Output } from "ai";
import { getModel } from "@/lib/ai";
import { interviewQuestionsPrompt } from "@/prompts/interview-questions";
import {
  generatedInterviewQuestionsSchema,
  type InterviewQuestion,
  interviewQuestionCategorySchema,
  interviewQuestionDifficultySchema,
} from "@/schemas/interview-question";
import type { InterviewSessionInput } from "@/schemas/interview-session-input";

// The enum's declaration order: technical, behavioral, experience.
const CATEGORY_ORDER = interviewQuestionCategorySchema.options;

// Three short questions fit well under this; the cap keeps output costs low.
const MAX_OUTPUT_TOKENS = 600;

const TIMEOUT_MS = 30_000;

// Reasoning tokens count toward the cap; short questions need little of it.
const REASONING = "minimal";

export async function generateInterviewQuestions(
  input: InterviewSessionInput,
  model: LanguageModel = getModel(),
): Promise<InterviewQuestion[]> {
  const { output } = await generateText({
    model,
    ...interviewQuestionsPrompt(input),
    output: Output.object({ schema: generatedInterviewQuestionsSchema }),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    reasoning: REASONING,
    abortSignal: AbortSignal.timeout(TIMEOUT_MS),
  });

  return output.questions
    .map((question) => ({ ...question, difficulty: interviewQuestionDifficultySchema.enum.easy }))
    .sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));
}
