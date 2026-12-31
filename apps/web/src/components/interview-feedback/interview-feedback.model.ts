import { SCORE_MAX } from "@/constants/feedback";
import type { Feedback, FeedbackItem } from "@/schemas/feedback";
import type { MockInterviewContext, MockInterviewUIMessage } from "@/schemas/mock-interview";

export type InterviewFeedbackProps = {
  context: MockInterviewContext;
  messages: MockInterviewUIMessage[];
};

export type InterviewFeedbackState =
  | { status: "idle" }
  | { status: "success"; feedback: Feedback }
  | { status: "error"; message: string };

export const initialInterviewFeedbackState: InterviewFeedbackState = { status: "idle" };

export const PENDING_LABEL = "Preparing Feedback…";

export const READY_ANNOUNCEMENT = "Feedback ready";

export function formatScore(score: number): string {
  return `${Number(score.toFixed(1))} / ${SCORE_MAX}`;
}

export function pointLists(item: FeedbackItem): { key: string; label: string; points: string[] }[] {
  return [
    { key: "strengths", label: "Strengths", points: item.strengths },
    { key: "weak-points", label: "Weak Points", points: item.weakPoints },
  ].filter((list) => list.points.length > 0);
}
