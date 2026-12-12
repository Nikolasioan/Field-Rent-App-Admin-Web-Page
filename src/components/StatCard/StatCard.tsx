import type { ReactNode } from "react";

import { Icon } from "@/components/Icon/Icon";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { percentChange } from "@/lib/format";

interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  /** Compare with the previous period. */
  change?: { current: number; previous: number; days: number; higherIsBetter?: boolean };
  footnote?: ReactNode;
}

export function StatCard({ label, value, change, footnote }: StatCardProps) {
  const { t } = useI18n();
  const delta = change ? percentChange(change.current, change.previous) : null;
  const good = delta === null || delta === 0 ? null : (delta > 0) === (change?.higherIsBetter ?? true);
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-2xl bg-surface p-4 ring-1 ring-line sm:p-5">
      <p className="text-sm font-medium text-fg-muted">{label}</p>
      <p className="truncate font-display text-2xl font-extrabold tracking-tight tabular-nums text-fg sm:text-3xl">{value}</p>
      {change && (
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-fg-subtle">
          {delta !== null && delta !== 0 && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
                good ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
              )}
            >
              <Icon name={delta > 0 ? "arrowUp" : "arrowDown"} size={12} />
              {Math.abs(delta)}%
            </span>
          )}
          {delta === null && <span className="rounded-full bg-success-soft px-1.5 py-0.5 font-semibold text-success">new</span>}
          {t("common.vsPrevious", { days: change.days })}
        </p>
      )}
      {footnote && <p className="text-xs text-fg-subtle">{footnote}</p>}
    </div>
  );
}
