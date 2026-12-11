import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { teamApi } from "@/api/endpoints/team";
import type { AdminRole, SetupLink, TeamMember } from "@/api/types";
import { useSession } from "@/auth/SessionProvider";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { useI18n } from "@/i18n/I18nProvider";
import { formatRelative } from "@/lib/format";

import { InviteDialog } from "./InviteDialog";
import { RolePicker } from "./RolePicker";
import { SetupLinkDialog } from "./SetupLinkDialog";

type Dialog = { kind: "role" | "deactivate" | "reactivate" | "reset"; member: TeamMember } | null;
const KEY = ["admins"];

export function AdminsPage() {
  const { t, locale } = useI18n();
  const { session } = useSession();
  const run = useAdminAction();
  const query = useQuery({ queryKey: KEY, queryFn: () => teamApi.list() });
  const [inviting, setInviting] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [role, setRole] = useState<AdminRole>("support");
  const [link, setLink] = useState<SetupLink | null>(null);

  const openDialog = (kind: NonNullable<Dialog>["kind"], member: TeamMember) => {
    setRole(member.role);
    setDialog({ kind, member });
  };
  const close = () => setDialog(null);

  return (
    <>
      <PageHeader
        title={t("admins.title")}
        subtitle={t("admins.subtitle")}
        actions={
          <Button icon="plus" onClick={() => setInviting(true)}>
            {t("admins.invite")}
          </Button>
        }
      />

      <QueryState isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()}>
        <Card padded={false}>
          <ul className="divide-y divide-line">
            {query.data?.map((member) => {
              const self = member.id === session?.admin.id;
              return (
                <li key={member.id} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {member.full_name}
                      {self && <Badge tone="accent">{t("admins.you")}</Badge>}
                      {!member.is_active && <Badge tone="danger">{t("admins.inactive")}</Badge>}
                      {member.is_active && member.setup_pending && <Badge tone="warning">{t("admins.pending")}</Badge>}
                      {member.is_locked && <Badge tone="danger">{t("admins.locked")}</Badge>}
                    </p>
                    <p className="truncate text-sm text-fg-muted">{member.email}</p>
                  </div>
                  <div className="text-sm md:w-48">
                    <p className="font-medium">{t(`role.${member.role}`)}</p>
                    <p className="text-xs text-fg-muted">
                      {t("users.lastSignIn")}:{" "}
                      {member.last_login_at ? formatRelative(member.last_login_at, locale) : t("common.never")}
                    </p>
                  </div>
                  {!self && (
                    <div className="flex flex-wrap gap-2 md:w-[22rem] md:justify-end">
                      {member.is_active ? (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => openDialog("role", member)}>
                            {t("admins.changeRole")}
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => openDialog("reset", member)}>
                            {t("admins.reset")}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => openDialog("deactivate", member)}>
                            {t("admins.deactivate")}
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => openDialog("reactivate", member)}>
                          {t("admins.reactivate")}
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </QueryState>

      {inviting && <InviteDialog open onClose={() => setInviting(false)} onInvited={setLink} />}
      <SetupLinkDialog link={link} onClose={() => setLink(null)} />

      <ActionDialog
        open={dialog?.kind === "role"}
        onClose={close}
        title={`${t("admins.changeRole")}: ${dialog?.member.full_name ?? ""}`}
        confirmLabel={t("common.save")}
        canConfirm={role !== dialog?.member.role}
        onConfirm={(reason) =>
          run(() => teamApi.changeRole(dialog!.member.id, role, reason), { success: t("admins.done.updated"), invalidate: [KEY] })
        }
      >
        <RolePicker value={role} onChange={setRole} />
      </ActionDialog>
      <ActionDialog
        open={dialog?.kind === "deactivate"}
        onClose={close}
        title={`${t("admins.deactivate")}: ${dialog?.member.full_name ?? ""}`}
        description={t("admins.deactivateHint")}
        confirmLabel={t("admins.deactivate")}
        tone="danger"
        onConfirm={(reason) =>
          run(() => teamApi.deactivate(dialog!.member.id, reason), { success: t("admins.done.updated"), invalidate: [KEY] })
        }
      />
      <ActionDialog
        open={dialog?.kind === "reactivate"}
        onClose={close}
        title={`${t("admins.reactivate")}: ${dialog?.member.full_name ?? ""}`}
        confirmLabel={t("admins.reactivate")}
        onConfirm={(reason) =>
          run(() => teamApi.reactivate(dialog!.member.id, reason), { success: t("admins.done.updated"), invalidate: [KEY] })
        }
      />
      <ActionDialog
        open={dialog?.kind === "reset"}
        onClose={close}
        title={`${t("admins.reset")}: ${dialog?.member.full_name ?? ""}`}
        description={t("admins.resetHint")}
        confirmLabel={t("admins.reset")}
        tone="danger"
        onConfirm={async (reason) => {
          const result = await run(() => teamApi.resetSignIn(dialog!.member.id, reason), {
            success: t("admins.done.updated"),
            invalidate: [KEY],
          });
          setLink(result);
        }}
      />
    </>
  );
}
