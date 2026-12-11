import { api, type Query } from "@/api/client";
import type { BookingDetail, BookingItem, Page, PaymentItem } from "@/api/types";

const path = (id: string) => `/bookings/${encodeURIComponent(id)}`;

export const bookingsApi = {
  list: (query: Query, signal?: AbortSignal) => api.get<Page<BookingItem>>("/bookings", query, signal),
  get: (id: string, signal?: AbortSignal) => api.get<BookingDetail>(path(id), undefined, signal),
  cancel: (id: string, reason: string) => api.post<BookingDetail>(`${path(id)}/cancel`, { reason }),
  refund: (id: string, reason: string, amountCents: number | null) =>
    api.post<BookingDetail>(`${path(id)}/refund`, { reason, amount_cents: amountCents }),
  payments: (query: Query, signal?: AbortSignal) => api.get<Page<PaymentItem>>("/payments", query, signal),
};
