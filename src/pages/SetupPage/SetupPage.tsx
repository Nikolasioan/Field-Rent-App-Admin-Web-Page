import { useQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";

import { authApi } from "@/api/endpoints/auth";
import { Button } from "@/components/Button/Button";
import { CodeInput } from "@/components/CodeInput/CodeInput";
import { CopyButton } from "@/components/CopyButton/CopyButton";
import { TextField } from "@/components/FormField/FormField";
import { Icon } from "@/components/Icon/Icon";
import { Spinner } from "@/components/Spinner/Spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { AuthLayout } from "@/layout/AuthLayout/AuthLayout";
import { errorMessage } from "@/lib/errors";

import { RecoveryCodesList } from "./RecoveryCodesList";

/**
 * The link from the invitation email: /setup#token=…
 * The token is in the fragment, so it never reaches a server log or a Referer header. We read it
 * once and remove it from the address bar.
 */
let setupToken: string | null = null;

function takeToken(): string | null {
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
  if (token) {
    setupToken = /^[A-Za-z0-9_-]{20,100}$/.test(token) ? token : null;
    window.history.replaceState(null, "", window.location.pathname);
  }
  return setupToken;
}

export function SetupPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [token] = useState(takeToken);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [codes, setCodes] = useState<string[] | null>(null);
  const [qr, setQr] = useState<string | null>(null);

  const setup = useQuery({
    queryKey: ["setup", token],
    queryFn: () => authApi.setupStart(token ?? ""),
    enabled: token !== null,
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
  });

  useEffect(() => {
    if (!setup.data) return;
    let cancelled = false;
    void QRCode.toDataURL(setup.data.otpauth_uri, { margin: 1, width: 200, errorCorrectionLevel: "M" }).then((url) => {
      if (!cancelled) setQr(url);
    });
    return () => {
      cancelled = true;
    };
  }, [setup.data]);

  const tooShort = password.length > 0 && password.length < 12;
  const mismatch = confirm.length > 0 && confirm !== password;
  const valid = password.length >= 12 && password === confirm && code.length === 6;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!valid || busy || !token) return;
    setBusy(true);
    setError(null);
    try {
      const result = await authApi.setupComplete(token, password, code);
      setPassword("");
      setConfirm("");
      setCodes(result.recovery_codes);
    } catch (err) {
      setError(errorMessage(err, t));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  if (codes) {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-5">
          <div>
            <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-success-soft text-success">
              <Icon name="key" size={24} />
            </span>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">{t("setup.recoveryTitle")}</h1>
            <p className="mt-1 text-sm text-fg-muted">{t("setup.recoveryHint")}</p>
          </div>
          <RecoveryCodesList codes={codes} />
          <Button size="lg" onClick={() => navigate("/login", { replace: true })}>
            {t("setup.saved")}
          </Button>
        </div>
      </AuthLayout>
    );
  }

  if (!token || setup.error) {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-4">
          <span className="grid size-12 place-items-center rounded-2xl bg-warning-soft text-warning">
            <Icon name="alert" size={24} />
          </span>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{t("setup.title")}</h1>
          <p className="text-sm text-fg-muted">{token ? t("setup.invalidLink") : t("setup.noToken")}</p>
        </div>
      </AuthLayout>
    );
  }

  if (!setup.data) {
    return (
      <AuthLayout>
        <div className="flex justify-center py-12">
          <Spinner label={t("common.loading")} />
        </div>
      </AuthLayout>
    );
  }

  const secretGroups = setup.data.totp_secret.match(/.{1,4}/g)?.join(" ") ?? setup.data.totp_secret;

  return (
    <AuthLayout>
      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{t("setup.title")}</h1>
          <p className="mt-1 text-sm text-fg-muted">{t("setup.hello", { name: setup.data.full_name })}</p>
          <p className="mt-1 text-sm font-medium text-fg">{setup.data.email}</p>
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">{t("setup.step1")}</h2>
          <p className="text-sm text-fg-muted">{t("setup.step1Hint")}</p>
          <div className="flex items-center gap-4">
            <div className="grid size-[148px] shrink-0 place-items-center rounded-xl bg-white p-2 ring-1 ring-line">
              {qr ? <img src={qr} alt="" className="size-full" /> : <Spinner />}
            </div>
            <div className="min-w-0 text-sm">
              <p className="text-fg-muted">{t("setup.manual")}</p>
              <p className="mt-1 break-all font-mono text-sm font-semibold">{secretGroups}</p>
              <div className="mt-2">
                <CopyButton text={setup.data.totp_secret} />
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">{t("setup.step2")}</h2>
          <TextField
            label={t("login.password")}
            hint={t("setup.passwordHint")}
            error={tooShort ? t("setup.tooShort") : undefined}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            maxLength={128}
            required
          />
          <TextField
            label={t("setup.confirmPassword")}
            error={mismatch ? t("setup.mismatch") : undefined}
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            maxLength={128}
            required
          />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-semibold">{t("setup.step3")}</h2>
          <CodeInput label={t("login.code")} value={code} onChange={setCode} />
        </section>

        {error && (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" loading={busy} disabled={!valid}>
          {t("setup.finish")}
        </Button>
      </form>
    </AuthLayout>
  );
}
