export type FieldErrorProps = {
  // The field's `name`, used to build the message id.
  name: string;
  // No message means no error, and nothing is rendered.
  message: string | undefined;
};

export function fieldErrorId(name: string) {
  return `${name}-error`;
}

// The aria-* props that link a field to its FieldError.
// Generic so a form can pin `Name` to its own field names.
export function fieldErrorProps<Name extends string>(
  name: Name,
  message: string | undefined,
) {
  return message
    ? { "aria-invalid": true, "aria-describedby": fieldErrorId(name) }
    : {};
}
