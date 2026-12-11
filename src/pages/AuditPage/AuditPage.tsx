import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { auditApi } from "@/api/endpoints/audit";
import type { AuditEntry } from "@/api/types";
import { Badge } from "@/components/Badge/Badge";
import type { Column } from "@/components/DataTable/DataTable";
import { TextField } from "@/components/FormField/FormField";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Select } from "@/components/Select/Select";
import { useListParams } from "@/hooks/useListParams";
import { useOptions } from "@/hooks/useOptions";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDateTime } from "@/lib/format";

import { actionTone } from "./actionTone";
import { AuditEntryDialog } from "./AuditEntryDialog";

const FILTERS = ["q", "action", "admin_id", "target_type", "target_id", "date_from", "date_to"] as const;
const CATEGORIES = ["auth", "account", "admin", "user", "venue", "booking", "payment", "review", "league"] as const;

export function AuditPage() {
  const { t, locale, label } = useI18n();
  const options = useOptions();
  const list = useListParams(FILTERS, 50);
  const [selected, setSelected] = useState<AuditEntry | null>(null);

  const query = useQuery({
    queryKey: ["audit", list.query],
    queryFn: ({ signal }) => auditApi.list(list.query, signal),
    placeholderData: (previous) => previous,
  });

  const columns: Column<AuditEntry>[] = [
    {
      key: "when",
      header: t("audit.when"),
      cell: (entry) => <span className="whitespace-nowrap text-fg-muted">{formatDateTime(entry.created_at, locale)}</span>,
    },
    {
      key: "who",
      header: t("audit.who"),
      cell: (entry) => <span className="truncate">{entry.admin_email ?? t("audit.system")}</span>,
    },
    {
      key: "what",
      header: t("audit.what"),
      cell: (entry) => <Badge tone={actionTone(entry.action)}>{label("action", entry.action)}</Badge>,
    },
    {
      key: "target",
      header: t("audit.target"),
      hideOnMobile: true,
      cell: (entry) => (
        <div className="min-w-0 max-w-72">
          <p className="truncate">{entry.target_label ?? "—"}</p>
          {entry.reason && <p className="truncate text-xs text-fg-muted">“{entry.reason}”</p>}
        </div>
      ),
    },
    {
      key: "ip",
      header: t("audit.ip"),
      hideOnMobile: true,
      cell: (entry) => <span className="font-mono text-xs text-fg-muted">{entry.ip ?? "—"}</span>,
    },
  ];

  return (
    <>
      <PageHeader title={t("audit.title")} subtitle={t("audit.subtitle")} />
      <ListView
        toolbar={
          <>
            <SearchInput
              value={list.values.q}
              onChange={(value) => list.set("q", value)}
              placeholder={t("audit.search")}
              className="min-w-60 flex-1"
            />
            <Select
              label={t("audit.category")}
              value={list.values.action}
              onChange={(value) => list.set("action", value)}
              options={options("audit.category", CATEGORIES)}
            />
            <TextField
              type="date"
              label={t("common.from")}
              value={list.values.date_from}
              onChange={(event) => list.set("date_from", event.target.value)}
              wrapperClassName="w-40"
            />
            <TextField
              type="date"
              label={t("common.to")}
              value={list.values.date_to}
              min={list.values.date_from || undefined}
              onChange={(event) => list.set("date_to", event.target.value)}
              wrapperClassName="w-40"
            />
          </>
        }
        data={query.data}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        columns={columns}
        rowKey={(entry) => String(entry.id)}
        onRowClick={setSelected}
        rowLabel={(entry) => label("action", entry.action)}
        caption={t("audit.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
      />
      <AuditEntryDialog entry={selected} onClose={() => setSelected(null)} />
    </>
  );
}
