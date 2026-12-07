import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { THEME_EVENT, applyTheme, getQueryTheme, getStoredTheme, resolveDark } from "~/lib/theme";
import { cn } from "~/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const preference = getStoredTheme();
    applyTheme(preference, !getQueryTheme());
    setDark(resolveDark(preference));

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onMediaChange = () => {
      if (getStoredTheme() === "system") {
        applyTheme("system", false);
        setDark(resolveDark("system"));
      }
    };
    const onThemeEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ dark: boolean }>).detail;
      if (detail && typeof detail.dark === "boolean") {
        setDark(detail.dark);
      } else {
        setDark(resolveDark());
      }
    };
    media.addEventListener("change", onMediaChange);
    window.addEventListener(THEME_EVENT, onThemeEvent);
    return () => {
      media.removeEventListener("change", onMediaChange);
      window.removeEventListener(THEME_EVENT, onThemeEvent);
    };
  }, []);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-[2px] rounded-full border border-border bg-surface-2 p-[3px]",
        className,
      )}
    >
      <button
        type="button"
        className={cn(
          "inline-flex h-[26px] w-[28px] items-center justify-center rounded-full transition-colors",
          !dark
            ? "bg-[var(--inv-bg)] text-[var(--inv-text)]"
            : "text-muted-foreground hover:text-foreground",
        )}
        aria-label="Light mode"
        aria-pressed={!dark}
        onClick={() => {
          applyTheme("light");
          setDark(false);
        }}
      >
        <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
      </button>
      <button
        type="button"
        className={cn(
          "inline-flex h-[26px] w-[28px] items-center justify-center rounded-full transition-colors",
          dark
            ? "bg-[var(--inv-bg)] text-[var(--inv-text)]"
            : "text-muted-foreground hover:text-foreground",
        )}
        aria-label="Dark mode"
        aria-pressed={dark}
        onClick={() => {
          applyTheme("dark");
          setDark(true);
        }}
      >
        <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
      </button>
    </div>
  );
}
