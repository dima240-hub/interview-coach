import { describe, expect, it } from "vitest";
import { parseTheme } from "./theme";

describe("parseTheme", () => {
  it.each(["system", "light", "dark"] as const)("keeps %s", (theme) => {
    expect(parseTheme(theme)).toBe(theme);
  });

  it.each([null, "", "blue", "Dark"])("falls back to system for %o", (value) => {
    expect(parseTheme(value)).toBe("system");
  });
});
