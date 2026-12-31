import type { ReactNode } from "react";

export type FormFieldProps = {
  label: string;
  name: string;
  error: string | undefined;
  children: ReactNode;
};
