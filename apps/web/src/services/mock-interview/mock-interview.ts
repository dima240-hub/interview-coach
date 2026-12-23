import { type LanguageModel, streamText, tool } from "ai";
import { z } from "zod";
import { MAX_OUTPUT_TOKENS, REASONING, TIMEOUT_MS } from "@/constants/ai";
import { END_MOCK_INTERVIEW_TOOL } from "@/constants/mock-interview";
import { getModel } from "@/lib/ai";
import { interviewerPrompt } from "@/prompts/interviewer";
import type { MockInterviewContext, MockInterviewMessage } from "@/schemas/mock-interview-request";

export function streamInterviewerTurn(
  context: MockInterviewContext,
  messages: MockInterviewMessage[],
  model: LanguageModel = getModel(),
) {
  return streamText({
    model,
    instructions: interviewerPrompt(context),
    messages,
    tools: {
      [END_MOCK_INTERVIEW_TOOL]: tool({
        description: "Ends the Mock Interview. Call it once, right after your closing remarks.",
        inputSchema: z.object({}),
      }),
    },
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    reasoning: REASONING,
    abortSignal: AbortSignal.timeout(TIMEOUT_MS),
    // The route handler logs stream errors; this stops the SDK's default log repeating them.
    onError: () => undefined,
  });
}
