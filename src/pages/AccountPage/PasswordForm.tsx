import { useState, type FormEvent } from "react";

import { accountApi } from "@/api/endpoints/account";
import { Button } from "@/components/Button/Button";
import { TextField } from "@/components/FormField/FormField";
import { useToast } from "@/components/Toast/Toaster";
import { useI18n } from "@/i18n/I18nProvider";
import { errorMessage } from "@/lib/errors";

export function PasswordForm() {
  const { t } = useI18n();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tooShort = next.length > 0 && next.length < 12;
  const mismatch = confirm.length > 0 && confirm !== next;
  const valid = current.length > 0 && next.length >= 12 && next === confirm;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await accountApi.changePassword(current, next);
      setCurrent("");
      setNext("");
      setConfirm("");
      toast(t("account.passwordChanged"));
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      {/* Lets password managers attach the new password to the right account. */}
      <input type="text" autoComplete="username" hidden readOnly />
      <TextField
        label={t("account.currentPassword")}
        type="password"
        autoComplete="current-password"
        value={current}
        onChange={(event) => setCurrent(event.target.value)}
        maxLength={128}
      />
      <TextField
        label={t("account.newPassword")}
        hint={t("setup.passwordHint")}
        error={tooShort ? t("setup.tooShort") : undefined}
        type="password"
        autoComplete="new-password"
        value={next}
        onChange={(event) => setNext(event.target.value)}
        maxLength={128}
      />
      <TextField
        label={t("setup.confirmPassword")}
        error={mismatch ? t("setup.mismatch") : undefined}
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        maxLength={128}
      />
      {error && (
        <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" loading={busy} disabled={!valid} className="self-start">
        {t("account.changePassword")}
      </Button>
    </form>
  );
}
