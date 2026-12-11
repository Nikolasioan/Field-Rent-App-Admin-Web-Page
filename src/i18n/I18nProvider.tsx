import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { el } from "./el";
import { en, type MessageKey, type Messages } from "./en";

export type Locale = "en" | "el";
type Vars = Record<string, string | number>;

const DICTIONARIES: Record<Locale, Messages> = { en, el };
const STORAGE_KEY = "sportspot-admin.locale";

interface I18n {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Vars) => string;
  /** A translated label for a value from the API ("sport.padel"), or the raw value if unknown. */
  label: (prefix: string, value: string) => string;
}

const I18nContext = createContext<I18n | null>(null);

function initialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "el") return saved;
  return navigator.language.toLowerCase().startsWith("el") ? "el" : "en";
}

export function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLocaleState(next);
  }, []);

  const value = useMemo<I18n>(() => {
    const dict = DICTIONARIES[locale];
    const t = (key: MessageKey, vars?: Vars) => interpolate(dict[key] ?? en[key] ?? key, vars);
    const label = (prefix: string, value: string) => {
      const key = `${prefix}.${value}` as MessageKey;
      return key in dict ? t(key) : value;
    };
    return { locale, setLocale, t, label };
  }, [locale, setLocale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside I18nProvider");
  return context;
}
