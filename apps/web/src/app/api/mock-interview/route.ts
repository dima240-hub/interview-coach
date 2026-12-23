import {
  createUIMessageStreamResponse,
  type TextStreamPart,
  type ToolSet,
  toUIMessageStream,
} from "ai";
import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { mockInterviewRequestSchema } from "@/schemas/mock-interview-request";
import { streamInterviewerTurn } from "@/services/mock-interview";

function logAndMaskStreamError(error: unknown): string {
  console.error("Mock Interview stream failed:", error);
  return GENERAL_ERROR_MESSAGE;
}

// streamText reports its timeout as an abort, which onError and useChat both ignore.
function abortsAsErrors<TOOLS extends ToolSet>() {
  return new TransformStream<TextStreamPart<TOOLS>, TextStreamPart<TOOLS>>({
    transform(part, controller) {
      controller.enqueue(part.type === "abort" ? { type: "error", error: part.reason } : part);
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
    const turn = streamInterviewerTurn(result.data.context, result.data.messages);
    const stream = toUIMessageStream({
      stream: turn.stream.pipeThrough(abortsAsErrors()),
      onError: logAndMaskStreamError,
    });
    return createUIMessageStreamResponse({ stream });
  } catch (error) {
    console.error("Mock Interview turn failed:", error);
    return Response.json({ error: GENERAL_ERROR_MESSAGE }, { status: 500 });
  }
}
