import type { ReactNode } from "react";

import { Logo } from "@/components/Logo/Logo";
import { useI18n } from "@/i18n/I18nProvider";

/** Sign-in and setup: the brand panel on the left, the form on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="grid min-h-full lg:grid-cols-[1.1fr_1fr]">
      <div className="chalk-lines hidden flex-col justify-between p-12 lg:flex">
        <Logo className="relative z-10" />
        <div className="relative z-10 max-w-md">
          <p className="font-display text-4xl font-extrabold leading-tight text-white">{t("app.tagline")}</p>
          <p className="mt-4 flex items-center gap-2 text-sm text-turf">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10zM9 12l2 2 4-4" />
            </svg>
            {t("login.secureNote")}
          </p>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="chalk-lines px-6 py-5 lg:hidden">
          <Logo className="relative z-10" />
        </div>
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </div>
    </div>
  );
}
