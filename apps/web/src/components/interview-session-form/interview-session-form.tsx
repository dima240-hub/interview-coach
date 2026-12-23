"use client";

import { type SubmitEvent, useActionState, useRef, useState } from "react";
import { InterviewQuestionList } from "@/components/interview-question-list";
import { MockInterview } from "@/components/mock-interview";
import { useFocusFirstInvalidField } from "@/hooks/use-focus-first-invalid-field";
import {
  InterviewSessionField,
  type InterviewSessionFormState,
  initialInterviewSessionFormState,
  interviewSessionFieldErrorProps,
  PENDING_LABEL,
  parseInterviewSessionForm,
} from "./interview-session-form.model";
import { submitInterviewSessionForm } from "./interview-session-form-action";

export function InterviewSessionForm() {
  const [actionState, formAction, isPending] = useActionState(
    submitInterviewSessionForm,
    initialInterviewSessionFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [invalidState, setInvalidState] = useState<InterviewSessionFormState>();
  const state = invalidState ?? actionState;
  // Tied to the result it was started for, so a new submit shows a fresh "Start Mock Interview".
  const [mockInterviewFor, setMockInterviewFor] = useState<InterviewSessionFormState>();

  useFocusFirstInvalidField(formRef, state.status === "invalid" ? state.errors : undefined);

  // Invalid fields never start the action, so the pending label is not shown for them.
  function validateBeforeSubmit(event: SubmitEvent<HTMLFormElement>) {
    const parsed = parseInterviewSessionForm(new FormData(event.currentTarget));
    if (parsed.status === "invalid") event.preventDefault();
    setInvalidState(parsed.status === "invalid" ? parsed : undefined);
  }

  const errors = state.status === "invalid" ? state.errors : {};
  const generalError = !isPending && state.status === "error" ? state.message : undefined;
  const questions = !isPending && state.status === "success" ? state.questions : undefined;
  const isMockInterviewStarted = mockInterviewFor === state;
  return (
    <>
      <form
        ref={formRef}
        action={formAction}
        onSubmit={validateBeforeSubmit}
        noValidate
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <InterviewSessionField label="CV" name="cv" error={errors.cv}>
          <textarea
            id="cv"
            name="cv"
            rows={14}
            aria-required
            {...interviewSessionFieldErrorProps("cv", errors.cv)}
            defaultValue={state.values.cv}
            className="w-full field lg:flex-1"
          />
        </InterviewSessionField>

        <div className="flex flex-col gap-6">
          <InterviewSessionField label="Job Title" name="jobTitle" error={errors.jobTitle}>
            <input
              id="jobTitle"
              name="jobTitle"
              type="text"
              aria-required
              {...interviewSessionFieldErrorProps("jobTitle", errors.jobTitle)}
              defaultValue={state.values.jobTitle}
              className="w-full field"
            />
          </InterviewSessionField>

          <InterviewSessionField
            label="Job Description"
            name="jobDescription"
            error={errors.jobDescription}
          >
            <textarea
              id="jobDescription"
              name="jobDescription"
              rows={10}
              aria-required
              {...interviewSessionFieldErrorProps("jobDescription", errors.jobDescription)}
              defaultValue={state.values.jobDescription}
              className="w-full field"
            />
          </InterviewSessionField>
        </div>

        <div role="alert">
          {generalError && (
            <p className="rounded-md border border-error bg-surface px-3 py-2 text-error">
              {generalError}
            </p>
          )}
        </div>

        <button type="submit" disabled={isPending} className="button-primary lg:col-span-2">
          {isPending ? PENDING_LABEL : "Start Interview Session"}
        </button>

        <p aria-live="polite" className="sr-only">
          {isPending ? PENDING_LABEL : ""}
        </p>

        <p role="status" className="text-success lg:col-span-2">
          {questions ? "Interview Session ready" : ""}
        </p>
      </form>

      {questions &&
        (isMockInterviewStarted ? (
          <MockInterview context={{ ...state.values, questions }} />
        ) : (
          <>
            <InterviewQuestionList questions={questions} />
            <button
              type="button"
              onClick={() => setMockInterviewFor(state)}
              className="button-primary"
            >
              Start Mock Interview
            </button>
          </>
        ))}
    </>
  );
}
