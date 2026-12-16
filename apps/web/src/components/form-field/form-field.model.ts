import type { ReactNode } from "react";

export type FormFieldProps<Name extends string = string> = {
  label: string;
  name: Name;
  error: string | undefined;
  children: ReactNode;
};
