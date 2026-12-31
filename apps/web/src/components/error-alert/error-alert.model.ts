import type { RefObject } from "react";

export type ErrorAlertProps = {
  message: string | undefined;
  onRetry?: () => void;
  // "Try again" takes focus only if focus is lost or still inside this element.
  sectionRef?: RefObject<HTMLElement | null>;
};
