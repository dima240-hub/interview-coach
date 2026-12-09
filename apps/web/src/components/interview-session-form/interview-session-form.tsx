"use client";

import { useActionState, useRef } from "react";
import { FOCUS_RING_CLASS_NAME } from "@/constants/focus-ring";
import { useFocusFirstInvalidField } from "@/hooks/use-focus-first-invalid-field";
import { submitInterviewSessionForm } from "./interview-session-form-action";
import {
  initialInterviewSessionFormState,
  InterviewSessionField,
  interviewSessionFieldErrorProps,
} from "./interview-session-form.model";

// `resize-y`: a textarea dragged wider would cause horizontal scroll on a phone.
const fieldClassName = `w-full resize-y rounded-md border border-black/20 bg-transparent px-3 py-2 dark:border-white/25 ${FOCUS_RING_CLASS_NAME}`;

export function InterviewSessionForm() {
  const [state, formAction, isPending] = useActionState(
    submitInterviewSessionForm,
    initialInterviewSessionFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useFocusFirstInvalidField(
    formRef,
    state.status === "invalid" ? state.errors : undefined,
  );

  const errors = state.status === "invalid" ? state.errors : {};
  const generalError =
    !isPending && state.status === "error" ? state.message : undefined;

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
    >
      {/* Markup order is the visual and tab order; no CSS reordering. */}
      <InterviewSessionField label="CV" name="cv" error={errors.cv}>
        <textarea
          id="cv"
          name="cv"
          rows={14}
          aria-required
          {...interviewSessionFieldErrorProps("cv", errors.cv)}
          defaultValue={state.values.cv}
          className={`${fieldClassName} lg:flex-1`}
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
            className={fieldClassName}
          />
        </InterviewSessionField>

        <InterviewSessionField label="Job Description" name="jobDescription" error={errors.jobDescription}>
          <textarea
            id="jobDescription"
            name="jobDescription"
            rows={10}
            aria-required
            {...interviewSessionFieldErrorProps("jobDescription", errors.jobDescription)}
            defaultValue={state.values.jobDescription}
            className={fieldClassName}
          />
        </InterviewSessionField>
      </div>

      {/* Always rendered, so screen readers announce the message when it appears. */}
      <div role="alert">
        {generalError && (
          <p className="rounded-md border border-red-700/40 bg-red-50 px-3 py-2 text-red-800 dark:border-red-400/40 dark:bg-red-950 dark:text-red-200">
            {generalError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`rounded-md bg-zinc-900 px-4 py-2 font-medium text-white disabled:opacity-60 lg:col-span-2 dark:bg-zinc-100 dark:text-zinc-900 ${FOCUS_RING_CLASS_NAME}`}
      >
        {isPending ? "Preparing…" : "Start Interview Session"}
      </button>

      <p aria-live="polite" className="sr-only">
        {isPending ? "Preparing your Interview Session…" : ""}
      </p>

      <p role="status" className="lg:col-span-2">
        {!isPending && state.status === "success"
          ? "Interview Session ready"
          : ""}
      </p>
    </form>
  );
}
