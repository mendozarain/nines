import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router";
import { PixelArt } from "~/components/pixel-art";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import { cn } from "~/lib/utils";

export type CommandItem = {
  id: string;
  label: string;
  hint?: string;
  keywords?: string;
  run: () => void;
};

export function CommandPalette({
  open,
  onOpenChange,
  items,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => `${item.label} ${item.hint ?? ""} ${item.keywords ?? ""}`.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  function run(item: CommandItem) {
    onOpenChange(false);
    item.run();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="command-palette-root top-[18%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-[520px] [&>button[aria-label='Close']]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Command palette</DialogTitle>
          <DialogDescription>Jump to a page or run an action</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search pages, actions, or switch theme…"
            className="w-full bg-transparent text-[14.5px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-0"
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((index) => Math.min(index + 1, Math.max(filtered.length - 1, 0)));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((index) => Math.max(index - 1, 0));
              } else if (event.key === "Enter" && filtered[active]) {
                event.preventDefault();
                run(filtered[active]);
              }
            }}
          />
          <kbd className="rounded-[5px] bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
            esc
          </kbd>
        </div>
        <div className="max-h-80 overflow-auto p-2" role="listbox">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-8 text-center">
              <PixelArt kind="search" px={6} className="mb-3" />
              <p className="text-[15px] font-semibold text-foreground">No match for “{query}”</p>
              <p className="mt-1 max-w-xs text-[13px] text-muted-foreground">
                Try searching for a page like sales, customers, expenses, or toggle theme.
              </p>
            </div>
          ) : (
            <ul className="grid gap-0.5">
              {filtered.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={cn(
                      "flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13.5px] transition-colors",
                      index === active
                        ? "bg-[var(--inv-bg)] text-[var(--inv-text)]"
                        : "text-foreground hover:bg-surface-2",
                    )}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => run(item)}
                  >
                    <span className="font-medium">{item.label}</span>
                    {item.hint ? (
                      <span
                        className={cn(
                          "text-[12px]",
                          index === active ? "opacity-70" : "text-muted-foreground",
                        )}
                      >
                        {item.hint}
                      </span>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function useCommandPaletteShortcut(onOpen: () => void) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpen();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpen]);
}

export function useAppNavigateCommands(extra: CommandItem[] = []) {
  const navigate = useNavigate();
  return useMemo(
    () => [
      { id: "sale", label: "New sale", hint: "Sales", run: () => navigate("/sales/new") },
      { id: "expense", label: "New expense", hint: "Expenses", run: () => navigate("/expenses") },
      { id: "collection", label: "Record collection", hint: "Customers", run: () => navigate("/customers") },
      { id: "close-day", label: "Close the day", hint: "Cash", run: () => navigate("/cash") },
      { id: "customers", label: "Go to customers", run: () => navigate("/customers") },
      { id: "books", label: "Go to books", run: () => navigate("/books") },
      ...extra,
    ],
    [navigate, extra],
  );
}
