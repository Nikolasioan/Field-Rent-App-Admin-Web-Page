import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { accountApi } from "@/api/endpoints/account";
import { SESSION_KEY, useSession } from "@/auth/SessionProvider";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { Badge } from "@/components/Badge/Badge";
import { Banner } from "@/components/Banner/Banner";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { DescriptionList } from "@/components/DescriptionList/DescriptionList";
import { Modal } from "@/components/Modal/Modal";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDateTime, formatRelative } from "@/lib/format";
import { RecoveryCodesList } from "@/pages/SetupPage/RecoveryCodesList";

import { PasswordForm } from "./PasswordForm";
import { describeBrowser } from "./describeBrowser";

export function AccountPage() {
  const { t, locale } = useI18n();
  const { session } = useSession();
  const run = useAdminAction();
  const sessions = useQuery({ queryKey: ["account", "sessions"], queryFn: () => accountApi.sessions() });
  const [renewing, setRenewing] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null);

  if (!session) return null;
  const { admin } = session;

  return (
    <>
      <PageHeader title={t("account.title")} subtitle={admin.email} />
      {session.recovery_codes_left <= 3 && (
        <Banner tone="warning" title={t("account.recoveryLeft", { count: session.recovery_codes_left })}>
          {t("account.recoveryLow")}
        </Banner>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t("account.profile")}>
          <DescriptionList
            items={[
              { label: t("admins.name"), value: admin.full_name },
              { label: t("admins.email"), value: admin.email },
              { label: t("account.role"), value: t(`role.${admin.role}`) },
              { label: t("users.joined"), value: formatDateTime(admin.created_at, locale) },
            ]}
          />
          <p className="mt-5 text-xs text-fg-muted">
            {t("account.sessionLimits", { idle: Math.round(session.idle_timeout_seconds / 60) })}
          </p>
        </Card>

        <Card title={t("account.password")}>
          <PasswordForm />
        </Card>

        <Card
          title={t("account.recovery")}
          description={t("account.recoveryLeft", { count: session.recovery_codes_left })}
          actions={
            <Button size="sm" variant="secondary" icon="refresh" onClick={() => setRenewing(true)}>
              {t("account.newCodes")}
            </Button>
          }
        >
          <p className="text-sm text-fg-muted">{t("setup.recoveryHint")}</p>
        </Card>

        <Card title={t("account.sessions")} padded={false}>
          <QueryState isLoading={sessions.isLoading} error={sessions.error} onRetry={() => void sessions.refetch()}>
            <ul className="divide-y divide-line">
              {sessions.data?.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {describeBrowser(item.user_agent)}
                      {item.is_current && <Badge tone="accent">{t("account.thisBrowser")}</Badge>}
                    </p>
                    <p className="text-xs text-fg-muted">
                      {item.ip ?? "—"} · {t("account.lastSeen", { time: formatRelative(item.last_seen_at, locale) })}
                    </p>
                  </div>
                  {!item.is_current && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        void run(() => accountApi.endSession(item.id), {
                          success: t("account.sessionEnded"),
                          invalidate: [["account", "sessions"]],
                        })
                      }
                    >
                      {t("account.endSession")}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </QueryState>
        </Card>
      </div>

      <ActionDialog
        open={renewing}
        onClose={() => setRenewing(false)}
        title={t("account.newCodes")}
        description={t("account.newCodesHint")}
        confirmLabel={t("account.newCodes")}
        requireReason={false}
        onConfirm={async () => {
          const result = await run(() => accountApi.renewRecoveryCodes(), {
            success: t("account.newCodes"),
            invalidate: [SESSION_KEY],
          });
          setCodes(result.recovery_codes);
        }}
      />
      <Modal open={codes !== null} onClose={() => setCodes(null)} title={t("setup.recoveryTitle")} description={t("setup.recoveryHint")}>
        {codes && <RecoveryCodesList codes={codes} />}
      </Modal>
    </>
  );
}
