/**
 * A stand-in for the admin API inside the clickable preview: answers the console's requests from
 * the sample data in memory, including sign-in, the "confirm it's you" step and every action.
 * Nothing leaves the browser and a reload starts over.
 */
import type { AdminSession, BookingDetail, Dashboard, Permission, Sport, TeamMember } from "@/api/types";

import {
  addAudit,
  admins,
  audit,
  bookings,
  leagues,
  ME_ID,
  NOW,
  payments,
  recompute,
  reviews,
  users,
  uuid,
  venues,
} from "./data";
import { growth } from "./growth";

type Body = Record<string, unknown>;
type Query = URLSearchParams;

class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

const DAY = 86_400_000;
const PERMISSIONS: Record<TeamMember["role"], Permission[]> = {
  super_admin: ["view", "view_audit", "manage_users", "manage_venues", "manage_bookings", "refund", "moderate_content", "manage_admins"],
  support: ["view", "view_audit", "manage_users", "manage_venues", "manage_bookings", "refund", "moderate_content"],
  viewer: ["view"],
};

let signedIn = false;
let elevatedUntil = 0;
let recoveryLeft = 10;
const browserSessions = [
  { id: uuid(), created_at: new Date(NOW).toISOString(), last_seen_at: new Date(NOW).toISOString(), expires_at: new Date(NOW + 12 * 3_600_000).toISOString(), ip: "203.0.113.24", user_agent: navigator.userAgent, is_current: true },
  { id: uuid(), created_at: new Date(NOW - DAY).toISOString(), last_seen_at: new Date(NOW - 3 * 3_600_000).toISOString(), expires_at: new Date(NOW + 9 * 3_600_000).toISOString(), ip: "203.0.113.24", user_agent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0 Safari/537.36", is_current: false },
];

const me = () => admins.find((a) => a.id === ME_ID)!;

function session(): AdminSession {
  const admin = me();
  return {
    admin,
    permissions: PERMISSIONS[admin.role],
    csrf_token: "preview",
    idle_timeout_seconds: 1800,
    expires_at: new Date(Date.now() + 12 * 3_600_000).toISOString(),
    elevated_until: elevatedUntil > Date.now() ? new Date(elevatedUntil).toISOString() : null,
    recovery_codes_left: recoveryLeft,
  };
}

function stepUp(): void {
  if (elevatedUntil < Date.now()) throw new HttpError(403, "step_up_required", "Enter a code from your authenticator app");
}

function reason(body: Body): string {
  const text = String(body.reason ?? "").trim();
  if (text.length < 3) throw new HttpError(422, "validation_error", "Give a reason");
  return text;
}

function find<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) throw new HttpError(404, "not_found", "Not found");
  return item;
}

function page<T>(items: T[], query: Query) {
  const pageNumber = Math.max(1, Number(query.get("page")) || 1);
  const size = Math.min(100, Number(query.get("page_size")) || 25);
  return { items: items.slice((pageNumber - 1) * size, pageNumber * size), total: items.length, page: pageNumber, page_size: size };
}

const has = (text: string | null | undefined, q: string) => (text ?? "").toLowerCase().includes(q);
const inDates = (isoValue: string, query: Query) => {
  const day = isoValue.slice(0, 10);
  const from = query.get("date_from");
  const to = query.get("date_to");
  return (!from || day >= from) && (!to || day <= to);
};

function codeOk(body: Body, field = "code"): void {
  const code = String(body[field] ?? "");
  if (!/^\d{6}$/.test(code) && !/^[a-z0-9]{4}-?[a-z0-9]{4}-?[a-z0-9]{2}$/i.test(code)) {
    throw new HttpError(400, "invalid_code", "Wrong code");
  }
}

// --- Dashboard ------------------------------------------------------------------------------------

function dashboard(days: number): Dashboard {
  const end = Date.now();
  const start = end - days * DAY;
  const previousStart = start - days * DAY;
  const created = (from: number, to: number) => bookings.filter((b) => {
    const t = new Date(b.created_at).getTime();
    return t >= from && t < to;
  });
  const metric = (fn: (from: number, to: number) => number) => ({ current: fn(start, end), previous: fn(previousStart, start) });
  const confirmed = (from: number, to: number) => created(from, to).filter((b) => b.status === "confirmed");
  const paidIn = (from: number, to: number, state?: string) =>
    payments.filter((p) => {
      const t = new Date(p.created_at).getTime();
      return t >= from && t < to && (!state || p.state === state);
    });

  const current = created(start, end);
  const series = Array.from({ length: days }, (_, i) => {
    const dayStart = new Date(start + (i + 1) * DAY);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = dayStart.getTime() + DAY;
    const dayBookings = created(dayStart.getTime(), dayEnd).filter((b) => b.status === "confirmed");
    return {
      day: `${dayStart.getFullYear()}-${String(dayStart.getMonth() + 1).padStart(2, "0")}-${String(dayStart.getDate()).padStart(2, "0")}`,
      sign_ups: users.filter((u) => {
        const t = new Date(u.created_at).getTime();
        return t >= dayStart.getTime() && t < dayEnd;
      }).length,
      bookings: dayBookings.length,
      booked_value_cents: dayBookings.reduce((s, b) => s + b.price_cents, 0),
    };
  });
  const sports: Sport[] = ["football", "basketball", "tennis", "padel", "volleyball"];
  const byVenue = new Map<string, { bookings: number; value: number }>();
  for (const b of current.filter((x) => x.status === "confirmed")) {
    const entry = byVenue.get(b.company_id) ?? { bookings: 0, value: 0 };
    entry.bookings += 1;
    entry.value += b.price_cents;
    byVenue.set(b.company_id, entry);
  }
  const cardVolume = paidIn(start, end).filter((p) => p.state !== "failed").reduce((s, p) => s + p.amount_cents, 0);
  return {
    days,
    timezone: "Europe/Athens",
    currency: "eur",
    users: {
      total: users.filter((u) => u.status !== "deleted").length,
      players: users.filter((u) => u.role === "player" && u.status !== "deleted").length,
      owners: users.filter((u) => u.role === "owner").length,
      suspended: users.filter((u) => u.status === "suspended").length,
      unverified: users.filter((u) => u.status === "unverified").length,
      new: metric((from, to) => users.filter((u) => {
        const t = new Date(u.created_at).getTime();
        return t >= from && t < to;
      }).length),
    },
    venues: {
      visible: venues.filter((v) => v.is_active && !v.is_suspended).length,
      hidden: venues.filter((v) => !v.is_active && !v.is_suspended).length,
      suspended: venues.filter((v) => v.is_suspended).length,
      to_check: venues.filter((v) => !v.reviewed_at).length,
      fields: venues.reduce((s, v) => s + v.fields.length, 0),
      online_payments_ready: venues.filter((v) => v.online_payments_ready).length,
    },
    bookings: {
      created: metric((f, t) => created(f, t).length),
      confirmed: metric((f, t) => confirmed(f, t).length),
      cancelled: metric((f, t) => created(f, t).filter((b) => b.status === "cancelled").length),
      booked_value_cents: metric((f, t) => confirmed(f, t).reduce((s, b) => s + b.price_cents, 0)),
      app_share_percent: current.length ? Math.round((current.filter((b) => b.source === "app").length / current.length) * 100) : 0,
    },
    payments: {
      card_volume_cents: metric((f, t) => paidIn(f, t).filter((p) => p.state !== "failed").reduce((s, p) => s + p.amount_cents, 0)),
      refunded_cents: metric((f, t) => paidIn(f, t).reduce((s, p) => s + p.refunded_cents, 0)),
      failed: metric((f, t) => paidIn(f, t, "failed").length),
      platform_fee_percent: 5,
      estimated_fees_cents: Math.round(cardVolume * 0.05),
    },
    series,
    sports: sports
      .map((sport) => ({ sport, bookings: current.filter((b) => b.sport === sport && b.status === "confirmed").length }))
      .sort((a, b) => b.bookings - a.bookings),
    top_venues: [...byVenue.entries()]
      .map(([id, v]) => {
        const venue = venues.find((x) => x.id === id)!;
        return { id, name: venue.name, city: venue.city, bookings: v.bookings, booked_value_cents: v.value };
      })
      .sort((a, b) => b.booked_value_cents - a.booked_value_cents)
      .slice(0, 5),
    attention: {
      venues_to_check: venues.filter((v) => !v.reviewed_at).length,
      low_reviews_7d: reviews.filter((r) => r.rating <= 2 && Date.now() - new Date(r.created_at).getTime() < 7 * DAY).length,
      failed_payments_7d: payments.filter((p) => p.state === "failed" && Date.now() - new Date(p.created_at).getTime() < 7 * DAY).length,
      suspended_users: users.filter((u) => u.status === "suspended").length,
    },
  };
}

// --- Routes ---------------------------------------------------------------------------------------

function cancelBooking(booking: BookingDetail, why: string, by: "system"): number {
  booking.status = "cancelled";
  booking.cancelled_by = by;
  booking.cancelled_at = new Date().toISOString();
  booking.cancellation_reason = why;
  let refunded = 0;
  for (const p of booking.payments) {
    if (p.state === "succeeded" || p.state === "partially_refunded") {
      refunded += p.amount_cents - p.refunded_cents;
      p.refunded_cents = p.amount_cents;
      p.state = "refunded";
      p.updated_at = booking.cancelled_at;
    }
  }
  if (refunded) booking.payment_status = "refunded";
  return refunded;
}

function route(method: string, path: string, query: Query, body: Body): unknown {
  const parts = path.split("/").filter(Boolean);
  const [area, id, action] = parts;

  // Sign-in
  if (area === "auth") {
    if (id === "session" && method === "GET") {
      if (!signedIn) throw new HttpError(401, "not_signed_in", "Please sign in");
      return session();
    }
    if (id === "login") {
      if (!String(body.email ?? "").includes("@") || !String(body.password ?? "")) {
        throw new HttpError(401, "invalid_credentials", "Incorrect email or password");
      }
      return { challenge_token: "preview-challenge", expires_in: 300 };
    }
    if (id === "verify") {
      codeOk(body);
      signedIn = true;
      me().last_login_at = new Date().toISOString();
      addAudit({ action: "auth.login", target_type: "admin", target_id: ME_ID, target_label: me().email }, Date.now());
      return session();
    }
    if (id === "logout") {
      signedIn = false;
      elevatedUntil = 0;
      return undefined;
    }
    if (id === "step-up") {
      codeOk(body);
      elevatedUntil = Date.now() + 5 * 60_000;
      addAudit({ action: "auth.step_up", target_type: "admin", target_id: ME_ID, target_label: me().email }, Date.now());
      return { elevated_until: new Date(elevatedUntil).toISOString() };
    }
  }
  if (!signedIn) throw new HttpError(401, "session_expired", "Please sign in again");
  const log = (entry: Parameters<typeof addAudit>[0]) => addAudit(entry, Date.now());

  switch (area) {
    case "dashboard":
      return dashboard(Number(query.get("days")) || 30);
    case "growth":
      return growth(Number(query.get("days")) || 30);

    case "users": {
      if (!id) {
        const q = (query.get("q") ?? "").toLowerCase();
        let items = users.filter(
          (u) =>
            (!q || has(u.full_name, q) || has(u.email, q) || has(u.phone, q)) &&
            (!query.get("role") || u.role === query.get("role")) &&
            (!query.get("status") || u.status === query.get("status")),
        );
        const sort = query.get("sort") ?? "newest";
        items = [...items].sort((a, b) =>
          sort === "oldest"
            ? a.created_at.localeCompare(b.created_at)
            : sort === "name"
              ? a.full_name.localeCompare(b.full_name)
              : sort === "last_sign_in"
                ? (b.last_login_at ?? "").localeCompare(a.last_login_at ?? "")
                : b.created_at.localeCompare(a.created_at),
        );
        return page(items, query);
      }
      const user = find(users, id);
      if (!action) return user;
      stepUp();
      const why = reason(body);
      if (action === "suspend") {
        if (user.status === "suspended") throw new HttpError(409, "already_suspended", "Already suspended");
        user.status = "suspended";
        user.suspended_at = new Date().toISOString();
        user.suspension_reason = why;
        user.sessions = [];
        log({ action: "user.suspended", target_type: "user", target_id: user.id, target_label: user.email, reason: why, details: { notified: Boolean(body.notify) } });
      } else if (action === "reinstate") {
        user.status = user.email_verified ? "active" : "unverified";
        user.suspended_at = null;
        user.suspension_reason = null;
        log({ action: "user.reinstated", target_type: "user", target_id: user.id, target_label: user.email, reason: why, details: { notified: Boolean(body.notify) } });
      } else if (action === "sign-out") {
        const ended = user.sessions.length;
        user.sessions = [];
        log({ action: "user.signed_out", target_type: "user", target_id: user.id, target_label: user.email, reason: why, details: { sessions_ended: ended } });
      }
      return user;
    }

    case "venues": {
      if (!id) {
        const q = (query.get("q") ?? "").toLowerCase();
        const status = query.get("status");
        let items = venues.filter(
          (v) =>
            (!q || has(v.name, q) || has(v.city, q) || has(v.address, q) || has(v.owner_name, q) || has(v.owner_email, q)) &&
            (!query.get("sport") || v.sports.includes(query.get("sport") as Sport)) &&
            (!query.get("owner_id") || v.owner_id === query.get("owner_id")) &&
            (!status ||
              (status === "visible" && v.is_active && !v.is_suspended) ||
              (status === "hidden" && !v.is_active && !v.is_suspended) ||
              (status === "suspended" && v.is_suspended) ||
              (status === "to_check" && !v.reviewed_at)),
        );
        const sort = query.get("sort") ?? "newest";
        items = [...items].sort((a, b) =>
          sort === "name"
            ? a.name.localeCompare(b.name)
            : sort === "rating"
              ? b.rating_avg - a.rating_avg
              : sort === "lowest_rating"
                ? a.rating_avg - b.rating_avg
                : b.created_at.localeCompare(a.created_at),
        );
        return page(items, query);
      }
      const venue = find(venues, id);
      if (!action) return venue;
      if (action === "checked") {
        venue.reviewed_at = new Date().toISOString();
        venue.reviewed_by_name = me().full_name;
        log({ action: "venue.checked", target_type: "venue", target_id: venue.id, target_label: venue.name });
        return venue;
      }
      stepUp();
      const why = reason(body);
      if (action === "suspend") {
        if (venue.is_suspended) throw new HttpError(409, "already_suspended", "Already suspended");
        venue.is_suspended = true;
        venue.is_active = false;
        venue.suspended_at = new Date().toISOString();
        venue.suspension_reason = why;
        let cancelled = 0;
        let refunded = 0;
        if (body.cancel_upcoming_bookings) {
          for (const b of bookings.filter((x) => x.company_id === venue.id && x.can_cancel)) {
            refunded += cancelBooking(b, why, "system");
            cancelled += 1;
          }
        }
        log({ action: "venue.suspended", target_type: "venue", target_id: venue.id, target_label: venue.name, reason: why, details: { cancelled_bookings: cancelled, refunded_cents: refunded } });
      } else if (action === "reinstate") {
        venue.is_suspended = false;
        venue.is_active = Boolean(body.make_visible);
        venue.suspended_at = null;
        venue.suspension_reason = null;
        log({ action: "venue.reinstated", target_type: "venue", target_id: venue.id, target_label: venue.name, reason: why, details: { visible: venue.is_active } });
      }
      recompute();
      return venue;
    }

    case "bookings": {
      if (!id) {
        const q = (query.get("q") ?? "").toLowerCase();
        const items = bookings.filter(
          (b) =>
            (!q || has(b.reference, q) || has(b.customer_name, q) || has(b.customer_email, q) || has(b.customer_phone, q)) &&
            (!query.get("status") || b.status === query.get("status")) &&
            (!query.get("payment_status") || b.payment_status === query.get("payment_status")) &&
            (!query.get("payment_method") || b.payment_method === query.get("payment_method")) &&
            (!query.get("source") || b.source === query.get("source")) &&
            (!query.get("company_id") || b.company_id === query.get("company_id")) &&
            (!query.get("user_id") || b.user_id === query.get("user_id")) &&
            inDates(b.start_at, query),
        );
        return page(items, query);
      }
      const booking = find(bookings, id);
      if (!action) return booking;
      stepUp();
      const why = reason(body);
      if (action === "cancel") {
        if (!booking.can_cancel) throw new HttpError(409, "not_cancellable", "Can't be cancelled");
        const refunded = cancelBooking(booking, why, "system");
        log({ action: "booking.cancelled", target_type: "booking", target_id: booking.id, target_label: booking.reference, reason: why, details: { refunded_cents: refunded } });
      } else if (action === "refund") {
        if (booking.refundable_cents <= 0) throw new HttpError(409, "not_refundable", "Nothing to refund");
        const amount = typeof body.amount_cents === "number" ? body.amount_cents : booking.refundable_cents;
        if (amount > booking.refundable_cents) throw new HttpError(409, "refund_too_large", "Too much");
        let left = amount;
        for (const p of booking.payments) {
          if (left <= 0 || (p.state !== "succeeded" && p.state !== "partially_refunded")) continue;
          const part = Math.min(left, p.amount_cents - p.refunded_cents);
          p.refunded_cents += part;
          p.state = p.refunded_cents >= p.amount_cents ? "refunded" : "partially_refunded";
          left -= part;
        }
        if (booking.payments.every((p) => p.state !== "succeeded" && p.state !== "partially_refunded")) booking.payment_status = "refunded";
        log({ action: "payment.refunded", target_type: "booking", target_id: booking.id, target_label: booking.reference, reason: why, details: { amount_cents: amount, currency: "eur" } });
      }
      recompute();
      return booking;
    }

    case "payments": {
      const q = (query.get("q") ?? "").toLowerCase();
      const items = payments
        .map((p) => {
          const booking = bookings.find((b) => b.id === p.booking_id)!;
          return { ...p, booking_reference: booking.reference, company_id: booking.company_id, company_name: booking.company_name, customer_name: booking.customer_name };
        })
        .filter(
          (p) =>
            (!q || has(p.booking_reference, q) || has(p.provider_payment_id, q) || has(p.customer_name, q)) &&
            (!query.get("state") || p.state === query.get("state")) &&
            inDates(p.created_at, query),
        );
      return page(items, query);
    }

    case "reviews": {
      if (!id) {
        const q = (query.get("q") ?? "").toLowerCase();
        const max = Number(query.get("rating_max")) || 5;
        const reply = query.get("has_reply");
        let items = reviews.filter(
          (r) =>
            (!q || has(r.comment, q) || has(r.company_name, q) || has(r.author_name, q)) &&
            r.rating <= max &&
            (!query.get("company_id") || r.company_id === query.get("company_id")) &&
            (!query.get("user_id") || r.user_id === query.get("user_id")) &&
            (!reply || (reply === "true") === Boolean(r.owner_reply)),
        );
        if (query.get("sort") === "lowest") items = [...items].sort((a, b) => a.rating - b.rating || b.created_at.localeCompare(a.created_at));
        return page(items, query);
      }
      const review = find(reviews, id);
      stepUp();
      const why = reason(body);
      if (action === "remove") {
        reviews.splice(reviews.indexOf(review), 1);
        log({ action: "review.removed", target_type: "review", target_id: review.id, target_label: review.company_name, reason: why, details: { rating: review.rating, comment: review.comment, author: review.author_name } });
        recompute();
        return undefined;
      }
      if (!review.owner_reply) throw new HttpError(409, "no_reply", "No reply");
      log({ action: "review.reply_removed", target_type: "review", target_id: review.id, target_label: review.company_name, reason: why, details: { reply: review.owner_reply } });
      review.owner_reply = null;
      review.owner_replied_at = null;
      return review;
    }

    case "leagues": {
      if (!id) {
        const q = (query.get("q") ?? "").toLowerCase();
        const visibility = query.get("visibility");
        const items = leagues.filter(
          (l) =>
            (!q || has(l.name, q) || has(l.season, q) || has(l.company_name, q)) &&
            (!query.get("sport") || l.sport === query.get("sport")) &&
            (!query.get("company_id") || l.company_id === query.get("company_id")) &&
            (!visibility || (visibility === "public") === l.is_public),
        );
        return page(items, query);
      }
      const league = find(leagues, id);
      if (!action) return league;
      stepUp();
      const why = reason(body);
      leagues.splice(leagues.indexOf(league), 1);
      log({ action: "league.removed", target_type: "league", target_id: league.id, target_label: league.name, reason: why, details: { teams: league.teams, matches: league.matches } });
      return undefined;
    }

    case "audit": {
      const q = (query.get("q") ?? "").toLowerCase();
      const act = query.get("action");
      const items = audit.filter(
        (e) =>
          (!q || has(e.admin_email, q) || has(e.target_label, q) || has(e.reason, q) || has(e.ip, q)) &&
          (!act || e.action === act || e.action.startsWith(`${act}.`)) &&
          (!query.get("target_id") || e.target_id === query.get("target_id")) &&
          (!query.get("admin_id") || e.admin_id === query.get("admin_id")) &&
          inDates(e.created_at, query),
      );
      return page(items, query);
    }

    case "admins": {
      if (!id) {
        if (method === "GET") return admins;
        stepUp();
        const email = String(body.email ?? "").trim().toLowerCase();
        if (admins.some((a) => a.email === email)) throw new HttpError(409, "admin_exists", "Exists");
        const member: TeamMember = {
          id: uuid(),
          email,
          full_name: String(body.full_name ?? ""),
          role: body.role as TeamMember["role"],
          is_active: true,
          last_login_at: null,
          created_at: new Date().toISOString(),
          is_set_up: false,
          is_locked: false,
          setup_pending: true,
        };
        admins.push(member);
        log({ action: "admin.invited", target_type: "admin", target_id: member.id, target_label: member.email, details: { role: member.role } });
        return { member, setup_url: `https://admin.sportspot.gr/setup#token=${uuid().replace(/-/g, "")}` };
      }
      const member = find(admins, id);
      if (member.id === ME_ID) throw new HttpError(409, "self_change", "Not yourself");
      stepUp();
      const why = reason(body);
      if (action === "role") {
        const from = member.role;
        member.role = body.role as TeamMember["role"];
        log({ action: "admin.role_changed", target_type: "admin", target_id: member.id, target_label: member.email, reason: why, details: { from, to: member.role } });
      } else if (action === "deactivate") {
        member.is_active = false;
        log({ action: "admin.deactivated", target_type: "admin", target_id: member.id, target_label: member.email, reason: why });
      } else if (action === "reactivate") {
        member.is_active = true;
        log({ action: "admin.reactivated", target_type: "admin", target_id: member.id, target_label: member.email, reason: why });
      } else if (action === "reset-sign-in") {
        member.is_set_up = false;
        member.setup_pending = true;
        log({ action: "admin.sign_in_reset", target_type: "admin", target_id: member.id, target_label: member.email, reason: why });
        return { member, setup_url: `https://admin.sportspot.gr/setup#token=${uuid().replace(/-/g, "")}` };
      }
      return member;
    }

    case "account": {
      if (id === "password") {
        if (String(body.new_password ?? "").length < 12) throw new HttpError(422, "weak_password", "Weak");
        browserSessions.splice(1);
        log({ action: "account.password_changed", target_type: "admin", target_id: ME_ID, target_label: me().email });
        return undefined;
      }
      if (id === "sessions") {
        if (method === "GET") return browserSessions;
        const index = browserSessions.findIndex((s) => s.id === action);
        if (index > 0) browserSessions.splice(index, 1);
        log({ action: "account.session_ended", target_type: "admin", target_id: ME_ID, target_label: me().email });
        return undefined;
      }
      if (id === "recovery-codes") {
        stepUp();
        recoveryLeft = 10;
        log({ action: "account.recovery_codes_renewed", target_type: "admin", target_id: ME_ID, target_label: me().email });
        const chars = "abcdefghjkmnpqrstuvwxyz23456789";
        const code = () => Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
        return { recovery_codes: Array.from({ length: 10 }, () => code().replace(/^(.{4})(.{4})(.{2})$/, "$1-$2-$3")) };
      }
    }
  }
  throw new HttpError(404, "not_found", "Not found");
}

const json = (status: number, data: unknown) =>
  new Response(data === undefined ? null : JSON.stringify(data), {
    status: data === undefined && status < 300 ? 204 : status,
    headers: { "Content-Type": "application/json" },
  });

/** Answer /api/v1/admin requests from memory; everything else goes to the real fetch. */
export function installMockApi(): void {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url, window.location.href);
    const prefix = "/api/v1/admin";
    const at = url.pathname.indexOf(prefix);
    if (at === -1) return realFetch(input, init);
    const path = url.pathname.slice(at + prefix.length);
    const method = (init?.method ?? "GET").toUpperCase();
    const body = init?.body ? (JSON.parse(String(init.body)) as Body) : {};
    await new Promise((resolve) => setTimeout(resolve, 120 + Math.random() * 200));
    try {
      return json(200, route(method, path, url.searchParams, body));
    } catch (error) {
      if (error instanceof HttpError) return json(error.status, { error: { code: error.code, message: error.message, details: null } });
      throw error;
    }
  };
}
