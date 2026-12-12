import type { DayNumbers } from "@/api/types";
import { Icon } from "@/components/Icon/Icon";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/en";
import { cn } from "@/lib/cn";
import { formatMoney, formatNumber } from "@/lib/format";

const TILES: { key: keyof DayNumbers; label: MessageKey; money?: boolean }[] = [
  { key: "active_users", label: "growth.activeUsers" },
  { key: "signed_up", label: "growth.signedUp" },
  { key: "returning_users", label: "growth.returning" },
  { key: "bookings", label: "growth.bookings" },
  { key: "first_bookings", label: "growth.firstBookings" },
  { key: "booked_value_cents", label: "growth.bookedValue", money: true },
];

/** Today's numbers next to yesterday's: the first thing to check each morning. */
export function TodayStrip({ today, yesterday, currency }: { today: DayNumbers; yesterday: DayNumbers; currency: string }) {
  const { t, locale } = useI18n();
  return (
    <section aria-labelledby="growth-today" className="rounded-2xl bg-night-deep p-5 text-white shadow-sm ring-1 ring-white/10">
      <h2 id="growth-today" className="mb-4 flex items-center gap-2 text-sm font-semibold text-white/70">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-volt opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex size-2 rounded-full bg-volt" />
        </span>
        {t("growth.today")}
      </h2>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 xl:grid-cols-6">
        {TILES.map((tile) => {
          const now = today[tile.key];
          const before = yesterday[tile.key];
          const show = (value: number) => (tile.money ? formatMoney(value, currency, locale) : formatNumber(value, locale));
          const up = now > before;
          const down = now < before;
          return (
            <div key={tile.key} className="min-w-0">
              <dt className="truncate text-xs font-medium text-white/60">{t(tile.label)}</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl">{show(now)}</dd>
              <dd className="mt-0.5 flex items-center gap-1 text-xs text-white/50">
                {(up || down) && (
                  <Icon name={up ? "arrowUp" : "arrowDown"} size={12} className={cn(up ? "text-volt" : "text-white/60")} />
                )}
                {t("growth.yesterday", { value: show(before) })}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
