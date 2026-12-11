import type { Permission } from "@/api/types";
import type { IconName } from "@/components/Icon/Icon";
import type { MessageKey } from "@/i18n/en";

export interface NavItem {
  to: string;
  label: MessageKey;
  icon: IconName;
  permission: Permission;
}

export interface NavGroup {
  label: MessageKey;
  items: NavItem[];
}

/** The sidebar. Items the signed-in role can't use aren't shown (the API refuses them anyway). */
export const NAVIGATION: NavGroup[] = [
  {
    label: "nav.overview",
    items: [
      { to: "/", label: "nav.dashboard", icon: "dashboard", permission: "view" },
      { to: "/growth", label: "nav.growth", icon: "growth", permission: "view" },
    ],
  },
  {
    label: "nav.people",
    items: [
      { to: "/users", label: "nav.users", icon: "users", permission: "view" },
      { to: "/venues", label: "nav.venues", icon: "venue", permission: "view" },
    ],
  },
  {
    label: "nav.money",
    items: [
      { to: "/bookings", label: "nav.bookings", icon: "calendar", permission: "view" },
      { to: "/payments", label: "nav.payments", icon: "card", permission: "view" },
    ],
  },
  {
    label: "nav.content",
    items: [
      { to: "/reviews", label: "nav.reviews", icon: "star", permission: "view" },
      { to: "/leagues", label: "nav.leagues", icon: "trophy", permission: "view" },
    ],
  },
  {
    label: "nav.security",
    items: [
      { to: "/audit", label: "nav.audit", icon: "log", permission: "view_audit" },
      { to: "/admins", label: "nav.admins", icon: "shield", permission: "manage_admins" },
    ],
  },
];
