import { api } from "@/api/client";
import type { AdminRole, SetupLink, TeamMember } from "@/api/types";

const path = (id: string) => `/admins/${encodeURIComponent(id)}`;

export const teamApi = {
  list: () => api.get<TeamMember[]>("/admins"),
  invite: (email: string, fullName: string, role: AdminRole) =>
    api.post<SetupLink>("/admins", { email, full_name: fullName, role }),
  changeRole: (id: string, role: AdminRole, reason: string) =>
    api.post<TeamMember>(`${path(id)}/role`, { role, reason }),
  deactivate: (id: string, reason: string) => api.post<TeamMember>(`${path(id)}/deactivate`, { reason }),
  reactivate: (id: string, reason: string) => api.post<TeamMember>(`${path(id)}/reactivate`, { reason }),
  resetSignIn: (id: string, reason: string) => api.post<SetupLink>(`${path(id)}/reset-sign-in`, { reason }),
};
