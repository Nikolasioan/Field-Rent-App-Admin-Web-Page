import { Link } from "react-router";

import type { AuditEntry } from "@/api/types";
import { Badge } from "@/components/Badge/Badge";
import { DescriptionList } from "@/components/DescriptionList/DescriptionList";
import { Modal } from "@/components/Modal/Modal";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDateTime } from "@/lib/format";

import { actionTone } from "./actionTone";

const TARGET_PAGES: Record<string, string> = {
  user: "/users",
  venue: "/venues",
  booking: "/bookings",
  league: "/leagues",
};

/** One audit entry in full, with what was recorded about the change. */
export function AuditEntryDialog({ entry, onClose }: { entry: AuditEntry | null; onClose: () => void }) {
  const { t, locale, label } = useI18n();
  const page = entry?.target_type ? TARGET_PAGES[entry.target_type] : undefined;

  return (
    <Modal open={entry !== null} onClose={onClose} title={entry ? label("action", entry.action) : ""} size="lg">
      {entry && (
        <div className="flex flex-col gap-5">
          <Badge tone={actionTone(entry.action)} className="self-start font-mono">
            {entry.action}
          </Badge>
          <DescriptionList
            items={[
              { label: t("audit.when"), value: formatDateTime(entry.created_at, locale) },
              { label: t("audit.who"), value: entry.admin_email ?? t("audit.system") },
              {
                label: t("audit.target"),
                value:
                  entry.target_id && page ? (
                    <Link to={`${page}/${entry.target_id}`} className="text-accent hover:underline" onClick={onClose}>
                      {entry.target_label ?? entry.target_id}
                    </Link>
                  ) : (
                    (entry.target_label ?? entry.target_id ?? "—")
                  ),
              },
              { label: t("common.reason"), value: entry.reason },
              { label: t("audit.ip"), value: <span className="font-mono">{entry.ip ?? "—"}</span> },
              { label: t("audit.requestId"), value: <span className="font-mono text-xs">{entry.request_id ?? "—"}</span> },
              { label: t("audit.browser"), value: <span className="text-xs">{entry.user_agent ?? "—"}</span> },
            ]}
          />
          {Object.keys(entry.details).length > 0 && (
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{t("audit.changes")}</p>
              <pre className="mt-2 max-h-72 overflow-auto rounded-xl bg-surface-muted p-3 font-mono text-xs leading-relaxed">
                {JSON.stringify(entry.details, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
