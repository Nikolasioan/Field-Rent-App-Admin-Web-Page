import { api, type Query } from "@/api/client";
import type { Page, UserDetail, UserItem } from "@/api/types";

const path = (id: string) => `/users/${encodeURIComponent(id)}`;

export const usersApi = {
  list: (query: Query, signal?: AbortSignal) => api.get<Page<UserItem>>("/users", query, signal),
  get: (id: string, signal?: AbortSignal) => api.get<UserDetail>(path(id), undefined, signal),
  suspend: (id: string, reason: string, notify: boolean) =>
    api.post<UserDetail>(`${path(id)}/suspend`, { reason, notify }),
  reinstate: (id: string, reason: string, notify: boolean) =>
    api.post<UserDetail>(`${path(id)}/reinstate`, { reason, notify }),
  signOut: (id: string, reason: string) => api.post<UserDetail>(`${path(id)}/sign-out`, { reason }),
};
