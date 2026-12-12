import type { ReactNode } from "react";
import { Link } from "react-router";

import { Icon } from "@/components/Icon/Icon";

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  back?: { to: string; label: string };
  meta?: ReactNode;
  /** An avatar or logo before the title (a person's or venue's page). */
  leading?: ReactNode;
}

export function PageHeader({ title, subtitle, actions, back, meta, leading }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-fg-muted hover:text-fg">
            <Icon name="chevronLeft" size={16} />
            {back.label}
          </Link>
        )}
        <div className="flex items-center gap-4">
          {leading}
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-fg md:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 truncate text-sm text-fg-muted">{subtitle}</p>}
          </div>
        </div>
        {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
