import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { growthApi } from "@/api/endpoints/growth";
import type { Growth } from "@/api/types";
import { BarChart } from "@/components/BarChart/BarChart";
import { BarList } from "@/components/BarList/BarList";
import { Card } from "@/components/Card/Card";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Heatmap } from "@/components/Heatmap/Heatmap";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { SegmentedControl } from "@/components/SegmentedControl/SegmentedControl";
import { SkeletonCards } from "@/components/Skeleton/Skeleton";
import { useI18n } from "@/i18n/I18nProvider";
import { formatMoney, formatNumber, formatShortDay } from "@/lib/format";

import { RetentionTable } from "./RetentionTable";
import { TodayStrip } from "./TodayStrip";

const PERIODS = ["7", "30", "90"] as const;
type Period = (typeof PERIODS)[number];

const METHOD_COLORS: Record<string, string> = {
  email: "var(--color-pitch)",
  google: "#4285F4",
  facebook: "#1877F2",
};

export function GrowthPage() {
  const { t } = useI18n();
  const [period, setPeriod] = useState<Period>("30");
  const days = Number(period);
  const query = useQuery({
    queryKey: ["growth", days],
    queryFn: ({ signal }) => growthApi.get(days, signal),
    placeholderData: (previous) => previous,
  });

  return (
    <>
      <PageHeader
        title={t("growth.title")}
        subtitle={t("growth.subtitle")}
        actions={
          <SegmentedControl
            label={t("growth.title")}
            value={period}
            onChange={setPeriod}
            options={PERIODS.map((value) => ({ value, label: t("dashboard.days", { days: value }) }))}
          />
        }
      />
      {query.isLoading ? (
        <div className="flex flex-col gap-6">
          <SkeletonCards cards={4} />
          <SkeletonCards cards={4} />
        </div>
      ) : (
        <QueryState isLoading={false} error={query.data ? null : query.error} onRetry={() => void query.refetch()}>
          {query.data && <GrowthContent data={query.data} />}
        </QueryState>
      )}
    </>
  );
}

/** A big number with a label and a line of context: the building block of this page. */
function Figure({ label, value, hint }: { label: ReactNode; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm font-medium text-fg-muted">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-extrabold tracking-tight tabular-nums">{value}</dd>
      {hint && <dd className="mt-1 text-xs text-fg-subtle">{hint}</dd>}
    </div>
  );
}

function Meter({ percent, color = "var(--color-pitch)" }: { percent: number; color?: string }) {
  return (
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, percent)}%`, background: color }} />
    </div>
  );
}

function GrowthContent({ data }: { data: Growth }) {
  const { t, locale, label } = useI18n();
  const number = (value: number) => formatNumber(value, locale);
  const money = (cents: number) => formatMoney(cents, data.currency, locale);
  const { active, activation, bookers, health } = data;
  const totalSignUps = data.sign_up_methods.reduce((sum, item) => sum + item.users, 0);
  const cancelled = health.cancelled_by_player + health.cancelled_by_venue + health.cancelled_by_platform;

  return (
    <div className="flex flex-col gap-6">
      <TodayStrip today={data.today} yesterday={data.yesterday} currency={data.currency} />

      <Card title={t("growth.usage")}>
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Figure label={t("growth.daily")} value={number(active.daily)} />
          <Figure label={t("growth.weekly")} value={number(active.weekly)} />
          <Figure label={t("growth.monthly")} value={number(active.monthly)} />
          <Figure
            label={t("growth.stickiness")}
            value={`${active.stickiness_percent}%`}
            hint={t("growth.stickinessHint", { days: Math.max(1, Math.round((active.stickiness_percent * 30) / 100)) })}
          />
        </dl>
      </Card>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title={t("growth.activity")} description={t("growth.activityHint")} className="xl:col-span-2">
          <BarChart
            ariaLabel={t("growth.activity")}
            labels={data.activity.map((point) => formatShortDay(point.day, locale))}
            series={[
              {
                key: "returning",
                label: t("growth.returningUsers"),
                color: "var(--color-pitch)",
                values: data.activity.map((point) => point.returning_users),
              },
              {
                key: "new",
                label: t("growth.newUsers"),
                color: "var(--color-volt-dark)",
                values: data.activity.map((point) => point.new_users),
              },
            ]}
            formatValue={number}
          />
        </Card>
        <div className="flex flex-col gap-6">
          <Card title={t("growth.activation")}>
            {activation.signed_up === 0 ? (
              <p className="text-sm text-fg-muted">{t("growth.activationEmpty")}</p>
            ) : (
              <>
                <p className="font-display text-4xl font-extrabold tabular-nums">{activation.percent}%</p>
                <Meter percent={activation.percent} />
                <p className="mt-3 text-sm text-fg-muted">
                  {t("growth.activationHint", {
                    booked: number(activation.booked_in_first_week),
                    signed: number(activation.signed_up),
                  })}
                </p>
              </>
            )}
          </Card>
          <Card title={t("growth.signUpMethods")}>
            {totalSignUps === 0 ? (
              <p className="text-sm text-fg-muted">{t("growth.noData")}</p>
            ) : (
              <BarList
                items={data.sign_up_methods.map((item) => ({
                  key: item.method,
                  label: label("signUpMethod", item.method),
                  value: item.users,
                  display: `${number(item.users)} · ${Math.round((item.users / totalSignUps) * 100)}%`,
                  color: METHOD_COLORS[item.method],
                }))}
              />
            )}
          </Card>
        </div>
      </div>

      <Card title={t("growth.retention")} description={t("growth.retentionHint")}>
        <RetentionTable cohorts={data.retention} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t("growth.bookers")}>
          <dl className="grid grid-cols-2 gap-6">
            <Figure label={t("growth.bookersCount")} value={number(bookers.bookers)} />
            <Figure label={t("growth.perBooker")} value={bookers.bookings_per_booker.toLocaleString(locale === "el" ? "el-GR" : "en-GB")} />
            <div className="col-span-2 sm:col-span-1">
              <Figure label={t("growth.repeatBookers")} value={`${bookers.repeat_percent}%`} hint={number(bookers.repeat_bookers)} />
              <Meter percent={bookers.repeat_percent} />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <Figure
                label={t("growth.returningBookers")}
                value={number(bookers.returning_bookers)}
                hint={bookers.bookers ? `${Math.round((bookers.returning_bookers / bookers.bookers) * 100)}%` : undefined}
              />
            </div>
          </dl>
        </Card>
        <Card title={t("growth.health")}>
          <dl className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <Figure
                label={t("growth.cancellations")}
                value={`${health.cancellation_percent}%`}
                hint={t("growth.cancelledBy", {
                  player: number(health.cancelled_by_player),
                  venue: number(health.cancelled_by_venue),
                  platform: number(health.cancelled_by_platform),
                })}
              />
              {cancelled > 0 && (
                <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
                  <div style={{ width: `${(health.cancelled_by_player / cancelled) * 100}%`, background: "var(--color-pitch)" }} />
                  <div style={{ width: `${(health.cancelled_by_venue / cancelled) * 100}%`, background: "var(--warning)" }} />
                  <div style={{ width: `${(health.cancelled_by_platform / cancelled) * 100}%`, background: "var(--danger)" }} />
                </div>
              )}
            </div>
            <Figure label={t("growth.noShows")} value={`${health.no_show_percent}%`} hint={t("growth.noShowsHint")} />
            <Figure
              label={t("growth.venuesBooked")}
              value={number(health.venues_with_bookings)}
              hint={t("growth.venuesBookedHint", { n: number(health.venues_with_bookings), total: number(health.live_venues) })}
            />
          </dl>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title={t("growth.peak")} description={t("growth.peakHint")} className="xl:col-span-2">
          {data.peak_hours.length === 0 ? (
            <EmptyState icon="calendar" title={t("growth.noData")} />
          ) : (
            <Heatmap cells={data.peak_hours} ariaLabel={t("growth.peak")} />
          )}
        </Card>
        <Card title={t("growth.cities")} padded={false}>
          {data.cities.length === 0 ? (
            <EmptyState icon="venue" title={t("growth.noData")} />
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs text-fg-subtle">
                <tr>
                  <th scope="col" className="px-5 py-2 text-left font-medium">
                    {t("growth.city")}
                  </th>
                  <th scope="col" className="px-2 py-2 text-right font-medium">
                    {t("growth.venues")}
                  </th>
                  <th scope="col" className="px-5 py-2 text-right font-medium">
                    {t("growth.bookings")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.cities.map((city) => (
                  <tr key={city.city}>
                    <th scope="row" className="px-5 py-2.5 text-left font-medium">
                      {city.city}
                    </th>
                    <td className="px-2 py-2.5 text-right tabular-nums text-fg-muted">{number(city.venues)}</td>
                    <td className="px-5 py-2.5 text-right tabular-nums">
                      <span className="block font-semibold">{number(city.bookings)}</span>
                      <span className="block text-xs text-fg-subtle">{money(city.booked_value_cents)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <p className="text-xs text-fg-subtle">{t("growth.timezone", { tz: data.timezone })}</p>
    </div>
  );
}
