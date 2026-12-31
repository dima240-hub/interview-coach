import type { InterviewQuestion } from "@/schemas/interview-question";
import type { InterviewSessionInput } from "@/schemas/interview-session-input";

export type InterviewSessionProps = {
  context: InterviewSessionInput & { questions: InterviewQuestion[] };
};
