import type { SetupLink } from "@/api/types";
import { Button } from "@/components/Button/Button";
import { CopyButton } from "@/components/CopyButton/CopyButton";
import { Modal } from "@/components/Modal/Modal";
import { useI18n } from "@/i18n/I18nProvider";

/** The one-time setup link, after an invitation or a sign-in reset. Shown once. */
export function SetupLinkDialog({ link, onClose }: { link: SetupLink | null; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <Modal open={link !== null} onClose={onClose} title={t("admins.linkTitle")} description={link?.member.email}>
      {link && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-fg-muted">{t("admins.linkHint")}</p>
          <p className="break-all rounded-xl bg-surface-muted p-3 font-mono text-xs">{link.setup_url}</p>
          <div className="flex justify-between gap-2">
            <CopyButton text={link.setup_url} />
            <Button onClick={onClose}>{t("common.close")}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
