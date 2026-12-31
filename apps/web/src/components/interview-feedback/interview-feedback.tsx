"use client";

import { startTransition, useActionState, useId, useRef } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { categoryLabels } from "@/constants/interview-question";
import { useRestoreFocus } from "@/hooks/use-restore-focus";
import {
  formatScore,
  type InterviewFeedbackProps,
  type InterviewFeedbackState,
  initialInterviewFeedbackState,
  PENDING_LABEL,
  pointLists,
  READY_ANNOUNCEMENT,
} from "./interview-feedback.model";
import { generateInterviewFeedback } from "./interview-feedback-action";

// The action catches its own errors; this one is for a request that never gets an answer.
async function requestInterviewFeedback(
  previousState: InterviewFeedbackState,
  input: InterviewFeedbackProps,
): Promise<InterviewFeedbackState> {
  try {
    return await generateInterviewFeedback(previousState, input);
  } catch {
    return { status: "error", message: GENERAL_ERROR_MESSAGE };
  }
}

export function InterviewFeedback({ context, messages }: InterviewFeedbackProps) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [state, dispatch, isPending] = useActionState(
    requestInterviewFeedback,
    initialInterviewFeedbackState,
  );

  const feedback = state.status === "success" ? state.feedback : undefined;
  const error = !isPending && state.status === "error" ? state.message : undefined;

  useRestoreFocus(sectionRef, headingRef, feedback !== undefined);

  const requestFeedback = () => {
    startTransition(() => dispatch({ context, messages }));
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby={feedback && headingId}
      className="flex flex-col gap-4"
    >
      <p aria-live="polite" className="sr-only">
        {isPending ? PENDING_LABEL : feedback ? READY_ANNOUNCEMENT : ""}
      </p>
      <ErrorAlert message={error} onRetry={requestFeedback} sectionRef={sectionRef} />
      {!feedback && !error && (
        <button
          type="button"
          onClick={requestFeedback}
          disabled={isPending}
          className="button-primary"
        >
          {isPending ? PENDING_LABEL : "Get Feedback"}
        </button>
      )}
      {feedback && (
        <>
          <h2
            ref={headingRef}
            id={headingId}
            tabIndex={-1}
            className="text-body font-semibold tracking-tight focus-ring"
          >
            Feedback
          </h2>
          <p>
            <span className="font-medium">Overall Score: </span>
            {formatScore(feedback.overallScore)}
          </p>
          <p>{feedback.summary}</p>
          <ol className="flex flex-col gap-4">
            {feedback.items.map((item, position) => (
              <li
                key={`${item.category}-${item.text}`}
                className="flex flex-col gap-3 rounded-md border border-border bg-surface p-4"
              >
                <p className="self-start rounded-md border border-border px-2 py-0.5 text-small">
                  {categoryLabels[item.category]}
                </p>
                <h3>{item.text}</h3>
                <p>
                  <span className="font-medium">Score: </span>
                  {formatScore(item.score)}
                </p>
                {pointLists(item).map(({ key, label, points }) => {
                  const labelId = `${headingId}-${position}-${key}`;
                  return (
                    <div key={key} className="flex flex-col gap-1">
                      <h4 id={labelId} className="font-medium">
                        {label}
                      </h4>
                      <ul aria-labelledby={labelId} className="list-disc pl-5">
                        {points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
                <details>
                  <summary className="cursor-pointer font-medium focus-ring">
                    Show Model Answer
                  </summary>
                  <p className="mt-2 whitespace-pre-line">{item.modelAnswer}</p>
                </details>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
