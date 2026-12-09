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
