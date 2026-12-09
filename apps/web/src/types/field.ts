export type FieldErrors<Name extends string = string> = Partial<
  Record<Name, string>
>;
