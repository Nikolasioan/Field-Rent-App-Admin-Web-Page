import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { leaguesApi } from "@/api/endpoints/leagues";
import type { LeagueDetail } from "@/api/types";
import { useSession } from "@/auth/SessionProvider";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { AuditLink } from "@/components/AuditLink/AuditLink";
import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { Checkbox } from "@/components/Checkbox/Checkbox";
import { DescriptionList } from "@/components/DescriptionList/DescriptionList";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { SportBadge } from "@/components/SportBadge/SportBadge";
import { StatGrid } from "@/components/StatGrid/StatGrid";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDateTime, formatNumber } from "@/lib/format";
import { LeagueProgress } from "@/pages/LeaguesPage/LeagueProgress";

export function LeagueDetailPage() {
  const { id = "" } = useParams();
  const { t } = useI18n();
  const query = useQuery({ queryKey: ["league", id], queryFn: ({ signal }) => leaguesApi.get(id, signal) });
  return (
    <>
      {!query.data && <PageHeader title={t("leagues.title")} back={{ to: "/leagues", label: t("leagues.title") }} />}
      <QueryState isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()}>
        {query.data && <LeagueView league={query.data} />}
      </QueryState>
    </>
  );
}

function LeagueView({ league }: { league: LeagueDetail }) {
  const { t, locale, label } = useI18n();
  const { can } = useSession();
  const navigate = useNavigate();
  const run = useAdminAction();
  const [open, setOpen] = useState(false);
  const [notify, setNotify] = useState(true);

  return (
    <>
      <PageHeader
        back={{ to: "/leagues", label: t("leagues.title") }}
        title={league.name}
        subtitle={league.season ?? undefined}
        meta={
          <>
            <SportBadge sport={league.sport} />
            <Badge tone={league.is_public ? "info" : "neutral"}>{league.is_public ? t("leagues.public") : t("leagues.private")}</Badge>
            <Badge>{label("format", league.format)}</Badge>
          </>
        }
        actions={
          <>
            <AuditLink targetId={league.id} />
            {can("moderate_content") && (
              <Button
                variant="danger"
                icon="close"
                onClick={() => {
                  setNotify(true);
                  setOpen(true);
                }}
              >
                {t("leagues.remove")}
              </Button>
            )}
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <StatGrid
          items={[
            { label: t("leagues.teams"), value: formatNumber(league.teams, locale) },
            { label: t("leagues.members"), value: formatNumber(league.members, locale) },
            { label: t("leagues.matches"), value: <LeagueProgress done={league.completed_matches} total={league.matches} /> },
          ]}
        />
        <div className="grid gap-6 lg:grid-cols-3">
          <Card title={t("common.details")} className="lg:col-span-2">
            {league.description && <p className="mb-5 whitespace-pre-line text-sm text-fg-muted">{league.description}</p>}
            <DescriptionList
              items={[
                {
                  label: t("leagues.host"),
                  value: league.company_id ? (
                    <Link to={`/venues/${league.company_id}`} className="text-accent hover:underline">
                      {league.company_name}
                    </Link>
                  ) : (
                    "—"
                  ),
                },
                { label: t("leagues.joinRequests"), value: league.accepts_requests ? t("common.yes") : t("common.no") },
                { label: t("venues.created"), value: formatDateTime(league.created_at, locale) },
                { label: t("leagues.timezone"), value: league.timezone },
              ]}
            />
          </Card>
          <Card title={t("leagues.coordinators")} padded={false}>
            <ul className="divide-y divide-line">
              {league.coordinators.map((person) => (
                <li key={person.user_id}>
                  <Link to={`/users/${person.user_id}`} className="block px-5 py-3 hover:bg-surface-muted">
                    <span className="block font-medium">{person.full_name}</span>
                    <span className="block text-xs text-fg-muted">
                      {label("leagues.role", person.role)} · {person.email}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <ActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title={t("leagues.remove")}
        description={t("leagues.removeHint")}
        confirmLabel={t("leagues.remove")}
        tone="danger"
        onConfirm={async (reason) => {
          await run(() => leaguesApi.remove(league.id, reason, notify), {
            success: t("leagues.done.removed"),
            invalidate: [["leagues"]],
          });
          navigate("/leagues", { replace: true });
        }}
      >
        <Checkbox checked={notify} onChange={setNotify} label={t("common.notify")} />
      </ActionDialog>
    </>
  );
}
