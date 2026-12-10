import { useLayoutEffect, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type Theme } from "@/constants/theme";
import { parseTheme } from "@/utils/theme";

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function readStoredTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "system";
  }
}

// The server can't read localStorage, so it renders "system"; React then
// switches to the stored value after hydration, without a mismatch.
const getServerTheme = (): Theme => "system";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage is blocked: the theme still applies until the page reloads.
  }
  applyTheme(theme);
  for (const onChange of listeners) {
    onChange();
  }
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readStoredTheme, getServerTheme);

  // React's dev-only remount clears the attribute the script set; restore it
  // from storage, not from `theme`, which is still "system" while hydrating.
  useLayoutEffect(() => applyTheme(readStoredTheme()), []);

  return { theme, setTheme };
}
