import { createContext, useCallback, useContext, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";

import { ApiError } from "@/api/client";
import { authApi } from "@/api/endpoints/auth";
import { Button } from "@/components/Button/Button";
import { CodeInput } from "@/components/CodeInput/CodeInput";
import { Icon } from "@/components/Icon/Icon";
import { Modal } from "@/components/Modal/Modal";
import { useI18n } from "@/i18n/I18nProvider";
import { errorMessage } from "@/lib/errors";

interface StepUpContextValue {
  /** Run an action; if the API asks for a fresh authenticator code, ask for it and run it again. */
  withStepUp: <T>(action: () => Promise<T>) => Promise<T>;
}

const StepUpContext = createContext<StepUpContextValue | null>(null);

/** Closing the code prompt; dialogs show it as "enter a code to continue". */
class StepUpCancelled extends ApiError {
  constructor() {
    super(403, "step_up_required", "Step-up cancelled");
  }
}

export function StepUpProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<{ resolve: () => void; reject: (e: Error) => void } | null>(null);

  const ask = useCallback(
    () =>
      new Promise<void>((resolve, reject) => {
        pending.current = { resolve, reject };
        setCode("");
        setError(null);
        setOpen(true);
      }),
    [],
  );

  const withStepUp = useCallback(
    async <T,>(action: () => Promise<T>): Promise<T> => {
      try {
        return await action();
      } catch (err) {
        if (!(err instanceof ApiError) || err.code !== "step_up_required") throw err;
        await ask();
        return action();
      }
    },
    [ask],
  );

  const cancel = () => {
    setOpen(false);
    pending.current?.reject(new StepUpCancelled());
    pending.current = null;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (code.length !== 6 || busy) return;
    setBusy(true);
    setError(null);
    try {
      await authApi.stepUp(code);
      setOpen(false);
      pending.current?.resolve();
      pending.current = null;
    } catch (err) {
      setError(errorMessage(err, t));
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const value = useMemo(() => ({ withStepUp }), [withStepUp]);

  return (
    <StepUpContext.Provider value={value}>
      {children}
      <Modal open={open} onClose={cancel} title={t("stepUp.title")} size="sm">
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-xl bg-info-soft p-3 text-sm text-fg">
            <Icon name="shield" className="mt-0.5 shrink-0 text-accent" />
            <p>{t("stepUp.body")}</p>
          </div>
          <CodeInput label={t("login.code")} value={code} onChange={setCode} error={error ?? undefined} autoFocus />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={cancel} disabled={busy}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={busy} disabled={code.length !== 6}>
              {t("stepUp.confirm")}
            </Button>
          </div>
        </form>
      </Modal>
    </StepUpContext.Provider>
  );
}

export function useStepUp(): StepUpContextValue {
  const context = useContext(StepUpContext);
  if (!context) throw new Error("useStepUp must be used inside StepUpProvider");
  return context;
}
