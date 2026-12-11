import type { AdminRole } from "@/api/types";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

const ROLES: AdminRole[] = ["viewer", "support", "super_admin"];

/** The three roles as cards, each with what it allows. */
export function RolePicker({ value, onChange }: { value: AdminRole; onChange: (role: AdminRole) => void }) {
  const { t } = useI18n();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium">{t("admins.role")}</legend>
      {ROLES.map((role) => (
        <label
          key={role}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 transition-colors",
            value === role ? "bg-info-soft ring-accent" : "ring-line hover:bg-surface-muted",
          )}
        >
          <input
            type="radio"
            name="admin-role"
            value={role}
            checked={value === role}
            onChange={() => onChange(role)}
            className="mt-0.5 accent-[var(--accent)]"
          />
          <span>
            <span className="block text-sm font-semibold">{t(`role.${role}`)}</span>
            <span className="block text-xs text-fg-muted">{t(`admins.roleHelp.${role}`)}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
