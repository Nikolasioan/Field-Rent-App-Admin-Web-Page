import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";

import { Icon } from "@/components/Icon/Icon";
import { Logo } from "@/components/Logo/Logo";
import { useSessionTimeout } from "@/auth/useSessionTimeout";
import { useI18n } from "@/i18n/I18nProvider";
import { CommandPalette } from "@/layout/CommandPalette/CommandPalette";
import { cn } from "@/lib/cn";

import { Sidebar } from "./Sidebar";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

/** Signed-in frame: sidebar (a drawer on phones), a top bar with search, and the page. */
export function AppLayout() {
  const { t } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const main = useRef<HTMLElement>(null);
  useSessionTimeout();

  // A new page starts at the top, and screen readers land on its content.
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "/" && !(event.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const searchButton = (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      className="flex h-10 w-full max-w-md items-center gap-3 rounded-xl bg-surface px-3.5 text-sm text-fg-subtle ring-1 ring-line transition hover:ring-fg-subtle"
    >
      <Icon name="search" size={18} />
      <span className="flex-1 truncate text-left">{t("search.placeholder")}</span>
      <kbd className="hidden rounded-md bg-surface-muted px-1.5 py-0.5 font-sans text-xs text-fg-muted sm:block">
        {isMac ? "⌘K" : "Ctrl K"}
      </kbd>
    </button>
  );

  return (
    <div className="min-h-full">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-volt px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t("nav.skip")}
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        <Sidebar />
      </aside>

      {/* Phones and tablets */}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 bg-night-deep px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="-ml-1 rounded-lg p-2 text-white hover:bg-white/10"
          aria-label={t("nav.menu")}
          aria-expanded={drawerOpen}
        >
          <Icon name="menu" />
        </button>
        <Logo compact />
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="ml-auto rounded-lg p-2 text-white hover:bg-white/10"
          aria-label={t("search.placeholder")}
        >
          <Icon name="search" />
        </button>
      </header>

      <div className={cn("fixed inset-0 z-40 lg:hidden", drawerOpen ? "visible" : "invisible")} aria-hidden={!drawerOpen}>
        <div
          className={cn("absolute inset-0 bg-night-deep/60 transition-opacity", drawerOpen ? "opacity-100" : "opacity-0")}
          onClick={() => setDrawerOpen(false)}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl transition-transform",
            drawerOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <Sidebar onNavigate={() => setDrawerOpen(false)} />
        </div>
      </div>

      <div className="lg:pl-60">
        <div className="sticky top-0 z-20 hidden h-16 items-center border-b border-line bg-canvas/85 px-10 backdrop-blur lg:flex">
          {searchButton}
        </div>
        <main id="main" ref={main} tabIndex={-1} className="outline-none">
          <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
