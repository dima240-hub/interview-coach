import { expect, test } from "@playwright/test";

test("the home page links to the new Interview Session page", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Start a new Interview Session" }).click();

  await expect(page).toHaveURL("/interviews/new");
  await expect(
    page.getByRole("heading", { level: 1, name: "New Interview Session" }),
  ).toBeVisible();
});
