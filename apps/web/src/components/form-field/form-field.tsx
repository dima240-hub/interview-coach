import { FieldError } from "@/components/field-error";
import type { FormFieldProps } from "./form-field.model";

// Label, control and error message for one required field.
export function FormField<Name extends string>({
  label,
  name,
  error,
  children,
}: FormFieldProps<Name>) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="font-medium">
        {label} <span className="font-normal text-zinc-500">(required)</span>
      </label>
      {children}
      <FieldError name={name} message={error} />
    </div>
  );
}
