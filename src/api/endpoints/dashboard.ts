import { api } from "@/api/client";
import type { Dashboard } from "@/api/types";

export const dashboardApi = {
  get: (days: number, signal?: AbortSignal) => api.get<Dashboard>("/dashboard", { days }, signal),
};
