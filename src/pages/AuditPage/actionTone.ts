import type { Tone } from "@/components/Badge/Badge";

/** Failures and removals stand out when scanning the log. */
export function actionTone(action: string): Tone {
  if (/failed|locked/.test(action)) return "danger";
  if (/suspended|removed|cancelled|deactivated|reset/.test(action)) return "warning";
  if (action.startsWith("auth.") || action.startsWith("account.")) return "neutral";
  return "info";
}
