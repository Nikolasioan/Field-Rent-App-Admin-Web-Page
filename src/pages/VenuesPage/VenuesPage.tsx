import { useQuery } from "@tanstack/react-query";

import { venuesApi } from "@/api/endpoints/venues";
import type { VenueItem } from "@/api/types";
import { Badge } from "@/components/Badge/Badge";
import { Banner } from "@/components/Banner/Banner";
import { Button } from "@/components/Button/Button";
import type { Column } from "@/components/DataTable/DataTable";
import { FilterSelect } from "@/components/FilterSelect/FilterSelect";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { SportBadge } from "@/components/SportBadge/SportBadge";
import { Stars } from "@/components/Stars/Stars";
import { useListParams } from "@/hooks/useListParams";
import { SPORTS, useOptions } from "@/hooks/useOptions";
import { useLinkedFilterChips } from "@/hooks/useLinkedFilterChips";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate, formatNumber } from "@/lib/format";
import { venueStatus, venueStatusTone } from "@/lib/status";

const FILTERS = ["q", "status", "sport", "owner_id", "sort"] as const;

export function VenuesPage() {
  const { t, locale, label } = useI18n();
  const options = useOptions();
  const list = useListParams(FILTERS);
  const chips = useLinkedFilterChips(list.values, list.set);

  const query = useQuery({
    queryKey: ["venues", list.query],
    queryFn: ({ signal }) => venuesApi.list(list.query, signal),
    placeholderData: (previous) => previous,
  });
  // The size of the "to check" queue, shown while looking at other filters.
  const queue = useQuery({
    queryKey: ["venues", "to_check_count"],
    queryFn: ({ signal }) => venuesApi.list({ status: "to_check", page_size: 1 }, signal),
    enabled: list.values.status !== "to_check",
  });

  const columns: Column<VenueItem>[] = [
    {
      key: "name",
      header: t("bookings.venue"),
      cell: (venue) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface-muted font-display font-bold text-fg-muted">
            {venue.logo_url ? <img src={venue.logo_url} alt="" className="size-full object-cover" /> : venue.name[0]}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{venue.name}</p>
            <p className="truncate text-xs text-fg-muted">{venue.city}</p>
          </div>
        </div>
      ),
    },
    {
      key: "sports",
      header: t("venues.fields"),
      hideOnMobile: true,
      cell: (venue) => (
        <div className="flex flex-col gap-0.5">
          {venue.sports.map((sport) => (
            <SportBadge key={sport} sport={sport} />
          ))}
          <span className="text-xs text-fg-subtle">
            {venue.field_count === 1 ? t("venues.oneField") : t("venues.fieldCount", { n: formatNumber(venue.field_count, locale) })}
          </span>
        </div>
      ),
    },
    {
      key: "owner",
      header: t("venues.owner"),
      hideOnMobile: true,
      cell: (venue) => (
        <div className="min-w-0">
          <p className="truncate">{venue.owner_name}</p>
          <p className="truncate text-xs text-fg-muted">{venue.owner_email}</p>
        </div>
      ),
    },
    {
      key: "rating",
      header: t("venues.rating"),
      hideOnMobile: true,
      cell: (venue) =>
        venue.rating_count > 0 ? (
          <div className="flex items-center gap-1.5">
            <Stars rating={venue.rating_avg} />
            <span className="text-xs text-fg-muted">
              {venue.rating_avg.toFixed(1)} ({venue.rating_count})
            </span>
          </div>
        ) : (
          <span className="text-xs text-fg-subtle">{t("venues.noRatings")}</span>
        ),
    },
    {
      key: "status",
      header: t("users.status"),
      cell: (venue) => {
        const status = venueStatus(venue);
        return (
          <div className="flex flex-wrap gap-1">
            <Badge tone={venueStatusTone[status]}>{label("venueStatus", status)}</Badge>
            {!venue.reviewed_at && <Badge tone="warning">{label("venueStatus", "to_check")}</Badge>}
          </div>
        );
      },
    },
    { key: "created", header: t("venues.created"), hideOnMobile: true, cell: (venue) => formatDate(venue.created_at, locale) },
  ];

  const waiting = queue.data?.total ?? 0;

  return (
    <>
      <PageHeader title={t("venues.title")} subtitle={t("venues.subtitle")} />
      {waiting > 0 && list.values.status !== "to_check" && (
        <Banner
          tone="warning"
          title={t("venues.toCheckBanner", { count: waiting })}
          action={
            <Button size="sm" variant="secondary" onClick={() => list.set("status", "to_check")}>
              {t("venues.openQueue")}
            </Button>
          }
        />
      )}
      <ListView
        search={
          <SearchInput
            value={list.values.q}
            onChange={(value) => list.set("q", value)}
            placeholder={t("venues.search")}
          />
        }
        chips={chips}
        toolbar={
          <>
            <FilterSelect
              label={t("users.status")}
              value={list.values.status}
              onChange={(value) => list.set("status", value)}
              options={options("venueStatus", ["visible", "hidden", "suspended", "to_check"])}
            />
            <FilterSelect
              label={t("common.sport")}
              value={list.values.sport}
              onChange={(value) => list.set("sport", value)}
              options={options("sport", SPORTS)}
            />
            <FilterSelect
              label={t("users.sort")}
              value={list.values.sort || "newest"}
              onChange={(value) => list.set("sort", value === "newest" ? "" : value)}
              options={options("venues.sort", ["newest", "name", "rating", "lowest_rating"], false)}
              neutral="newest"
            />
          </>
        }
        data={query.data}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        columns={columns}
        rowKey={(venue) => venue.id}
        rowHref={(venue) => `/venues/${venue.id}`}
        rowLabel={(venue) => venue.name}
        caption={t("venues.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
      />
    </>
  );
}
