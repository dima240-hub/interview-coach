import { z } from "zod";
import type { FieldErrors } from "@/types/field";

export function toFieldErrors<T extends Record<string, unknown>>(
  error: z.ZodError<T>,
): FieldErrors<Extract<keyof T, string>> {
  const { fieldErrors } = z.flattenError(error);
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([name, messages]) => [name, messages?.[0]]),
  ) as FieldErrors<Extract<keyof T, string>>;
}

export function requiredText(label: string, min: number, max: number) {
  const format = (n: number) => n.toLocaleString("en-US");
  return z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .min(min, `${label} must be at least ${format(min)} characters.`)
    .max(max, `${label} must be at most ${format(max)} characters.`);
}
