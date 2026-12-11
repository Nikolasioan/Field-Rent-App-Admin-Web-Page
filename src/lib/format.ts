import type { Locale } from "@/i18n/I18nProvider";

const tag = (locale: Locale) => (locale === "el" ? "el-GR" : "en-GB");

export function formatMoney(cents: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(tag(locale), { style: "currency", currency: currency.toUpperCase() }).format(
    cents / 100,
  );
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(tag(locale)).format(value);
}

/** Date and time; in the venue's time zone when given (bookings), otherwise the browser's. */
export function formatDateTime(iso: string | null | undefined, locale: Locale, timeZone?: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(tag(locale), { dateStyle: "medium", timeStyle: "short", hourCycle: "h23", timeZone }).format(
    new Date(iso),
  );
}

export function formatDate(iso: string | null | undefined, locale: Locale, timeZone?: string): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(tag(locale), { dateStyle: "medium", timeZone }).format(new Date(iso));
}

export function formatShortDay(isoDate: string, locale: Locale): string {
  return new Intl.DateTimeFormat(tag(locale), { day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}

export function formatTimeRange(startIso: string, endIso: string, locale: Locale, timeZone: string): string {
  const day = new Intl.DateTimeFormat(tag(locale), { weekday: "short", day: "numeric", month: "short", timeZone });
  const time = new Intl.DateTimeFormat(tag(locale), { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone });
  return `${day.format(new Date(startIso))} · ${time.format(new Date(startIso))}–${time.format(new Date(endIso))}`;
}

export function formatRelative(iso: string | null | undefined, locale: Locale, now = Date.now()): string {
  if (!iso) return "—";
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(tag(locale), { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(seconds, "second");
}

/** Change against the previous period, in whole percent; null when there's nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

/** "12.50" → 1250 cents; null for empty or invalid input. */
export function parseAmount(input: string): number | null {
  const normalized = input.trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  return Math.round(Number(normalized) * 100);
}
