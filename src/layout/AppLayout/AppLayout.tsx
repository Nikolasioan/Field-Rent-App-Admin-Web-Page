import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";

import { Icon } from "@/components/Icon/Icon";
import { Logo } from "@/components/Logo/Logo";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

import { Sidebar } from "./Sidebar";

/** Signed-in frame: a fixed sidebar on wide screens, a drawer on phones. */
export function AppLayout() {
  const { t } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const main = useRef<HTMLElement>(null);

  // A new page starts at the top, and screen readers land on its content.
  // (The drawer closes itself when a link in it is followed.)
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className="min-h-full">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-volt px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t("nav.skip")}
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <Sidebar />
      </aside>

      <header className="chalk-lines sticky top-0 z-20 flex h-14 items-center justify-between px-4 lg:hidden">
        <Logo className="relative z-10" />
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="relative z-10 rounded-lg p-2 text-white hover:bg-white/10"
          aria-label={t("nav.menu")}
          aria-expanded={drawerOpen}
        >
          <Icon name="menu" />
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

      <main id="main" ref={main} tabIndex={-1} className="outline-none lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
