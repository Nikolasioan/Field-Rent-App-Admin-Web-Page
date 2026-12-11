import { Icon, type IconName } from "@/components/Icon/Icon";
import { useI18n, type Locale } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { useTheme, type ThemeChoice } from "@/theme/ThemeProvider";

const THEMES: { value: ThemeChoice; icon: IconName; label: "theme.light" | "theme.dark" | "theme.system" }[] = [
  { value: "light", icon: "sun", label: "theme.light" },
  { value: "dark", icon: "moon", label: "theme.dark" },
  { value: "system", icon: "monitor", label: "theme.system" },
];

const LOCALES: { value: Locale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "el", label: "ΕΛ" },
];

const pill = (active: boolean) =>
  cn(
    "grid h-7 min-w-7 place-items-center rounded-md px-1.5 text-xs font-semibold transition-colors",
    active ? "bg-white/15 text-white" : "text-white/55 hover:text-white",
  );

/** Theme and language, at the bottom of the sidebar. */
export function Preferences() {
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  return (
    <div className="mb-2 flex items-center justify-between gap-2 px-2">
      <div role="radiogroup" aria-label={t("theme.label")} className="flex rounded-lg bg-white/6 p-0.5">
        {THEMES.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={theme === option.value}
            title={t(option.label)}
            aria-label={t(option.label)}
            onClick={() => setTheme(option.value)}
            className={pill(theme === option.value)}
          >
            <Icon name={option.icon} size={15} />
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label={t("language.label")} className="flex rounded-lg bg-white/6 p-0.5">
        {LOCALES.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={locale === option.value}
            onClick={() => setLocale(option.value)}
            className={pill(locale === option.value)}
            lang={option.value}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
