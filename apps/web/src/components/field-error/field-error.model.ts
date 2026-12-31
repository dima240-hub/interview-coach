export type FieldErrorProps = {
  name: string;
  message: string | undefined;
};

export function fieldErrorId(name: string) {
  return `${name}-error`;
}

export function fieldErrorProps(name: string, message: string | undefined) {
  return message ? { "aria-invalid": true, "aria-describedby": fieldErrorId(name) } : {};
}
