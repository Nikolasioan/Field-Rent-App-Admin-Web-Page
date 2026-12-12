import { useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/Button/Button";
import { TextArea } from "@/components/FormField/FormField";
import { Modal } from "@/components/Modal/Modal";
import { useI18n } from "@/i18n/I18nProvider";
import { errorMessage } from "@/lib/errors";

interface ActionDialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: ReactNode;
  tone?: "primary" | "danger";
  /** Every action that affects someone needs a reason; it goes to the audit log. */
  requireReason?: boolean;
  /** Extra inputs (checkboxes, an amount); validate them before calling onConfirm. */
  children?: ReactNode;
  onConfirm: (reason: string) => Promise<unknown>;
  canConfirm?: boolean;
}

/** Confirm an admin action, with a reason. Errors stay in the dialog so nothing is lost. */
export function ActionDialog({ open, onClose, title, description, ...form }: ActionDialogProps) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={busy ? () => undefined : onClose} title={title} description={description}>
      {/* The modal mounts its content only while open, so each opening starts with an empty form. */}
      <ActionForm {...form} onClose={onClose} onBusy={setBusy} />
    </Modal>
  );
}

type ActionFormProps = Omit<ActionDialogProps, "open" | "title" | "description"> & { onBusy: (busy: boolean) => void };

function ActionForm({
  onClose,
  confirmLabel,
  tone = "primary",
  requireReason = true,
  children,
  onConfirm,
  canConfirm = true,
  onBusy,
}: ActionFormProps) {
  const { t } = useI18n();
  const [reason, setReason] = useState("");
  const [busy, setBusyState] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setBusy = (value: boolean) => {
    setBusyState(value);
    onBusy(value);
  };

  const valid = (!requireReason || reason.trim().length >= 3) && canConfirm;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await onConfirm(reason.trim());
      setBusy(false);
      onClose();
    } catch (err) {
      setError(errorMessage(err, t));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {requireReason && (
        <TextArea
          label={t("common.reason")}
          hint={t("common.reasonHint")}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={500}
          required
          autoFocus
        />
      )}
      {children}
      {error && (
        <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" variant={tone === "danger" ? "danger" : "primary"} loading={busy} disabled={!valid}>
          {confirmLabel}
        </Button>
      </div>
    </form>
  );
}
