import type { Sport } from "@/api/types";
import { useI18n } from "@/i18n/I18nProvider";

export const SPORT_COLORS: Record<Sport, string> = {
  football: "var(--color-football)",
  basketball: "var(--color-basketball)",
  tennis: "var(--color-tennis)",
  padel: "var(--color-padel)",
  volleyball: "var(--color-volleyball)",
};

export function SportBadge({ sport }: { sport: Sport }) {
  const { label } = useI18n();
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-fg">
      <span className="size-2 rounded-full" style={{ backgroundColor: SPORT_COLORS[sport] }} aria-hidden="true" />
      {label("sport", sport)}
    </span>
  );
}
