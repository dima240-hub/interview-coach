"use client";

import { type SubmitEvent, useActionState, useRef, useState } from "react";
import { ErrorAlert } from "@/components/error-alert";
import { fieldErrorProps } from "@/components/field-error";
import { FormField } from "@/components/form-field";
import { InterviewSession } from "@/components/interview-session";
import { GENERAL_ERROR_MESSAGE } from "@/constants/error";
import { useFocusFirstInvalidField } from "@/hooks/use-focus-first-invalid-field";
import {
  type InterviewSessionFormState,
  initialInterviewSessionFormState,
  PENDING_LABEL,
  parseInterviewSessionForm,
} from "./interview-session-form.model";
import { submitInterviewSessionForm } from "./interview-session-form-action";

// The action catches its own errors; this one is for a request that never gets an answer.
async function requestInterviewSession(
  previousState: InterviewSessionFormState,
  formData: FormData,
): Promise<InterviewSessionFormState> {
  try {
    return await submitInterviewSessionForm(previousState, formData);
  } catch {
    const { values } = parseInterviewSessionForm(formData);
    return { status: "error", values, message: GENERAL_ERROR_MESSAGE };
  }
}

export function InterviewSessionForm() {
  const [actionState, formAction, isPending] = useActionState(
    requestInterviewSession,
    initialInterviewSessionFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [invalidState, setInvalidState] = useState<InterviewSessionFormState>();
  const state = invalidState ?? actionState;

  useFocusFirstInvalidField(formRef, state.status === "invalid" ? state.errors : undefined);

  // Invalid fields never start the action, so the pending label is not shown for them.
  const validateBeforeSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    const parsed = parseInterviewSessionForm(new FormData(event.currentTarget));
    if (parsed.status === "invalid") event.preventDefault();
    setInvalidState(parsed.status === "invalid" ? parsed : undefined);
  };

  const errors = state.status === "invalid" ? state.errors : {};
  const generalError = !isPending && state.status === "error" ? state.message : undefined;
  // Undefined while a new submit is pending, so InterviewSession unmounts and starts fresh.
  const context =
    !isPending && state.status === "success"
      ? { ...state.values, questions: state.questions }
      : undefined;

  const submitLabel = context ? "Restart Interview Session" : "Start Interview Session";

  return (
    <>
      <form
        ref={formRef}
        action={formAction}
        onSubmit={validateBeforeSubmit}
        noValidate
        className="flex flex-col gap-6"
      >
        <FormField label="CV" name="cv" error={errors.cv}>
          <textarea
            id="cv"
            name="cv"
            rows={14}
            aria-required
            {...fieldErrorProps("cv", errors.cv)}
            defaultValue={state.values.cv}
            className="w-full field"
          />
        </FormField>

        <ErrorAlert message={generalError} />

        <button type="submit" disabled={isPending} className="button-primary">
          {isPending ? PENDING_LABEL : submitLabel}
        </button>

        <p aria-live="polite" className="sr-only">
          {isPending ? PENDING_LABEL : ""}
        </p>
      </form>

      {context && <InterviewSession context={context} />}
    </>
  );
}
