import { expect, test } from "@playwright/test";

test("an empty submit shows each field's error and focuses the first invalid field", async ({
  page,
}) => {
  await page.goto("/interviews/new");

  await page.getByRole("button", { name: "Start Interview Session" }).click();

  const cv = page.getByLabel("CV");
  const jobTitle = page.getByLabel("Job Title");
  const jobDescription = page.getByLabel("Job Description");

  await expect(cv).toHaveAccessibleDescription("CV is required.");
  await expect(jobTitle).toHaveAccessibleDescription("Job Title is required.");
  await expect(jobDescription).toHaveAccessibleDescription("Job Description is required.");
  for (const field of [cv, jobTitle, jobDescription]) {
    await expect(field).toHaveAttribute("aria-invalid", "true");
  }

  await expect(cv).toBeFocused();
});
