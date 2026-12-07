export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "nines-theme";
export const THEME_EVENT = "nines-theme-change";

export function getQueryTheme(): "light" | "dark" | null {
  if (typeof window === "undefined") return null;
  const value = new URLSearchParams(window.location.search).get("theme");
  if (value === "light" || value === "dark") return value;
  return null;
}

export function getStoredTheme(): ThemePreference {
  if (typeof window === "undefined") return "system";
  const query = getQueryTheme();
  if (query) return query;
  const value = localStorage.getItem(STORAGE_KEY);
  if (value === "light" || value === "dark" || value === "system") return value;
  return "system";
}

export function resolveDark(preference: ThemePreference = getStoredTheme()): boolean {
  if (preference === "dark") return true;
  if (preference === "light") return false;
  if (typeof window === "undefined") return true;
  return !window.matchMedia("(prefers-color-scheme: light)").matches;
}

export function applyTheme(preference: ThemePreference, persist = true) {
  if (typeof document === "undefined") return;
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // ignore storage quota errors
    }
  }
  const dark = resolveDark(preference);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.documentElement.classList.toggle("dark", dark);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { dark, preference } }));
}

export function toggleTheme() {
  const next: ThemePreference = resolveDark() ? "light" : "dark";
  applyTheme(next);
  return next;
}
