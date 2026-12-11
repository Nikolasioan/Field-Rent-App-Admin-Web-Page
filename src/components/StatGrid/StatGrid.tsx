import type { ReactNode } from "react";

/** A compact row of numbers inside a card. */
export function StatGrid({ items }: { items: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line sm:grid-cols-3 lg:grid-cols-6">
      {items.map((item, index) => (
        <div key={index} className="bg-surface px-4 py-3">
          <dt className="text-xs font-medium text-fg-muted">{item.label}</dt>
          <dd className="mt-1 font-display text-xl font-extrabold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
