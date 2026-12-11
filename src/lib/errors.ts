import { ApiError } from "@/api/client";
import type { MessageKey } from "@/i18n/en";
import { en } from "@/i18n/en";

/** A translated message for an error: the API's code when we know it, its message otherwise. */
export function errorMessage(error: unknown, t: (key: MessageKey) => string): string {
  if (error instanceof ApiError) {
    const key = `error.${error.code}` as MessageKey;
    if (key in en) return t(key);
    return error.message || t("common.error");
  }
  return t("common.error");
}
