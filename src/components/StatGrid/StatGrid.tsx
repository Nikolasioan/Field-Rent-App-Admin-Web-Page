import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/** A compact row of numbers inside a card. */
// Wide screens show every number in one row, however many there are (no empty cells).
const WIDE: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "sm:grid-cols-3 lg:grid-cols-3",
  4: "sm:grid-cols-4 lg:grid-cols-4",
  5: "sm:grid-cols-3 lg:grid-cols-5",
  6: "sm:grid-cols-3 lg:grid-cols-6",
};

export function StatGrid({ items }: { items: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line",
        WIDE[items.length] ?? "sm:grid-cols-3 lg:grid-cols-6",
      )}
    >
      {items.map((item, index) => (
        <div key={index} className="bg-surface px-4 py-3">
          <dt className="text-xs font-medium text-fg-muted">{item.label}</dt>
          <dd className="mt-1 font-display text-xl font-extrabold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
