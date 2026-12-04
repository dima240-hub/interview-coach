import { z } from "zod";

const CV_MIN_LENGTH = 200;
const CV_MAX_LENGTH = 20_000;
const JOB_TITLE_MIN_LENGTH = 2;
const JOB_TITLE_MAX_LENGTH = 100;
const JOB_DESCRIPTION_MIN_LENGTH = 100;
const JOB_DESCRIPTION_MAX_LENGTH = 10_000;

// Trims first, so a whitespace-only value counts as empty.
function requiredText(label: string, min: number, max: number) {
  const format = (n: number) => n.toLocaleString("en-US");
  return z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .min(min, `${label} must be at least ${format(min)} characters.`)
    .max(max, `${label} must be at most ${format(max)} characters.`);
}

export const interviewSessionInputSchema = z.object({
  cv: requiredText("CV", CV_MIN_LENGTH, CV_MAX_LENGTH),
  jobTitle: requiredText(
    "Job Title",
    JOB_TITLE_MIN_LENGTH,
    JOB_TITLE_MAX_LENGTH,
  ),
  jobDescription: requiredText(
    "Job Description",
    JOB_DESCRIPTION_MIN_LENGTH,
    JOB_DESCRIPTION_MAX_LENGTH,
  ),
});

export type InterviewSessionInput = z.infer<typeof interviewSessionInputSchema>;
