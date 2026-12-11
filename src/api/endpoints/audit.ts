import { api, type Query } from "@/api/client";
import type { AuditEntry, Page } from "@/api/types";

export const auditApi = {
  list: (query: Query, signal?: AbortSignal) => api.get<Page<AuditEntry>>("/audit", query, signal),
};
