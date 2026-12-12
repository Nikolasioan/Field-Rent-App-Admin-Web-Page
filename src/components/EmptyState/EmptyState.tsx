import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/Icon/Icon";

export function EmptyState({ icon = "info", title, children }: { icon?: IconName; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-surface-muted text-fg-subtle">
        <Icon name={icon} size={24} />
      </span>
      <p className="font-medium text-fg">{title}</p>
      {children && <div className="text-sm text-fg-muted">{children}</div>}
    </div>
  );
}
