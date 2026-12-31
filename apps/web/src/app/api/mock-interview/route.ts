import { createUIMessageStream, createUIMessageStreamResponse } from "ai";
import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { type MockInterviewUIMessage, mockInterviewRequestSchema } from "@/schemas/mock-interview";
import { generateInterviewerTurn, type InterviewerTurn } from "@/services/mock-interview";

const TEXT_ID = "interviewer-text";

// The turn is already complete; it is sent as a stream because that is the format useChat reads.
function toMessageStream({ text, ...messageMetadata }: InterviewerTurn) {
  return createUIMessageStream<MockInterviewUIMessage>({
    execute: ({ writer }) => {
      writer.write({ type: "start", messageMetadata });
      writer.write({ type: "text-start", id: TEXT_ID });
      writer.write({ type: "text-delta", id: TEXT_ID, delta: text });
      writer.write({ type: "text-end", id: TEXT_ID });
      writer.write({ type: "finish" });
    },
  });
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const result = mockInterviewRequestSchema.safeParse(body);
  if (!result.success) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    const turn = await generateInterviewerTurn(result.data.context, result.data.messages);
    return createUIMessageStreamResponse({ stream: toMessageStream(turn) });
  } catch (error) {
    console.error("Mock Interview turn failed:", error);
    return Response.json({ error: GENERAL_ERROR_MESSAGE }, { status: 500 });
  }
}
