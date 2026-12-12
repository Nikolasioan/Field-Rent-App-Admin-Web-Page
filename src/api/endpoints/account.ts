import { api } from "@/api/client";
import type { BrowserSession, RecoveryCodes } from "@/api/types";

export const accountApi = {
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post<void>("/account/password", { current_password: currentPassword, new_password: newPassword }),
  sessions: () => api.get<BrowserSession[]>("/account/sessions"),
  endSession: (id: string) => api.delete<void>(`/account/sessions/${encodeURIComponent(id)}`),
  renewRecoveryCodes: () => api.post<RecoveryCodes>("/account/recovery-codes"),
};
