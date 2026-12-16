import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { THEME_STORAGE_KEY, themes } from "@/constants/theme";

const pages = ["/", "/interviews/new"];
// "system" sets no data-theme and follows the OS, so it is not a theme of its own.
const forcedThemes = themes.filter((theme) => theme !== "system");
const blockingImpacts = ["serious", "critical"];

for (const path of pages) {
  for (const theme of forcedThemes) {
    test(`${path} has no serious or critical axe violations in the ${theme} theme`, async ({
      page,
    }) => {
      await page.addInitScript(
        ([key, value]) => localStorage.setItem(key, value),
        [THEME_STORAGE_KEY, theme],
      );
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);

      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter((violation) =>
        blockingImpacts.includes(violation.impact ?? ""),
      );

      expect(blocking).toEqual([]);
    });
  }
}
