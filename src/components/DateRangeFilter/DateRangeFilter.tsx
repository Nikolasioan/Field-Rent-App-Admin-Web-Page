import { useState } from "react";

import { FilterSelect } from "@/components/FilterSelect/FilterSelect";
import { useI18n } from "@/i18n/I18nProvider";

type Preset = "" | "today" | "7" | "30" | "90" | "custom";

function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return isoDay(date);
}

function presetOf(from: string, to: string): Preset {
  if (!from && !to) return "";
  const today = isoDay(new Date());
  if (to === today) {
    if (from === today) return "today";
    for (const days of ["7", "30", "90"] as const) if (from === daysAgo(Number(days) - 1)) return days;
  }
  return "custom";
}

interface DateRangeFilterProps {
  label: string;
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  /** Bookings can be in the future; payments and the audit log can't. */
  future?: boolean;
}

/** Common ranges in one click, or two dates. */
export function DateRangeFilter({ label, from, to, onChange, future = false }: DateRangeFilterProps) {
  const { t } = useI18n();
  const derived = presetOf(from, to);
  const [customOpen, setCustomOpen] = useState(derived === "custom");
  const preset: Preset = customOpen ? "custom" : derived;

  const choose = (value: string) => {
    const next = value as Preset;
    setCustomOpen(next === "custom");
    if (next === "") onChange("", "");
    else if (next === "today") onChange(daysAgo(0), daysAgo(0));
    else if (next !== "custom") onChange(daysAgo(Number(next) - 1), daysAgo(0));
  };

  const dateInput =
    "h-9 rounded-full bg-surface px-3 text-sm ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <FilterSelect
        label={label}
        value={preset}
        onChange={choose}
        options={[
          { value: "", label: t("range.any") },
          { value: "today", label: t("range.today") },
          { value: "7", label: t("range.last", { days: 7 }) },
          { value: "30", label: t("range.last", { days: 30 }) },
          { value: "90", label: t("range.last", { days: 90 }) },
          { value: "custom", label: t("range.custom") },
        ]}
      />
      {preset === "custom" && (
        <>
          <input
            type="date"
            aria-label={t("common.from")}
            value={from}
            max={to || (future ? undefined : daysAgo(0))}
            onChange={(event) => onChange(event.target.value, to)}
            className={dateInput}
          />
          <span className="text-fg-subtle">–</span>
          <input
            type="date"
            aria-label={t("common.to")}
            value={to}
            min={from || undefined}
            max={future ? undefined : daysAgo(0)}
            onChange={(event) => onChange(from, event.target.value)}
            className={dateInput}
          />
        </>
      )}
    </div>
  );
}
