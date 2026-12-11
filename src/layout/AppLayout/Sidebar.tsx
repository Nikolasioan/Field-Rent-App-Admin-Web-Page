import { NavLink } from "react-router";

import { useSession } from "@/auth/SessionProvider";
import { Icon } from "@/components/Icon/Icon";
import { Logo } from "@/components/Logo/Logo";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";

import { NAVIGATION } from "./navigation";
import { Preferences } from "./Preferences";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const { session, can, signOut } = useSession();
  if (!session) return null;

  const linkClasses = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
      isActive ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/6 hover:text-white",
    );

  return (
    <div className="chalk-lines flex h-full flex-col text-white">
      <div className="relative z-10 px-5 pb-4 pt-6">
        <Logo />
      </div>

      <nav className="relative z-10 flex-1 overflow-y-auto px-3 pb-4" aria-label={t("nav.menu")}>
        {NAVIGATION.map((group) => {
          const items = group.items.filter((item) => can(item.permission));
          if (items.length === 0) return null;
          return (
            <div key={group.label} className="mt-4 first:mt-0">
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-turf/70">{t(group.label)}</p>
              <ul className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.to === "/"} className={linkClasses} onClick={onNavigate}>
                      {({ isActive }) => (
                        <>
                          <Icon name={item.icon} size={18} className={isActive ? "text-volt" : ""} />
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

      <div className="relative z-10 border-t border-white/10 p-3">
        <Preferences />
        <NavLink to="/account" className={linkClasses} onClick={onNavigate}>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-volt text-xs font-bold text-night">
            {initials(session.admin.full_name)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{session.admin.full_name}</span>
            <span className="block truncate text-xs text-white/60">{t(`role.${session.admin.role}`)}</span>
          </span>
        </NavLink>
        <button
          type="button"
          onClick={() => void signOut()}
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/70 hover:bg-white/6 hover:text-white"
        >
          <Icon name="logout" size={18} />
          {t("nav.signOut")}
        </button>
      </div>
    </div>
  );
}
