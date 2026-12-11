import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/Icon/Icon";
import { cn } from "@/lib/cn";

const TONES = {
  danger: { box: "bg-danger-soft text-danger", icon: "alert" },
  warning: { box: "bg-warning-soft text-warning", icon: "alert" },
  info: { box: "bg-info-soft text-fg", icon: "info" },
} satisfies Record<string, { box: string; icon: IconName }>;

/** A notice at the top of a page: a suspension, a deleted account, work in a queue. */
export function Banner({
  tone,
  title,
  children,
  action,
}: {
  tone: keyof typeof TONES;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const style = TONES[tone];
  return (
    <div className={cn("mb-6 flex flex-wrap items-start gap-3 rounded-2xl px-4 py-3", style.box)} role="status">
      <Icon name={style.icon} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        {children && <div className="mt-0.5 text-sm text-fg">{children}</div>}
      </div>
      {action}
    </div>
  );
}
