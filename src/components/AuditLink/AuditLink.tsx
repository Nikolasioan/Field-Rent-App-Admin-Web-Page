import { useSession } from "@/auth/SessionProvider";
import { ButtonLink } from "@/components/Button/Button";
import { useI18n } from "@/i18n/I18nProvider";

/** "Audit history" for one record, for roles that can read the audit log. */
export function AuditLink({ targetId }: { targetId: string }) {
  const { t } = useI18n();
  const { can } = useSession();
  if (!can("view_audit")) return null;
  return (
    <ButtonLink to={`/audit?target_id=${encodeURIComponent(targetId)}`} variant="ghost" size="sm" icon="log">
      {t("common.auditHistory")}
    </ButtonLink>
  );
}
