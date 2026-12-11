import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router";

import { ApiError } from "@/api/client";
import { authApi } from "@/api/endpoints/auth";
import { useSession } from "@/auth/SessionProvider";
import { Button } from "@/components/Button/Button";
import { CodeInput } from "@/components/CodeInput/CodeInput";
import { TextField } from "@/components/FormField/FormField";
import { Icon } from "@/components/Icon/Icon";
import { useI18n } from "@/i18n/I18nProvider";
import { AuthLayout } from "@/layout/AuthLayout/AuthLayout";
import { errorMessage } from "@/lib/errors";

type Step = { kind: "password" } | { kind: "code"; challenge: string };

export function LoginPage() {
  const { t } = useI18n();
  const { session, start, signedOutReason } = useSession();
  const location = useLocation();
  const [step, setStep] = useState<Step>({ kind: "password" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (session) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from && from.startsWith("/") && !from.startsWith("//") ? from : "/"} replace />;
  }

  const submitPassword = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const challenge = await authApi.login(email.trim(), password);
      setPassword("");
      setCode("");
      setStep({ kind: "code", challenge: challenge.challenge_token });
    } catch (err) {
      setError(errorMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  const submitCode = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || step.kind !== "code") return;
    setBusy(true);
    setError(null);
    try {
      start(await authApi.verify(step.challenge, code));
    } catch (err) {
      if (err instanceof ApiError && err.code === "challenge_expired") {
        setStep({ kind: "password" });
      }
      setError(errorMessage(err, t));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const startOver = () => {
    setStep({ kind: "password" });
    setCode("");
    setRecovery(false);
    setError(null);
  };

  const notice =
    signedOutReason === "expired" ? t("login.sessionEnded") : signedOutReason === "signed_out" ? t("login.signedOut") : null;

  return (
    <AuthLayout>
      {step.kind === "password" ? (
        <form onSubmit={submitPassword} className="flex flex-col gap-5" noValidate>
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight">{t("login.title")}</h1>
            <p className="mt-1 text-sm text-fg-muted">{t("login.subtitle")}</p>
          </div>
          {notice && !error && (
            <p className="flex items-center gap-2 rounded-xl bg-info-soft px-3 py-2 text-sm text-fg" role="status">
              <Icon name="info" size={18} className="text-accent" />
              {notice}
            </p>
          )}
          <TextField
            label={t("login.email")}
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoFocus
          />
          <TextField
            label={t("login.password")}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            maxLength={128}
            required
          />
          {error && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" loading={busy} disabled={!email.trim() || !password}>
            {t("login.continue")}
          </Button>
        </form>
      ) : (
        <form onSubmit={submitCode} className="flex flex-col gap-5" noValidate>
          <div>
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-info-soft text-accent">
              <Icon name={recovery ? "key" : "shield"} size={24} />
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight">{t("login.codeTitle")}</h1>
            <p className="mt-1 text-sm text-fg-muted">{recovery ? t("login.recoveryHint") : t("login.codeHint")}</p>
          </div>
          <CodeInput
            key={recovery ? "recovery" : "totp"}
            label={recovery ? t("login.recoveryCode") : t("login.code")}
            value={code}
            onChange={setCode}
            recovery={recovery}
            error={error ?? undefined}
            autoFocus
          />
          <Button type="submit" size="lg" loading={busy} disabled={recovery ? code.length < 10 : code.length !== 6}>
            {t("login.verify")}
          </Button>
          <div className="flex flex-col items-center gap-2 text-sm">
            <button
              type="button"
              className="font-medium text-accent hover:underline"
              onClick={() => {
                setRecovery((value) => !value);
                setCode("");
                setError(null);
              }}
            >
              {recovery ? t("login.useAuthenticator") : t("login.useRecovery")}
            </button>
            <button type="button" className="text-fg-muted hover:text-fg" onClick={startOver}>
              {t("login.startOver")}
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
