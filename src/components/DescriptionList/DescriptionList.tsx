import type { ReactNode } from "react";

export interface DescriptionItem {
  label: ReactNode;
  value: ReactNode;
}

export function DescriptionList({ items }: { items: DescriptionItem[] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map((item, index) => (
        <div key={index} className="min-w-0">
          <dt className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{item.label}</dt>
          <dd className="mt-1 break-words text-sm text-fg">{item.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
