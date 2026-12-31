import { type RefObject, useEffect } from "react";
import { isFocusFree } from "@/utils/focus";

export function useRestoreFocus(
  sectionRef: RefObject<HTMLElement | null>,
  targetRef: RefObject<HTMLElement | null>,
  when: boolean,
) {
  useEffect(() => {
    if (when && isFocusFree(sectionRef.current)) targetRef.current?.focus();
  }, [sectionRef, targetRef, when]);
}
