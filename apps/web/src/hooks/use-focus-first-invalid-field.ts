import { type RefObject, useEffect } from "react";
import type { FieldErrors } from "@/lib/field-errors";

// After a failed submit, focuses the first field with an error, in markup order.
// `errors` must be a new object per failed submit and `undefined` otherwise,
// so the effect runs once per submit and not while the Candidate types.
export function useFocusFirstInvalidField(
  formRef: RefObject<HTMLFormElement | null>,
  errors: FieldErrors | undefined,
) {
  useEffect(() => {
    const form = formRef.current;
    if (!errors || !form) return;

    const firstInvalid = Array.from(form.elements).find(
      (element) =>
        (element instanceof HTMLInputElement ||
          element instanceof HTMLTextAreaElement ||
          element instanceof HTMLSelectElement) &&
        errors[element.name],
    );

    if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
  }, [formRef, errors]);
}
