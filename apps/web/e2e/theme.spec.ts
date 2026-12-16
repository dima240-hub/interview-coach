import { expect, test } from "@playwright/test";

for (const { label, value } of [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
]) {
  test(`choosing ${label} applies it and survives a reload`, async ({ page }) => {
    await page.goto("/");
    const themeSelect = page.getByLabel("Theme");

    await themeSelect.selectOption({ label });
    await expect(page.locator("html")).toHaveAttribute("data-theme", value);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", value);
    await expect(themeSelect).toHaveValue(value);
  });
}
