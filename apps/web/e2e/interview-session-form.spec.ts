import { expect, test } from "@playwright/test";

test("an empty submit shows the CV error and focuses the CV", async ({ page }) => {
  await page.goto("/interviews/new");

  await page.getByRole("button", { name: "Start Interview Session" }).click();

  const cv = page.getByLabel("CV");

  await expect(cv).toHaveAccessibleDescription("CV is required.");
  await expect(cv).toHaveAttribute("aria-invalid", "true");
  await expect(cv).toBeFocused();
});

test("a failed request shows an error, keeps the CV and can be sent again", async ({ page }) => {
  await page.goto("/interviews/new");
  const cv = page.getByLabel("CV");
  const text = "Frontend developer with five years of React and TypeScript. ".repeat(4).trim();
  const submit = page.getByRole("button", { name: "Start Interview Session" });

  // The Server Action posts to the page's own URL.
  await page.route("**/interviews/new", (route) => route.abort(), { times: 1 });
  await cv.fill(text);
  await submit.click();

  await expect(page.getByText("Something went wrong. Please try again.")).toBeVisible();
  await expect(cv).toHaveValue(text);

  await submit.click();
  await expect(page.getByRole("button", { name: "Start Mock Interview" })).toBeVisible();
});
