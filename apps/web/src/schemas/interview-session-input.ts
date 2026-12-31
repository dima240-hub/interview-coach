import { z } from "zod";
import { requiredText } from "@/utils/zod";

const CV_MIN_LENGTH = 200;
const CV_MAX_LENGTH = 20_000;

export const interviewSessionInputSchema = z.object({
  cv: requiredText("CV", CV_MIN_LENGTH, CV_MAX_LENGTH),
});

export type InterviewSessionInput = z.infer<typeof interviewSessionInputSchema>;
