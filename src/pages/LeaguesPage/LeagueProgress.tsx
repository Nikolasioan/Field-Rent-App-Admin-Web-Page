import { useI18n } from "@/i18n/I18nProvider";

export function LeagueProgress({ done, total }: { done: number; total: number }) {
  const { t } = useI18n();
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="w-32">
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
        <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1 text-xs text-fg-muted">{t("leagues.played", { done, total })}</p>
    </div>
  );
}
