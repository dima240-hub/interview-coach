import { type RefObject, useEffect } from "react";
import type { FieldErrors } from "@/types/field";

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
