import { generateText, type LanguageModel, Output } from "ai";
import { REASONING } from "@/constants/ai";
import { FEEDBACK_MAX_OUTPUT_TOKENS, FEEDBACK_TIMEOUT_MS } from "@/constants/feedback";
import { getModel } from "@/lib/ai";
import { feedbackPrompt } from "@/prompts/feedback";
import { type Feedback, generatedFeedbackSchema } from "@/schemas/feedback";
import type { MockInterviewContext, MockInterviewMessage } from "@/schemas/mock-interview";

export async function generateFeedback(
  context: MockInterviewContext,
  messages: MockInterviewMessage[],
  model: LanguageModel = getModel(),
): Promise<Feedback> {
  const { output } = await generateText({
    model,
    ...feedbackPrompt(context, messages),
    output: Output.object({ schema: generatedFeedbackSchema }),
    maxOutputTokens: FEEDBACK_MAX_OUTPUT_TOKENS,
    reasoning: REASONING,
    abortSignal: AbortSignal.timeout(FEEDBACK_TIMEOUT_MS),
  });

  const items = context.questions.map((question, position) => {
    const { score, strengths, weakPoints, modelAnswer } = output.items[position];
    return {
      category: question.category,
      text: question.text,
      score,
      strengths: [...new Set(strengths)],
      weakPoints: [...new Set(weakPoints)],
      modelAnswer,
    };
  });
  const overallScore = items.reduce((total, item) => total + item.score, 0) / items.length;

  return { summary: output.summary, overallScore, items };
}
