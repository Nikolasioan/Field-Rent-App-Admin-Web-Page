import { useQuery } from "@tanstack/react-query";

import { leaguesApi } from "@/api/endpoints/leagues";
import type { LeagueItem } from "@/api/types";
import { Badge } from "@/components/Badge/Badge";
import type { Column } from "@/components/DataTable/DataTable";
import { FilterSelect } from "@/components/FilterSelect/FilterSelect";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { SportBadge } from "@/components/SportBadge/SportBadge";
import { useListParams } from "@/hooks/useListParams";
import { SPORTS, useOptions } from "@/hooks/useOptions";
import { useLinkedFilterChips } from "@/hooks/useLinkedFilterChips";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate, formatNumber } from "@/lib/format";

import { LeagueProgress } from "./LeagueProgress";

const FILTERS = ["q", "sport", "visibility", "company_id"] as const;

export function LeaguesPage() {
  const { t, locale, label } = useI18n();
  const options = useOptions();
  const list = useListParams(FILTERS);
  const chips = useLinkedFilterChips(list.values, list.set);

  const query = useQuery({
    queryKey: ["leagues", list.query],
    queryFn: ({ signal }) => leaguesApi.list(list.query, signal),
    placeholderData: (previous) => previous,
  });

  const columns: Column<LeagueItem>[] = [
    {
      key: "name",
      header: t("nav.leagues"),
      cell: (league) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{league.name}</p>
          <p className="truncate text-xs text-fg-muted">
            {[league.season, league.company_name].filter(Boolean).join(" · ") || "—"}
          </p>
        </div>
      ),
    },
    { key: "sport", header: t("common.sport"), cell: (league) => <SportBadge sport={league.sport} /> },
    { key: "format", header: t("leagues.format"), hideOnMobile: true, cell: (league) => label("format", league.format) },
    {
      key: "teams",
      header: t("leagues.teams"),
      align: "right",
      hideOnMobile: true,
      cell: (league) => formatNumber(league.teams, locale),
    },
    {
      key: "progress",
      header: t("leagues.matches"),
      hideOnMobile: true,
      cell: (league) => <LeagueProgress done={league.completed_matches} total={league.matches} />,
    },
    {
      key: "visibility",
      header: t("leagues.visibility"),
      cell: (league) => (
        <Badge tone={league.is_public ? "info" : "neutral"}>{league.is_public ? t("leagues.public") : t("leagues.private")}</Badge>
      ),
    },
    { key: "created", header: t("venues.created"), hideOnMobile: true, cell: (league) => formatDate(league.created_at, locale) },
  ];

  return (
    <>
      <PageHeader title={t("leagues.title")} subtitle={t("leagues.subtitle")} />
      <ListView
        search={
          <SearchInput
            value={list.values.q}
            onChange={(value) => list.set("q", value)}
            placeholder={t("leagues.search")}
          />
        }
        chips={chips}
        toolbar={
          <>
            <FilterSelect
              label={t("common.sport")}
              value={list.values.sport}
              onChange={(value) => list.set("sport", value)}
              options={options("sport", SPORTS)}
            />
            <FilterSelect
              label={t("leagues.visibility")}
              value={list.values.visibility}
              onChange={(value) => list.set("visibility", value)}
              options={[
                { value: "", label: t("common.all") },
                { value: "public", label: t("leagues.public") },
                { value: "private", label: t("leagues.private") },
              ]}
            />
          </>
        }
        data={query.data}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        columns={columns}
        rowKey={(league) => league.id}
        rowHref={(league) => `/leagues/${league.id}`}
        rowLabel={(league) => league.name}
        caption={t("leagues.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
      />
    </>
  );
}
