import { api } from "@/api/client";
import type { AdminSession, Challenge, RecoveryCodes, SetupStart } from "@/api/types";

export const authApi = {
  login: (email: string, password: string) => api.post<Challenge>("/auth/login", { email, password }),
  verify: (challengeToken: string, code: string) =>
    api.post<AdminSession>("/auth/verify", { challenge_token: challengeToken, code }),
  session: () => api.get<AdminSession>("/auth/session"),
  logout: () => api.post<void>("/auth/logout"),
  stepUp: (code: string) => api.post<{ elevated_until: string }>("/auth/step-up", { code }),
  setupStart: (token: string) => api.post<SetupStart>("/auth/setup/start", { token }),
  setupComplete: (token: string, password: string, code: string) =>
    api.post<RecoveryCodes>("/auth/setup/complete", { token, password, code }),
};
