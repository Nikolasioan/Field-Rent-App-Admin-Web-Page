import { api, type Query } from "@/api/client";
import type { Page, Review } from "@/api/types";

const path = (id: string) => `/reviews/${encodeURIComponent(id)}`;

export const reviewsApi = {
  list: (query: Query, signal?: AbortSignal) => api.get<Page<Review>>("/reviews", query, signal),
  remove: (id: string, reason: string, notify: boolean) => api.post<void>(`${path(id)}/remove`, { reason, notify }),
  removeReply: (id: string, reason: string, notify: boolean) =>
    api.post<Review>(`${path(id)}/remove-reply`, { reason, notify }),
};
