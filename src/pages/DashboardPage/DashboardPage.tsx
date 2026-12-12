import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";

import { dashboardApi } from "@/api/endpoints/dashboard";
import type { Dashboard } from "@/api/types";
import { AreaChart } from "@/components/AreaChart/AreaChart";
import { BarList } from "@/components/BarList/BarList";
import { Card } from "@/components/Card/Card";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { SegmentedControl } from "@/components/SegmentedControl/SegmentedControl";
import { SkeletonCards } from "@/components/Skeleton/Skeleton";
import { SPORT_COLORS } from "@/components/SportBadge/SportBadge";
import { StatCard } from "@/components/StatCard/StatCard";
import { useI18n } from "@/i18n/I18nProvider";
import { formatMoney, formatNumber, formatShortDay } from "@/lib/format";

import { AttentionList } from "./AttentionList";
import { TodayCard } from "./TodayCard";

const PERIODS = ["7", "30", "90"] as const;
type Period = (typeof PERIODS)[number];

export function DashboardPage() {
  const { t } = useI18n();
  const [period, setPeriod] = useState<Period>("30");
  const days = Number(period);

  const query = useQuery({
    queryKey: ["dashboard", days],
    queryFn: ({ signal }) => dashboardApi.get(days, signal),
    placeholderData: (previous) => previous,
  });

  return (
    <>
      <PageHeader
        title={t("dashboard.title")}
        subtitle={t("dashboard.subtitle")}
        actions={
          <SegmentedControl
            label={t("dashboard.title")}
            value={period}
            onChange={setPeriod}
            options={PERIODS.map((value) => ({ value, label: t("dashboard.days", { days: value }) }))}
          />
        }
      />
      <div className="flex flex-col gap-6">
        <TodayCard />
        {query.isLoading ? (
          <SkeletonCards />
        ) : (
          <QueryState isLoading={false} error={query.data ? null : query.error} onRetry={() => void query.refetch()}>
            {query.data && <DashboardContent data={query.data} />}
          </QueryState>
        )}
      </div>
    </>
  );
}

function DashboardContent({ data }: { data: Dashboard }) {
  const { t, locale, label } = useI18n();
  const money = (cents: number) => formatMoney(cents, data.currency, locale);
  const number = (value: number) => formatNumber(value, locale);
  const days = data.days;

  const totalSportBookings = data.sports.reduce((sum, item) => sum + item.bookings, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label={t("dashboard.bookedValue")}
          value={money(data.bookings.booked_value_cents.current)}
          change={{ ...data.bookings.booked_value_cents, days }}
          footnote={t("dashboard.appShare", { percent: data.bookings.app_share_percent })}
        />
        <StatCard
          label={t("dashboard.bookings")}
          value={number(data.bookings.confirmed.current)}
          change={{ ...data.bookings.confirmed, days }}
        />
        <StatCard
          label={t("dashboard.cardVolume")}
          value={money(data.payments.card_volume_cents.current)}
          change={{ ...data.payments.card_volume_cents, days }}
          footnote={`${t("dashboard.estimatedFees", { percent: data.payments.platform_fee_percent })}: ${money(data.payments.estimated_fees_cents)}`}
        />
        <StatCard label={t("dashboard.newUsers")} value={number(data.users.new.current)} change={{ ...data.users.new, days }} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title={t("dashboard.activity")} className="xl:col-span-2">
          <AreaChart
            ariaLabel={t("dashboard.activity")}
            labels={data.series.map((point) => formatShortDay(point.day, locale))}
            series={[
              {
                key: "bookings",
                label: t("dashboard.bookings"),
                color: "var(--color-pitch)",
                values: data.series.map((point) => point.bookings),
              },
              {
                key: "sign_ups",
                label: t("dashboard.signUps"),
                color: "var(--color-volt-dark)",
                values: data.series.map((point) => point.sign_ups),
              },
            ]}
            formatValue={number}
          />
        </Card>
        <Card title={t("dashboard.attention")}>
          <AttentionList attention={data.attention} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t("dashboard.bySport")}>
          {totalSportBookings === 0 ? (
            <EmptyState icon="calendar" title={t("dashboard.noBookings")} />
          ) : (
            <BarList
              items={data.sports.map((item) => ({
                key: item.sport,
                label: label("sport", item.sport),
                value: item.bookings,
                display: number(item.bookings),
                color: SPORT_COLORS[item.sport],
              }))}
            />
          )}
        </Card>
        <Card title={t("dashboard.topVenues")} padded={false}>
          {data.top_venues.length === 0 ? (
            <EmptyState icon="venue" title={t("dashboard.noBookings")} />
          ) : (
            <ol className="divide-y divide-line">
              {data.top_venues.map((venue, index) => (
                <li key={venue.id}>
                  <Link
                    to={`/venues/${venue.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-surface-muted focus-visible:bg-surface-muted"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-muted text-xs font-bold text-fg-muted">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{venue.name}</span>
                      <span className="block truncate text-xs text-fg-muted">{venue.city}</span>
                    </span>
                    <span className="text-right text-sm tabular-nums">
                      <span className="block font-semibold">{money(venue.booked_value_cents)}</span>
                      <span className="block text-xs text-fg-muted">
                        {number(venue.bookings)} {t("nav.bookings").toLowerCase()}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label={t("dashboard.cancelled")}
          value={number(data.bookings.cancelled.current)}
          change={{ ...data.bookings.cancelled, days, higherIsBetter: false }}
        />
        <StatCard
          label={t("dashboard.refunded")}
          value={money(data.payments.refunded_cents.current)}
          change={{ ...data.payments.refunded_cents, days, higherIsBetter: false }}
        />
        <StatCard
          label={t("dashboard.failedPayments")}
          value={number(data.payments.failed.current)}
          change={{ ...data.payments.failed, days, higherIsBetter: false }}
        />
        <StatCard
          label={t("dashboard.venuesVisible")}
          value={number(data.venues.visible)}
          footnote={`${t("dashboard.fields")}: ${number(data.venues.fields)} · ${t("dashboard.onlineReady")}: ${number(data.venues.online_payments_ready)}`}
        />
      </div>

      <Card title={t("dashboard.platform")}>
        <dl className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {[
            [t("nav.users"), data.users.total],
            [t("dashboard.players"), data.users.players],
            [t("dashboard.owners"), data.users.owners],
            [t("userStatus.unverified"), data.users.unverified],
            [t("venueStatus.hidden"), data.venues.hidden],
            [t("venueStatus.suspended"), data.venues.suspended],
          ].map(([name, value]) => (
            <div key={String(name)}>
              <dt className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{name}</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums">{number(Number(value))}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
