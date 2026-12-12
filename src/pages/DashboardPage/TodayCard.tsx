import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { growthApi } from "@/api/endpoints/growth";
import { Icon } from "@/components/Icon/Icon";
import { Skeleton } from "@/components/Skeleton/Skeleton";
import { useI18n } from "@/i18n/I18nProvider";
import { formatMoney, formatNumber } from "@/lib/format";

/** Today so far, compared with yesterday, with a way into the Growth page. */
export function TodayCard() {
  const { t, locale } = useI18n();
  const query = useQuery({ queryKey: ["growth", 7], queryFn: ({ signal }) => growthApi.get(7, signal) });
  const data = query.data;
  if (query.isError) return null;

  const tiles = data
    ? [
        { key: "active", label: t("growth.activeUsers"), now: data.today.active_users, before: data.yesterday.active_users },
        { key: "signed", label: t("growth.signedUp"), now: data.today.signed_up, before: data.yesterday.signed_up },
        { key: "bookings", label: t("growth.bookings"), now: data.today.bookings, before: data.yesterday.bookings },
        {
          key: "value",
          label: t("growth.bookedValue"),
          now: data.today.booked_value_cents,
          before: data.yesterday.booked_value_cents,
          money: true,
        },
      ]
    : [];

  return (
    <section
      aria-labelledby="dashboard-today"
      className="flex flex-col gap-4 rounded-2xl bg-night-deep p-5 text-white ring-1 ring-white/10 lg:flex-row lg:items-center"
    >
      <h2 id="dashboard-today" className="flex items-center gap-2 text-sm font-semibold text-white/70 lg:w-28">
        <span className="size-2 rounded-full bg-volt" aria-hidden="true" />
        {t("dashboard.today")}
      </h2>
      <dl className="grid flex-1 grid-cols-2 gap-4 sm:grid-cols-4">
        {data
          ? tiles.map((tile) => {
              const show = (value: number) =>
                tile.money ? formatMoney(value, data.currency, locale) : formatNumber(value, locale);
              return (
                <div key={tile.key} className="min-w-0">
                  <dt className="truncate text-xs text-white/60">{tile.label}</dt>
                  <dd className="font-display text-2xl font-extrabold tabular-nums">{show(tile.now)}</dd>
                  <dd className="text-xs text-white/50">{t("growth.yesterday", { value: show(tile.before) })}</dd>
                </div>
              );
            })
          : Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3 w-20 bg-white/10" />
                <Skeleton className="h-7 w-14 bg-white/10" />
              </div>
            ))}
      </dl>
      <Link
        to="/growth"
        className="inline-flex items-center gap-1.5 self-start rounded-full bg-volt px-4 py-2 text-sm font-semibold text-night-deep hover:bg-volt-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt lg:self-center"
      >
        {t("growth.openGrowth")}
        <Icon name="arrowRight" size={16} />
      </Link>
    </section>
  );
}
