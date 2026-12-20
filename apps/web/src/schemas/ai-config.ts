import { z } from "zod";

export const aiConfigSchema = z.object({
  AI_GATEWAY_API_KEY: z.string().trim().min(1, "AI_GATEWAY_API_KEY is missing."),
  AI_MODEL: z
    .string()
    .trim()
    .regex(/^[^/\s]+\/[^/\s]+$/, "AI_MODEL must be a gateway ID in provider/model form."),
});
