export const themes = ["system", "light", "dark"] as const;

export type Theme = (typeof themes)[number];

export const THEME_STORAGE_KEY = "theme";

// Runs in <head> before the first paint, so a stored theme never flashes.
// try/catch: localStorage throws when storage is blocked.
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(${JSON.stringify(themes.filter((theme) => theme !== "system"))}.indexOf(t)>-1)document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
