import { api, type Query } from "@/api/client";
import type { Page, VenueDetail, VenueItem } from "@/api/types";

const path = (id: string) => `/venues/${encodeURIComponent(id)}`;

export const venuesApi = {
  list: (query: Query, signal?: AbortSignal) => api.get<Page<VenueItem>>("/venues", query, signal),
  get: (id: string, signal?: AbortSignal) => api.get<VenueDetail>(path(id), undefined, signal),
  markChecked: (id: string, note?: string) => api.post<VenueDetail>(`${path(id)}/checked`, note ? { note } : {}),
  suspend: (id: string, body: { reason: string; cancel_upcoming_bookings: boolean; notify: boolean }) =>
    api.post<VenueDetail>(`${path(id)}/suspend`, body),
  reinstate: (id: string, body: { reason: string; make_visible: boolean; notify: boolean }) =>
    api.post<VenueDetail>(`${path(id)}/reinstate`, body),
};
