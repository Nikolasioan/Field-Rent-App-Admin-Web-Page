import { useI18n } from "@/i18n/I18nProvider";

interface HeatmapProps {
  cells: { weekday: number; hour: number; bookings: number }[];
  ariaLabel: string;
}

const HOURS = Array.from({ length: 17 }, (_, i) => i + 7); // 07:00–23:00

/** Bookings by weekday and start hour: darker is busier. */
export function Heatmap({ cells, ariaLabel }: HeatmapProps) {
  const { locale, t } = useI18n();
  const max = Math.max(1, ...cells.map((c) => c.bookings));
  const lookup = new Map(cells.map((c) => [`${c.weekday}-${c.hour}`, c.bookings]));
  const dayName = (weekday: number) =>
    new Intl.DateTimeFormat(locale === "el" ? "el-GR" : "en-GB", { weekday: "short", timeZone: "UTC" }).format(
      new Date(Date.UTC(2024, 0, 1 + weekday)), // 1 Jan 2024 was a Monday
    );

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1 text-xs" aria-label={ariaLabel}>
        <thead>
          <tr>
            <th />
            {HOURS.map((hour) => (
              <th key={hour} scope="col" className="font-normal text-fg-subtle">
                {hour % 2 === 1 ? String(hour).padStart(2, "0") : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 7 }, (_, weekday) => (
            <tr key={weekday}>
              <th scope="row" className="pr-2 text-left font-medium text-fg-muted">
                {dayName(weekday)}
              </th>
              {HOURS.map((hour) => {
                const value = lookup.get(`${weekday}-${hour}`) ?? 0;
                const strength = value / max;
                return (
                  <td
                    key={hour}
                    title={t("growth.peakCell", { day: dayName(weekday), hour: `${String(hour).padStart(2, "0")}:00`, n: value })}
                    className="h-7 min-w-5 rounded-md"
                    style={{
                      background:
                        value === 0
                          ? "var(--surface-muted)"
                          : `color-mix(in srgb, var(--color-pitch) ${Math.round(15 + strength * 85)}%, transparent)`,
                    }}
                  >
                    <span className="sr-only">{value}</span>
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
