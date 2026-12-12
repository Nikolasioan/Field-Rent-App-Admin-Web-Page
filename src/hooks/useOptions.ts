import type { Option } from "@/components/Select/Select";
import { useI18n } from "@/i18n/I18nProvider";

/** Select options for API values, translated with their label prefix, with an "All" choice first. */
export function useOptions() {
  const { t, label } = useI18n();
  return (prefix: string, values: readonly string[], all = true): Option[] => [
    ...(all ? [{ value: "", label: t("common.all") }] : []),
    ...values.map((value) => ({ value, label: label(prefix, value) })),
  ];
}

export const SPORTS = ["football", "basketball", "tennis", "padel", "volleyball"] as const;
