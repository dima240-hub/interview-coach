import { type FieldErrorProps, fieldErrorId } from "./field-error.model";

export function FieldError({ name, message }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={fieldErrorId(name)} className="text-small text-error">
      {message}
    </p>
  );
}
