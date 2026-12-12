import { api } from "@/api/client";
import type { Growth } from "@/api/types";

export const growthApi = {
  get: (days: number, signal?: AbortSignal) => api.get<Growth>("/growth", { days }, signal),
};
