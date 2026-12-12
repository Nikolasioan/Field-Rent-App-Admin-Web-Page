import { api, type Query } from "@/api/client";
import type { LeagueDetail, LeagueItem, Page } from "@/api/types";

const path = (id: string) => `/leagues/${encodeURIComponent(id)}`;

export const leaguesApi = {
  list: (query: Query, signal?: AbortSignal) => api.get<Page<LeagueItem>>("/leagues", query, signal),
  get: (id: string, signal?: AbortSignal) => api.get<LeagueDetail>(path(id), undefined, signal),
  remove: (id: string, reason: string, notify: boolean) => api.post<void>(`${path(id)}/remove`, { reason, notify }),
};
