import type { Growth } from "@/api/types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatNumber, formatShortDay } from "@/lib/format";

/** Weekly sign-up cohorts and the share of each that came back in later weeks. */
export function RetentionTable({ cohorts }: { cohorts: Growth["retention"] }) {
  const { t, locale } = useI18n();
  const columns = Math.max(0, ...cohorts.map((cohort) => cohort.weeks.length));
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1 text-sm">
        <thead>
          <tr className="text-xs text-fg-subtle">
            <th scope="col" className="text-left font-medium">
              {t("growth.cohort")}
            </th>
            <th scope="col" className="text-right font-medium">
              {t("growth.people")}
            </th>
            {Array.from({ length: columns }, (_, i) => (
              <th key={i} scope="col" className="min-w-12 font-medium">
                {t("growth.week", { n: i + 1 })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohorts.map((cohort) => (
            <tr key={cohort.week_start}>
              <th scope="row" className="whitespace-nowrap pr-2 text-left font-medium text-fg-muted">
                {formatShortDay(cohort.week_start, locale)}
              </th>
              <td className="pr-2 text-right tabular-nums">{formatNumber(cohort.users, locale)}</td>
              {Array.from({ length: columns }, (_, i) => {
                const value = cohort.weeks[i];
                if (value === undefined || cohort.users === 0) return <td key={i} />;
                return (
                  <td
                    key={i}
                    className="h-8 rounded-md text-center text-xs font-semibold tabular-nums"
                    style={{
                      background: `color-mix(in srgb, var(--color-pitch) ${Math.round(8 + value * 0.9)}%, transparent)`,
                      color: value >= 45 ? "white" : undefined,
                    }}
                  >
                    {value}%
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
