import { Link } from "react-router";

import type { Dashboard } from "@/api/types";
import { Icon, type IconName } from "@/components/Icon/Icon";
import type { MessageKey } from "@/i18n/en";
import { useI18n } from "@/i18n/I18nProvider";
import { formatNumber } from "@/lib/format";

interface Item {
  key: keyof Dashboard["attention"];
  label: MessageKey;
  icon: IconName;
  to: string;
}

const ITEMS: Item[] = [
  { key: "venues_to_check", label: "dashboard.venuesToCheck", icon: "venue", to: "/venues?status=to_check" },
  { key: "low_reviews_7d", label: "dashboard.lowReviews", icon: "star", to: "/reviews?rating_max=2" },
  { key: "failed_payments_7d", label: "dashboard.failedThisWeek", icon: "card", to: "/payments?state=failed" },
  { key: "suspended_users", label: "dashboard.suspendedUsers", icon: "users", to: "/users?status=suspended" },
];

/** Work waiting for the team, each a shortcut to the filtered list. */
export function AttentionList({ attention }: { attention: Dashboard["attention"] }) {
  const { t, locale } = useI18n();
  const open = ITEMS.filter((item) => attention[item.key] > 0);

  if (open.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-success-soft text-success">
          <Icon name="check" size={24} />
        </span>
        <p className="text-sm text-fg-muted">{t("dashboard.allClear")}</p>
      </div>
    );
  }

  return (
    <ul className="-mx-2 flex flex-col">
      {ITEMS.map((item) => {
        const count = attention[item.key];
        return (
          <li key={item.key}>
            <Link to={item.to} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-surface-muted">
              <span
                className={
                  count > 0
                    ? "grid size-9 place-items-center rounded-xl bg-warning-soft text-warning"
                    : "grid size-9 place-items-center rounded-xl bg-surface-muted text-fg-subtle"
                }
              >
                <Icon name={item.icon} size={18} />
              </span>
              <span className="flex-1 text-sm">{t(item.label)}</span>
              <span className="font-display text-lg font-extrabold tabular-nums">{formatNumber(count, locale)}</span>
              <Icon name="chevronRight" size={16} className="text-fg-subtle" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
