import type { ReactNode } from "react";

import { Icon } from "@/components/Icon/Icon";
import { useI18n } from "@/i18n/I18nProvider";

export interface Chip {
  key: string;
  label: ReactNode;
  onRemove: () => void;
}

/** Filters that came from another page ("Venue: Glyfada Padel Club"), each removable. */
export function FilterChips({ chips }: { chips: Chip[] }) {
  const { t } = useI18n();
  if (chips.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <span className="inline-flex h-8 items-center gap-1 rounded-full bg-night pl-3 pr-1 text-sm text-white dark:bg-surface-muted dark:text-fg">
            {chip.label}
            <button
              type="button"
              onClick={chip.onRemove}
              className="grid size-6 place-items-center rounded-full hover:bg-white/15"
              aria-label={t("common.removeFilter")}
            >
              <Icon name="close" size={14} />
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
}
