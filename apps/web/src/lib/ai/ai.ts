import { aiConfigSchema } from "@/schemas/ai-config";

// Read at call time, not at build time, so a missing key fails the request, not the build.
export function getModel(): string {
  const result = aiConfigSchema.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => issue.message).join(" ");
    throw new Error(`Invalid AI configuration: ${problems}`);
  }
  return result.data.AI_MODEL;
}
