// One error message per field name; a missing key means the field is valid.
export type FieldErrors<Name extends string = string> = Partial<
  Record<Name, string>
>;
