import { NavLink } from "react-router";

import { useSession } from "@/auth/SessionProvider";
import { Avatar } from "@/components/Avatar/Avatar";
import { Icon } from "@/components/Icon/Icon";
import { Logo } from "@/components/Logo/Logo";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

import { NAVIGATION } from "./navigation";
import { Preferences } from "./Preferences";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const { session, can, signOut } = useSession();
  if (!session) return null;

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    cn(
      "relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-white/10 text-white before:absolute before:inset-y-1.5 before:-left-3 before:w-1 before:rounded-r-full before:bg-volt"
        : "text-white/65 hover:bg-white/5 hover:text-white",
    );

  return (
    <div className="flex h-full flex-col bg-night-deep text-white">
      <div className="px-5 pb-6 pt-5">
        <Logo />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label={t("nav.menu")}>
        {NAVIGATION.map((group) => {
          const items = group.items.filter((item) => can(item.permission));
          if (items.length === 0) return null;
          return (
            <div key={group.label} className="mb-5">
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/35">{t(group.label)}</p>
              <ul className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.to === "/"} className={linkClasses} onClick={onNavigate}>
                      {({ isActive }) => (
                        <>
                          <Icon name={item.icon} size={18} className={isActive ? "text-volt" : "text-white/50"} />
                          {t(item.label)}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Preferences />
        <div className="flex items-center gap-1">
          <NavLink
            to="/account"
            onClick={onNavigate}
            className={({ isActive }) =>
              cn("flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 hover:bg-white/5", isActive && "bg-white/10")
            }
          >
            <Avatar name={session.admin.full_name} size="sm" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{session.admin.full_name}</span>
              <span className="block truncate text-xs text-white/50">{t(`role.${session.admin.role}`)}</span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={() => void signOut()}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-white/60 hover:bg-white/5 hover:text-white"
            aria-label={t("nav.signOut")}
            title={t("nav.signOut")}
          >
            <Icon name="logout" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
