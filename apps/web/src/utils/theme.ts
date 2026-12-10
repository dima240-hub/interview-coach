import { type Theme, themes } from "@/constants/theme";

export function parseTheme(value: string | null): Theme {
  return themes.find((theme) => theme === value) ?? "system";
}
