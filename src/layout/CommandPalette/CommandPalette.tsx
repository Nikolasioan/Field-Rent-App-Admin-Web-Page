import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";

import { bookingsApi } from "@/api/endpoints/bookings";
import { usersApi } from "@/api/endpoints/users";
import { venuesApi } from "@/api/endpoints/venues";
import { useSession } from "@/auth/SessionProvider";
import { Icon, type IconName } from "@/components/Icon/Icon";
import { Spinner } from "@/components/Spinner/Spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { NAVIGATION } from "@/layout/AppLayout/navigation";
import { cn } from "@/lib/cn";

interface Result {
  key: string;
  group: string;
  icon: IconName;
  title: string;
  subtitle?: string;
  to: string;
}

function useDebounced(value: string, ms: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

/** Find any user, venue or booking (or jump to a page) from anywhere: Ctrl/⌘ K. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === dialog.current && onClose()}
      className="mx-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-surface p-0 text-fg shadow-2xl ring-1 ring-line backdrop:bg-night-deep/50 backdrop:backdrop-blur-sm"
    >
      {open && <Search onClose={onClose} />}
    </dialog>
  );
}

function Search({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { can } = useSession();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const q = useDebounced(text.trim(), 200);
  const searching = q.length >= 2;

  const query = useQuery({
    queryKey: ["global-search", q],
    enabled: searching,
    staleTime: 10_000,
    queryFn: async ({ signal }) => {
      const [users, venues, bookings] = await Promise.all([
        usersApi.list({ q, page_size: 5 }, signal),
        venuesApi.list({ q, page_size: 5 }, signal),
        bookingsApi.list({ q, page_size: 5 }, signal),
      ]);
      return { users: users.items, venues: venues.items, bookings: bookings.items };
    },
  });

  const results = useMemo<Result[]>(() => {
    const lower = text.trim().toLowerCase();
    const pages: Result[] = NAVIGATION.flatMap((group) => group.items)
      .filter((item) => can(item.permission) && (!lower || t(item.label).toLowerCase().includes(lower)))
      .map((item) => ({ key: `page-${item.to}`, group: t("search.pages"), icon: item.icon, title: t(item.label), to: item.to }));
    if (!searching || !query.data) return lower ? pages : pages.slice(0, 6);
    return [
      ...query.data.users.map((user) => ({
        key: `user-${user.id}`,
        group: t("nav.users"),
        icon: "user" as const,
        title: user.full_name,
        subtitle: user.email,
        to: `/users/${user.id}`,
      })),
      ...query.data.venues.map((venue) => ({
        key: `venue-${venue.id}`,
        group: t("nav.venues"),
        icon: "venue" as const,
        title: venue.name,
        subtitle: `${venue.city} · ${venue.owner_name}`,
        to: `/venues/${venue.id}`,
      })),
      ...query.data.bookings.map((booking) => ({
        key: `booking-${booking.id}`,
        group: t("nav.bookings"),
        icon: "calendar" as const,
        title: booking.reference,
        subtitle: `${booking.customer_name} · ${booking.company_name}`,
        to: `/bookings/${booking.id}`,
      })),
      ...pages,
    ];
  }, [text, searching, query.data, can, t]);

  const selected = Math.min(active, Math.max(0, results.length - 1));

  const go = (result: Result | undefined) => {
    if (!result) return;
    onClose();
    navigate(result.to);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((selected + step + results.length) % Math.max(1, results.length));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[selected]);
    }
  };

  return (
    <div onKeyDown={onKeyDown}>
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Icon name="search" className="shrink-0 text-fg-subtle" />
        <input
          autoFocus
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setActive(0);
          }}
          placeholder={t("search.placeholder")}
          aria-label={t("search.placeholder")}
          role="combobox"
          aria-expanded="true"
          aria-controls="global-search-results"
          aria-activedescendant={results[selected] ? `search-${results[selected].key}` : undefined}
          maxLength={100}
          className="h-14 w-full bg-transparent text-base outline-none placeholder:text-fg-subtle"
          style={{ outline: "none" }}
        />
        {searching && query.isFetching && <Spinner className="size-4" />}
        <kbd className="hidden rounded-md bg-surface-muted px-1.5 py-0.5 text-xs text-fg-muted sm:block">Esc</kbd>
      </div>
      <ul id="global-search-results" role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
        {results.length === 0 && (
          <li className="px-3 py-8 text-center text-sm text-fg-muted">
            {searching && query.isFetching ? t("common.loading") : t("search.nothing", { q: text.trim() })}
          </li>
        )}
        {results.map((result, index) => {
          const header = index === 0 || results[index - 1]?.group !== result.group ? result.group : null;
          return (
            <li key={result.key} role="presentation">
              {header && <p className="px-3 pb-1 pt-3 text-xs font-semibold text-fg-subtle first:pt-1">{header}</p>}
              <div
                id={`search-${result.key}`}
                role="option"
                aria-selected={index === selected}
                onMouseMove={() => setActive(index)}
                onClick={() => go(result)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5",
                  index === selected && "bg-info-soft",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-muted text-fg-muted">
                  <Icon name={result.icon} size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{result.title}</span>
                  {result.subtitle && <span className="block truncate text-xs text-fg-muted">{result.subtitle}</span>}
                </span>
                {index === selected && <Icon name="arrowRight" size={16} className="text-accent" />}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="border-t border-line px-4 py-2.5 text-xs text-fg-subtle">{t("search.hint")}</p>
    </div>
  );
}
