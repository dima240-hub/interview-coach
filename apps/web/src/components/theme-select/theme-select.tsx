"use client";

import { themes } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { parseTheme } from "@/utils/theme";
import { themeLabels } from "./theme-select.model";

export function ThemeSelect() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="theme" className="text-muted">
        Theme
      </label>
      <select
        id="theme"
        value={theme}
        onChange={(event) => setTheme(parseTheme(event.target.value))}
        className="field py-1"
      >
        {themes.map((option) => (
          <option key={option} value={option}>
            {themeLabels[option]}
          </option>
        ))}
      </select>
    </div>
  );
}
