/**
 * Pixel Design System shell — Focus top-tabs layout. See apps/web/DESIGN.md
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, LogOut, Menu, Search, Settings, Store, Fuel, X } from "lucide-react";
import { Link, NavLink, Outlet, redirect, useLocation, useNavigate, useRevalidator } from "react-router";
import { CommandPalette, type CommandItem } from "~/components/command-palette";
import { BrandMark } from "~/components/pixel-art";
import { PixelSkeleton } from "~/components/pixel-viz";
import { ThemeToggle } from "~/components/theme-toggle";
import { Avatar } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import { api } from "~/lib/api";
import { authClient } from "~/lib/auth-client";
import { DEMO_MODE, demoSignOut, getDemoProfile, setDemoProfile } from "~/lib/demo-api";
import { toggleTheme } from "~/lib/theme";
import type { Me } from "~/lib/types";
import { cn } from "~/lib/utils";

export type AppShellContext = Me & {
  openPalette: () => void;
};

export async function clientLoader({ request }: { request: Request }) {
  let me: Me;
  try {
    me = await api<Me>("/api/me");
  } catch {
    me = { user: null, station: null, today: "", month: "" };
  }
  const path = new URL(request.url).pathname;
  if (!me.user) return redirect("/login");
  if (!me.station && path !== "/setup") return redirect("/setup");
  if (me.station && path === "/setup") return redirect("/");
  return me;
}

export function shouldRevalidate() {
  return true;
}

function fuelEnabled(me: Me) {
  if (!me.station) return false;
  if (typeof me.station.fuelModuleEnabled === "boolean") return me.station.fuelModuleEnabled;
  return me.station.industry === "FUEL_STATION" || me.station.industry == null;
}

type TopTab = {
  id: string;
  label: string;
  to: string;
  match: (pathname: string) => boolean;
  subLinks?: { to: string; label: string; end?: boolean }[];
};

function buildTabs(fuel: boolean): TopTab[] {
  return [
    {
      id: "today",
      label: "Today",
      to: "/",
      match: (p) => p === "/",
    },
    {
      id: "sales",
      label: "Sales",
      to: "/sales",
      match: (p) => p.startsWith("/sales") || p.startsWith("/items") || p.startsWith("/cash"),
      subLinks: [
        { to: "/sales", label: "Invoices", end: true },
        { to: "/sales/new", label: "New sale" },
        { to: "/items", label: "Items" },
        { to: "/cash", label: "Cash" },
      ],
    },
    {
      id: "expenses",
      label: "Expenses",
      to: "/expenses",
      match: (p) => p.startsWith("/expenses") || p.startsWith("/payables"),
      subLinks: [
        { to: "/expenses", label: "Expenses", end: true },
        { to: "/payables", label: "Suppliers" },
      ],
    },
    {
      id: "customers",
      label: "Customers",
      to: "/customers",
      match: (p) => p.startsWith("/customers") || p.startsWith("/receivables"),
    },
    {
      id: "taxes",
      label: "Taxes",
      to: "/reports",
      match: (p) => p.startsWith("/reports") || p.startsWith("/books/tax-calendar"),
      subLinks: [
        { to: "/reports", label: "Reports & VAT", end: true },
        { to: "/books/tax-calendar", label: "BIR calendar" },
      ],
    },
    ...(fuel
      ? [
          {
            id: "fuel",
            label: "Fuel",
            to: "/fuel/tanks",
            match: (p: string) => p.startsWith("/fuel") || p.startsWith("/shifts"),
            subLinks: [
              { to: "/fuel/tanks", label: "Tanks" },
              { to: "/shifts", label: "Shifts" },
              { to: "/fuel/deliveries", label: "Deliveries" },
              { to: "/fuel/dips", label: "Dips" },
            ],
          },
        ]
      : []),
    {
      id: "books",
      label: "Books",
      to: "/books",
      match: (p) => (p.startsWith("/books") && !p.startsWith("/books/tax-calendar")) || p.startsWith("/station"),
      subLinks: [
        { to: "/books", label: "Accounts", end: true },
        { to: "/books/journal", label: "Journal" },
        { to: "/books/trial-balance", label: "Trial balance" },
        { to: "/books/statements", label: "Statements" },
        { to: "/books/assets", label: "Assets" },
        { to: "/books/payroll", label: "Payroll" },
        { to: "/station", label: "Business" },
      ],
    },
  ];
}

function breadcrumbLabel(pathname: string, tabs: TopTab[]): string {
  if (pathname === "/") return "Today";
  if (pathname.startsWith("/station")) return "Business settings";
  if (pathname.startsWith("/sales/new")) return "New sale";
  if (pathname.startsWith("/sales")) return "Sales";
  if (pathname.startsWith("/items")) return "Items";
  if (pathname.startsWith("/cash")) return "Cash";
  if (pathname.startsWith("/expenses")) return "Expenses";
  if (pathname.startsWith("/payables")) return "Suppliers";
  if (pathname.startsWith("/customers") || pathname.startsWith("/receivables")) return "Customers";
  if (pathname.startsWith("/reports")) return "Taxes & reports";
  if (pathname.startsWith("/shifts")) return "Shifts";
  if (pathname.startsWith("/fuel/deliveries")) return "Fuel deliveries";
  if (pathname.startsWith("/fuel/dips")) return "Tank dips";
  if (pathname.startsWith("/fuel")) return "Fuel tanks";
  if (pathname.startsWith("/books/tax-calendar")) return "BIR tax calendar";
  if (pathname.startsWith("/books/journal")) return "Journal";
  if (pathname.startsWith("/books/trial-balance")) return "Trial balance";
  if (pathname.startsWith("/books/statements")) return "Statements";
  if (pathname.startsWith("/books/assets")) return "Fixed assets";
  if (pathname.startsWith("/books/payroll")) return "Payroll";
  if (pathname.startsWith("/books")) return "Books";
  const matched = tabs.find((t) => t.match(pathname));
  return matched?.label ?? "Nines";
}

export default function AppLayout({ loaderData }: { loaderData: Me }) {
  const navigate = useNavigate();
  const location = useLocation();
  const revalidator = useRevalidator();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  const fuel = fuelEnabled(loaderData);
  const tabs = useMemo(() => buildTabs(fuel), [fuel]);
  const activeTab = useMemo(() => tabs.find((t) => t.match(location.pathname)), [tabs, location.pathname]);

  useEffect(() => {
    setIsDesktop(Boolean(window.ninesDesktop));
  }, []);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    }
    if (accountOpen) {
      document.addEventListener("mousedown", onDocClick);
      return () => document.removeEventListener("mousedown", onDocClick);
    }
  }, [accountOpen]);

  const openPalette = useCallback(() => setPaletteOpen(true), []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const signOut = useCallback(async () => {
    setAccountOpen(false);
    if (DEMO_MODE) {
      demoSignOut();
      navigate("/login");
      return;
    }
    await authClient.signOut();
    navigate("/login");
  }, [navigate]);

  const switchDemoBusiness = useCallback(
    (profile: "fuel" | "shop") => {
      setDemoProfile(profile);
      setAccountOpen(false);
      navigate("/");
      revalidator.revalidate();
    },
    [navigate, revalidator],
  );

  const commands: CommandItem[] = useMemo(
    () => [
      { id: "today", label: "Go to Today", hint: "Dashboard", keywords: "home dashboard", run: () => navigate("/") },
      { id: "sale", label: "New sale", hint: "Sales", keywords: "invoice", run: () => navigate("/sales/new") },
      ...(fuel
        ? [
            { id: "shift", label: "Record a shift", hint: "Fuel", keywords: "pump meter", run: () => navigate("/shifts/new") },
            { id: "tanks", label: "Fuel tanks", hint: "Fuel", run: () => navigate("/fuel/tanks") },
            { id: "deliveries", label: "Fuel deliveries", hint: "Fuel", run: () => navigate("/fuel/deliveries") },
          ]
        : []),
      { id: "expense", label: "New expense", hint: "Expenses", run: () => navigate("/expenses") },
      { id: "collection", label: "Record collection", hint: "Customers", run: () => navigate("/customers") },
      { id: "close-day", label: "Close the day", hint: "Cash", run: () => navigate("/cash") },
      { id: "reports", label: "Taxes & BIR reports", hint: "Taxes", keywords: "vat daily monthly", run: () => navigate("/reports") },
      { id: "books", label: "Chart of accounts", hint: "Books", run: () => navigate("/books") },
      { id: "station", label: "Business settings", hint: "Settings", run: () => navigate("/station") },
      { id: "theme", label: "Toggle light / dark mode", hint: "Theme", keywords: "dark light appearance", run: () => toggleTheme() },
      { id: "signout", label: "Sign out", run: () => void signOut() },
    ],
    [fuel, navigate, signOut],
  );

  if (!loaderData.user) {
    return (
      <div className="mx-auto max-w-[1320px] px-7 py-10">
        <PixelSkeleton rows={3} />
      </div>
    );
  }

  if (!loaderData.station) {
    return <Outlet context={{ ...loaderData, openPalette } satisfies AppShellContext} />;
  }

  const userName = loaderData.user.name;
  const currentCrumb = breadcrumbLabel(location.pathname, tabs);
  const outletContext: AppShellContext = { ...loaderData, openPalette };
  const currentDemoProfile = DEMO_MODE ? getDemoProfile() : null;

  return (
    <div className={cn("min-h-screen bg-background text-foreground", isDesktop && "nines-drag-region")}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="app-chrome sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur print-hide">
        <div className={cn("mx-auto flex h-[60px] max-w-[1320px] items-center gap-4 px-5 lg:gap-5 lg:px-7", isDesktop && "nines-no-drag")}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 lg:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-4 w-4" />
          </Button>

          <Link to="/" className="shrink-0" aria-label="Nines home">
            <BrandMark />
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
            {tabs.map((tab) => {
              const active = tab.match(location.pathname);
              return (
                <Link
                  key={tab.id}
                  to={tab.to}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-[10px] px-3 py-[7px] text-[13.5px] font-medium transition-colors",
                    active
                      ? "bg-[var(--inv-bg)] text-[var(--inv-text)]"
                      : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex-1" />

          <button
            type="button"
            onClick={openPalette}
            className="hidden h-9 w-[220px] items-center gap-2.5 rounded-[10px] border border-border bg-surface-2 pl-3 pr-2 text-left text-[13.5px] text-muted-foreground transition-colors hover:border-[var(--line-2)] hover:text-foreground md:flex xl:w-[260px]"
          >
            <Search className="h-4 w-4 shrink-0" strokeWidth={1.6} />
            <span className="flex-1 truncate">Search</span>
            <kbd className="rounded-[5px] bg-surface-3 px-1.5 py-[1px] font-mono text-[11px] font-medium text-muted-foreground">
              ⌘K
            </kbd>
          </button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-9 w-9 md:hidden"
            aria-label="Search"
            onClick={openPalette}
          >
            <Search className="h-4 w-4" />
          </Button>

          <ThemeToggle />

          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              aria-label="Account menu"
              aria-expanded={accountOpen}
              className="rounded-full transition-opacity hover:opacity-90"
            >
              <Avatar name={userName} size="sm" />
            </button>

            {accountOpen ? (
              <div className="nines-panel absolute right-0 mt-2 w-[264px] p-2 shadow-2xl">
                <div className="border-b border-border px-2.5 py-2">
                  <p className="truncate text-[13.5px] font-semibold text-foreground">{userName}</p>
                  <p className="truncate text-[12px] text-muted-foreground">{loaderData.user.email}</p>
                  <p className="mt-1 truncate text-[12px] font-medium text-[var(--text-2)]">{loaderData.station.name}</p>
                </div>

                {DEMO_MODE ? (
                  <div className="border-b border-border py-1.5">
                    <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Preview business
                    </p>
                    <button
                      type="button"
                      onClick={() => switchDemoBusiness("fuel")}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[13px] transition-colors",
                        currentDemoProfile === "fuel"
                          ? "bg-surface-2 font-medium text-foreground"
                          : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                      )}
                    >
                      <Fuel className="h-3.5 w-3.5 text-[var(--blue)]" />
                      <span className="flex-1 truncate">Bautista Fuel Point</span>
                      {currentDemoProfile === "fuel" ? <span className="h-1.5 w-1.5 rounded-full bg-[var(--pos)]" /> : null}
                    </button>
                    <button
                      type="button"
                      onClick={() => switchDemoBusiness("shop")}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[13px] transition-colors",
                        currentDemoProfile === "shop"
                          ? "bg-surface-2 font-medium text-foreground"
                          : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                      )}
                    >
                      <Store className="h-3.5 w-3.5 text-[var(--cyan)]" />
                      <span className="flex-1 truncate">Cruz Neighborhood Store</span>
                      {currentDemoProfile === "shop" ? <span className="h-1.5 w-1.5 rounded-full bg-[var(--pos)]" /> : null}
                    </button>
                  </div>
                ) : null}

                <div className="grid gap-0.5 pt-1.5">
                  <Link
                    to="/station"
                    onClick={() => setAccountOpen(false)}
                    className="flex items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] text-[var(--text-2)] transition-colors hover:bg-surface-2 hover:text-foreground"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Business settings
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[13px] text-[var(--neg)] transition-colors hover:bg-[var(--neg-bg)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {activeTab?.subLinks && activeTab.subLinks.length > 0 ? (
          <div className="border-t border-border/70 bg-background/80">
            <div className="mx-auto flex max-w-[1320px] items-center gap-1 overflow-x-auto px-5 py-2 lg:px-7">
              {activeTab.subLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "whitespace-nowrap rounded-[8px] px-2.5 py-1 text-[12.5px] font-medium transition-colors",
                      isActive
                        ? "bg-surface-3 text-foreground"
                        : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        ) : null}
      </header>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 print-hide lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-[280px] flex-col border-r border-border bg-card p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <BrandMark />
              <Button type="button" variant="ghost" size="icon" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="grid gap-1 overflow-y-auto" aria-label="Mobile navigation">
              {tabs.map((tab) => {
                const active = tab.match(location.pathname);
                return (
                  <div key={tab.id} className="grid gap-0.5">
                    <Link
                      to={tab.to}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "rounded-[10px] px-3 py-2 text-[14px] font-medium transition-colors",
                        active
                          ? "bg-[var(--inv-bg)] text-[var(--inv-text)]"
                          : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                      )}
                    >
                      {tab.label}
                    </Link>
                    {tab.subLinks ? (
                      <div className="mb-1 ml-3 grid gap-0.5 border-l border-border pl-2.5">
                        {tab.subLinks.map((sub) => (
                          <NavLink
                            key={sub.to}
                            to={sub.to}
                            end={sub.end}
                            onClick={() => setMenuOpen(false)}
                            className={({ isActive }) =>
                              cn(
                                "rounded-[8px] px-2.5 py-1.5 text-[13px] transition-colors",
                                isActive
                                  ? "bg-surface-2 font-medium text-foreground"
                                  : "text-muted-foreground hover:text-foreground",
                              )
                            }
                          >
                            {sub.label}
                          </NavLink>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>
          </div>
        </div>
      ) : null}

      <main id="main" className="mx-auto w-full max-w-[1320px] px-5 pb-12 pt-5 lg:px-7">
        <div className="mb-4 flex items-center gap-1.5 text-[12.5px] text-muted-foreground print-hide">
          <span>{loaderData.station.name}</span>
          <ChevronRight className="h-3 w-3 opacity-60" />
          <b className="font-medium text-foreground">{currentCrumb}</b>
          {DEMO_MODE ? (
            <span className="ml-auto rounded-[6px] bg-[var(--info-bg)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--blue)]">
              Interactive preview
            </span>
          ) : null}
        </div>
        <Outlet context={outletContext} />
      </main>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} items={commands} />
    </div>
  );
}

export function ErrorBoundary() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-foreground">This page didn’t load</h1>
      <p className="mt-2 text-[14px] text-muted-foreground">
        Refresh and try again. If it keeps happening, check that the API is running.
      </p>
      <Button asChild className="mt-5">
        <Link to="/">Back to Today</Link>
      </Button>
    </main>
  );
}
