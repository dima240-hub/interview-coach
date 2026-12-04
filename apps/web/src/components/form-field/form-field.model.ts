import type { ReactNode } from "react";

// Generic so a form can pin `Name` to its own field names.
export type FormFieldProps<Name extends string = string> = {
  label: string;
  // Must match the control's `id` and `name`.
  name: Name;
  error: string | undefined;
  // The control itself: an <input>, a <textarea> or a <select>.
  children: ReactNode;
};
