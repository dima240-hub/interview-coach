"use client";

import { useRef } from "react";
import { useRestoreFocus } from "@/hooks/use-restore-focus";
import type { ErrorAlertProps } from "./error-alert.model";

export function ErrorAlert({ message, onRetry, sectionRef }: ErrorAlertProps) {
  const alertRef = useRef<HTMLDivElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);

  useRestoreFocus(sectionRef ?? alertRef, retryRef, message !== undefined);

  return (
    <div ref={alertRef} role="alert">
      {message && (
        <div className="flex flex-col items-start gap-2 rounded-md border border-error bg-surface px-3 py-2">
          <p className="text-error">{message}</p>
          {onRetry && (
            <button ref={retryRef} type="button" onClick={onRetry} className="button-primary">
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
