/**
 * The Growth page's numbers for the preview, worked out from the sample data the same way the
 * backend does. Which days each person opened the app is simulated (from a fixed seed), since the
 * sample data only has sign-ups and bookings.
 */
import type { Growth } from "@/api/types";

import { bookings, NOW, users, venues } from "./data";

const DAY = 86_400_000;

let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const dayKey = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const dayOf = (iso: string) => dayKey(new Date(iso).getTime());
const startOfDay = (ms: number) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
const TODAY = startOfDay(NOW);
const daysBefore = (n: number) => dayKey(TODAY - n * DAY + DAY / 2);
const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** user id → the days they used the app. */
const activity = new Map<string, Set<string>>();
for (const user of users) {
  if (user.status === "deleted") continue;
  const days = new Set<string>([dayOf(user.created_at)]);
  const joined = startOfDay(new Date(user.created_at).getTime());
  // Keen people come back often; most fade over the first weeks.
  const keenness = user.role === "owner" ? 0.55 : random() < 0.35 ? 0.4 : 0.08;
  for (let t = joined + DAY; t <= TODAY; t += DAY) {
    const weeks = (t - joined) / (7 * DAY);
    if (random() < keenness * Math.max(0.25, 1 - weeks / 10)) days.add(dayKey(t));
  }
  activity.set(user.id, days);
}
for (const booking of bookings) {
  if (booking.user_id && booking.source === "app") activity.get(booking.user_id)?.add(dayOf(booking.created_at));
}

export function growth(days: number): Growth {
  const first = daysBefore(days - 1);
  const today = daysBefore(0);
  const yesterday = daysBefore(1);
  const alive = users.filter((u) => u.status !== "deleted");
  const counted = bookings.filter((b) => b.status !== "expired");
  const confirmed = bookings.filter((b) => b.status === "confirmed");
  const inPeriod = (day: string) => day >= first && day <= today;

  const firstBookingDay = new Map<string, string>();
  for (const b of [...confirmed].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    if (b.user_id && !firstBookingDay.has(b.user_id)) firstBookingDay.set(b.user_id, dayOf(b.created_at));
  }

  const activeOn = (day: string) => alive.filter((u) => activity.get(u.id)?.has(day));
  const dayNumbers = (day: string) => {
    const made = confirmed.filter((b) => dayOf(b.created_at) === day);
    return {
      signed_up: alive.filter((u) => dayOf(u.created_at) === day).length,
      active_users: activeOn(day).length,
      returning_users: activeOn(day).filter((u) => dayOf(u.created_at) < day).length,
      bookings: made.length,
      booked_value_cents: made.reduce((s, b) => s + b.price_cents, 0),
      first_bookings: [...firstBookingDay.values()].filter((d) => d === day).length,
    };
  };

  const activeBetween = (from: string) => alive.filter((u) => [...(activity.get(u.id) ?? [])].some((d) => d >= from && d <= today)).length;
  const last30 = Array.from({ length: 30 }, (_, i) => activeOn(daysBefore(i)).length);
  const monthly = activeBetween(daysBefore(29));

  const players = alive.filter((u) => u.role === "player");
  const cohort = players.filter((u) => inPeriod(dayOf(u.created_at)) && dayOf(u.created_at) <= daysBefore(7));
  const activated = cohort.filter((u) => {
    const firstBooking = firstBookingDay.get(u.id);
    return firstBooking !== undefined && new Date(firstBooking).getTime() - new Date(dayOf(u.created_at)).getTime() < 7 * DAY;
  });

  const signedUpInPeriod = alive.filter((u) => inPeriod(dayOf(u.created_at)));
  const methods = (["email", "google", "facebook"] as const).map((method) => ({
    method,
    users: signedUpInPeriod.filter((u) => (method === "email" ? !u.providers.some((p) => p !== "email") : u.providers.includes(method)))
      .length,
  }));

  // Weekly cohorts, Monday to Sunday.
  const monday = (ms: number) => {
    const d = new Date(startOfDay(ms));
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getTime();
  };
  const thisWeek = monday(NOW);
  const retention = Array.from({ length: 8 }, (_, i) => {
    const start = thisWeek - (7 - i) * 7 * DAY;
    const people = alive.filter((u) => monday(new Date(u.created_at).getTime()) === start);
    const started = 7 - i;
    return {
      week_start: dayKey(start + DAY / 2),
      users: people.length,
      weeks: Array.from({ length: started }, (_, k) => {
        const from = dayKey(start + (k + 1) * 7 * DAY + DAY / 2);
        const to = dayKey(start + (k + 2) * 7 * DAY - DAY / 2);
        return pct(people.filter((u) => [...(activity.get(u.id) ?? [])].some((d) => d >= from && d <= to)).length, people.length);
      }),
    };
  });

  const appBookings = confirmed.filter((b) => b.user_id && b.source === "app" && inPeriod(dayOf(b.created_at)));
  const perUser = new Map<string, number>();
  for (const b of appBookings) perUser.set(b.user_id!, (perUser.get(b.user_id!) ?? 0) + 1);
  const bookers = perUser.size;
  const repeat = [...perUser.values()].filter((n) => n >= 2).length;
  const returning = [...perUser.keys()].filter((id) => (firstBookingDay.get(id) ?? today) < first).length;

  const periodBookings = counted.filter((b) => inPeriod(dayOf(b.created_at)));
  const started = periodBookings.filter((b) => b.status === "confirmed" && new Date(b.start_at).getTime() <= NOW);
  const by = (who: string) => periodBookings.filter((b) => b.cancelled_by === who).length;
  const periodConfirmed = periodBookings.filter((b) => b.status === "confirmed");

  const peak = new Map<string, number>();
  for (const b of periodConfirmed) {
    const start = new Date(b.start_at);
    const key = `${(start.getDay() + 6) % 7}-${start.getHours()}`;
    peak.set(key, (peak.get(key) ?? 0) + 1);
  }

  const cities = new Map<string, { venues: number; bookings: number; booked_value_cents: number }>();
  for (const venue of venues) {
    const entry = cities.get(venue.city) ?? { venues: 0, bookings: 0, booked_value_cents: 0 };
    if (venue.is_active && !venue.is_suspended) entry.venues += 1;
    for (const b of periodConfirmed.filter((x) => x.company_id === venue.id)) {
      entry.bookings += 1;
      entry.booked_value_cents += b.price_cents;
    }
    cities.set(venue.city, entry);
  }

  return {
    days,
    timezone: "Europe/Athens",
    currency: "eur",
    today: dayNumbers(today),
    yesterday: dayNumbers(yesterday),
    active: {
      daily: last30[0] ?? 0,
      weekly: activeBetween(daysBefore(6)),
      monthly,
      stickiness_percent: pct(last30.reduce((s, n) => s + n, 0) / 30, monthly),
    },
    activity: Array.from({ length: days }, (_, i) => {
      const day = daysBefore(days - 1 - i);
      const numbers = dayNumbers(day);
      return { day, new_users: numbers.signed_up, returning_users: numbers.returning_users };
    }),
    activation: { signed_up: cohort.length, booked_in_first_week: activated.length, percent: pct(activated.length, cohort.length) },
    sign_up_methods: methods,
    retention,
    bookers: {
      bookers,
      repeat_bookers: repeat,
      repeat_percent: pct(repeat, bookers),
      returning_bookers: returning,
      bookings_per_booker: bookers ? Math.round((appBookings.length / bookers) * 10) / 10 : 0,
    },
    health: {
      bookings: periodBookings.length,
      cancelled_by_player: by("player"),
      cancelled_by_venue: by("company"),
      cancelled_by_platform: by("system"),
      cancellation_percent: pct(periodBookings.filter((b) => b.status === "cancelled").length, periodBookings.length),
      no_show_percent: pct(started.filter((b) => b.no_show).length, started.length),
      venues_with_bookings: new Set(
        periodConfirmed
          .filter((b) => venues.some((v) => v.id === b.company_id && v.is_active && !v.is_suspended))
          .map((b) => b.company_id),
      ).size,
      live_venues: venues.filter((v) => v.is_active && !v.is_suspended).length,
    },
    peak_hours: [...peak.entries()].map(([key, n]) => {
      const [weekday, hour] = key.split("-").map(Number) as [number, number];
      return { weekday, hour, bookings: n };
    }),
    cities: [...cities.entries()]
      .map(([city, v]) => ({ city, ...v }))
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 10),
  };
}
