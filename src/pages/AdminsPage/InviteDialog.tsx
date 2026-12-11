import { useState } from "react";

import { teamApi } from "@/api/endpoints/team";
import type { AdminRole, SetupLink } from "@/api/types";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { TextField } from "@/components/FormField/FormField";
import { useI18n } from "@/i18n/I18nProvider";

import { RolePicker } from "./RolePicker";

/** Mounted only while open, so every invitation starts with an empty form. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteDialog({
  open,
  onClose,
  onInvited,
}: {
  open: boolean;
  onClose: () => void;
  onInvited: (link: SetupLink) => void;
}) {
  const { t } = useI18n();
  const run = useAdminAction();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("support");

  return (
    <ActionDialog
      open={open}
      onClose={onClose}
      title={t("admins.invite")}
      description={t("admins.inviteHint")}
      confirmLabel={t("admins.invite")}
      requireReason={false}
      canConfirm={name.trim().length >= 2 && EMAIL.test(email.trim())}
      onConfirm={async () => {
        const link = await run(() => teamApi.invite(email.trim(), name.trim(), role), {
          success: t("admins.done.invited"),
          invalidate: [["admins"]],
        });
        onInvited(link);
      }}
    >
      <TextField label={t("admins.name")} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoFocus required />
      <TextField
        label={t("admins.email")}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        maxLength={254}
        autoComplete="off"
        required
      />
      <RolePicker value={role} onChange={setRole} />
    </ActionDialog>
  );
}
