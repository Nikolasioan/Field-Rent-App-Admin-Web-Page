/**
 * Sample data for the clickable preview (npm run build:demo). Generated from a fixed seed, so
 * every visit sees the same platform. Never part of the real console's build.
 */
import type {
  AuditEntry,
  BookingDetail,
  LeagueDetail,
  Payment,
  Review,
  Sport,
  TeamMember,
  UserDetail,
  VenueDetail,
  VenueField,
} from "@/api/types";

let seed = 20261211;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
const chance = (p: number) => random() < p;
const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
let idCounter = 1;
export const uuid = () => {
  const hex = (idCounter++).toString(16).padStart(12, "0");
  return `5e0d${hex.slice(0, 4)}-0000-4000-8000-${hex}`;
};
const REF = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const reference = () => "SP" + Array.from({ length: 6 }, () => pick(REF.split(""))).join("");

const DAY = 86_400_000;
export const NOW = Date.now();
const iso = (ms: number) => new Date(ms).toISOString();
const daysAgo = (days: number, hour = 12) => {
  const d = new Date(NOW - days * DAY);
  d.setHours(hour, int(0, 59), 0, 0);
  return d.getTime();
};

const FIRST = ["Giorgos", "Maria", "Nikos", "Eleni", "Kostas", "Sofia", "Dimitris", "Katerina", "Yannis", "Anna", "Petros", "Despina", "Christos", "Ioanna", "Vasilis", "Georgia", "Panagiotis", "Dimitra", "Alexandros", "Christina", "Thanos", "Elena", "Stavros", "Vicky", "Manolis", "Fotini", "Michalis", "Angeliki", "Spyros", "Irini"];
const LAST = ["Papadopoulos", "Georgiou", "Nikolaou", "Ioannou", "Konstantinou", "Dimitriou", "Pappas", "Vlachos", "Oikonomou", "Makris", "Karagiannis", "Antoniou", "Christodoulou", "Alexiou", "Stavrou", "Kyriakou", "Lambrou", "Mavridis", "Zervas", "Raptis"];
const feminine = (first: string, last: string) =>
  /a$|i$|y$/.test(first) && !["Nikos", "Thanos"].includes(first) ? last.replace(/os$/, "ou").replace(/is$/, "i").replace(/as$/, "a") : last;

// --- Users -----------------------------------------------------------------------------------------

export const users: UserDetail[] = [];

function makeUser(role: "player" | "owner", createdDaysAgo: number): UserDetail {
  const first = pick(FIRST);
  const last = feminine(first, pick(LAST));
  const name = `${first} ${last}`;
  const email = `${first}.${last}${int(1, 99)}`.toLowerCase() + "@example.com";
  const provider = chance(0.35) ? pick(["google", "facebook"]) : null;
  const created = daysAgo(createdDaysAgo, int(8, 22));
  const user: UserDetail = {
    id: uuid(),
    email,
    full_name: name,
    phone: chance(0.8) ? `+30 69${int(10000000, 99999999)}` : null,
    role,
    status: "active",
    email_verified: true,
    providers: provider ? [provider] : [],
    created_at: iso(created),
    last_login_at: chance(0.9) ? iso(Math.max(created, daysAgo(int(0, 20), int(8, 23)))) : null,
    locale: chance(0.75) ? "el" : "en",
    has_password: !provider || chance(0.3),
    suspended_at: null,
    suspension_reason: null,
    deleted_at: null,
    terms_version: "2026-12-09",
    terms_accepted_at: iso(created),
    stats: { bookings: 0, upcoming: 0, cancelled_by_player: 0, no_shows: 0, paid_cents: 0, reviews: 0 },
    venues: [],
    sessions: [],
    recent_bookings: [],
    reviews: [],
  };
  if (chance(0.7)) {
    user.sessions.push({
      id: uuid(),
      device_name: pick(["Pixel 8", "Galaxy S24", "Xiaomi 14", "Galaxy A55", "OnePlus 12"]),
      auth_method: provider ?? "password",
      started_at: iso(daysAgo(int(5, 60))),
      last_active_at: iso(daysAgo(int(0, 4), int(8, 23))),
      current: false,
    });
  }
  users.push(user);
  return user;
}

const owners = Array.from({ length: 8 }, () => makeUser("owner", int(60, 400)));
const players = Array.from({ length: 70 }, (_, i) => makeUser("player", i < 12 ? int(0, 29) : int(30, 420)));

players[3]!.status = "suspended";
players[3]!.suspended_at = iso(daysAgo(9));
players[3]!.suspension_reason = "Booked and skipped five slots in two weeks at three venues.";
players[3]!.sessions = [];
players[17]!.status = "suspended";
players[17]!.suspended_at = iso(daysAgo(26));
players[17]!.suspension_reason = "Abusive reviews and messages to venue staff.";
players[17]!.sessions = [];
for (const index of [5, 9, 11]) {
  players[index]!.status = "unverified";
  players[index]!.email_verified = false;
}
players[40]!.status = "deleted";
players[40]!.deleted_at = iso(daysAgo(14));
players[40]!.full_name = "Deleted user";
players[40]!.email = "deleted-" + players[40]!.id.slice(-6) + "@deleted.invalid";
players[40]!.phone = null;
players[40]!.sessions = [];

// --- Venues ----------------------------------------------------------------------------------------

interface VenueSeed {
  name: string;
  city: string;
  address: string;
  sports: Sport[];
  owner: number;
  checked: boolean;
  online: boolean;
  createdDaysAgo: number;
  rating: number;
}

const VENUES: VenueSeed[] = [
  { name: "Olympic Arena Marousi", city: "Athens", address: "Spyrou Louh 12", sports: ["football", "basketball"], owner: 0, checked: true, online: true, createdDaysAgo: 380, rating: 4.6 },
  { name: "Glyfada Padel Club", city: "Athens", address: "Poseidonos Ave 45", sports: ["padel", "tennis"], owner: 1, checked: true, online: true, createdDaysAgo: 300, rating: 4.8 },
  { name: "Kifisia Tennis Courts", city: "Athens", address: "Tatoiou 88", sports: ["tennis"], owner: 2, checked: true, online: true, createdDaysAgo: 260, rating: 4.4 },
  { name: "Piraeus Five-a-Side", city: "Piraeus", address: "Akti Miaouli 30", sports: ["football"], owner: 3, checked: true, online: false, createdDaysAgo: 220, rating: 3.9 },
  { name: "Thessaloniki Sports Hub", city: "Thessaloniki", address: "Egnatia 120", sports: ["football", "basketball", "volleyball"], owner: 4, checked: true, online: true, createdDaysAgo: 200, rating: 4.5 },
  { name: "Kalamaria Beach Volley", city: "Thessaloniki", address: "Plastira 8", sports: ["volleyball"], owner: 4, checked: true, online: false, createdDaysAgo: 150, rating: 4.7 },
  { name: "Patras Padel Arena", city: "Patras", address: "Akti Dymaion 50", sports: ["padel"], owner: 5, checked: true, online: true, createdDaysAgo: 120, rating: 4.3 },
  { name: "Heraklion Hoops", city: "Heraklion", address: "Ikarou 15", sports: ["basketball"], owner: 6, checked: true, online: false, createdDaysAgo: 90, rating: 4.1 },
  { name: "Chalandri Football Park", city: "Athens", address: "Pentelis 40", sports: ["football"], owner: 7, checked: false, online: false, createdDaysAgo: 4, rating: 0 },
  { name: "Nea Smyrni Padel Lab", city: "Athens", address: "Omirou 21", sports: ["padel"], owner: 2, checked: false, online: true, createdDaysAgo: 2, rating: 0 },
  { name: "Peristeri Night League", city: "Athens", address: "Thivon 210", sports: ["football"], owner: 7, checked: true, online: false, createdDaysAgo: 70, rating: 2.1 },
];

const FIELD_SPECS: Record<Sport, { names: string[]; surface: string; perSide: number | null; price: [number, number] }> = {
  football: { names: ["Pitch A (5×5)", "Pitch B (7×7)", "Pitch C (5×5)"], surface: "artificial_turf", perSide: 5, price: [40, 70] },
  basketball: { names: ["Center Court", "Court 2"], surface: "parquet", perSide: 5, price: [30, 45] },
  tennis: { names: ["Clay Court 1", "Clay Court 2", "Hard Court"], surface: "clay", perSide: 1, price: [18, 28] },
  padel: { names: ["Padel 1", "Padel 2", "Panoramic Court"], surface: "synthetic", perSide: 2, price: [28, 40] },
  volleyball: { names: ["Beach Court 1", "Beach Court 2"], surface: "sand", perSide: 6, price: [20, 30] },
};

export const venues: VenueDetail[] = VENUES.map((seedVenue, index) => {
  const owner = owners[seedVenue.owner]!;
  const fields: VenueField[] = seedVenue.sports.flatMap((sport) => {
    const spec = FIELD_SPECS[sport];
    return spec.names.slice(0, int(1, spec.names.length)).map((name) => ({
      id: uuid(),
      name,
      sport,
      surface: sport === "tennis" && name.startsWith("Hard") ? "hard" : spec.surface,
      is_indoor: sport === "basketball" || (sport === "padel" && name.startsWith("Panoramic")),
      has_lighting: sport !== "volleyball" || chance(0.5),
      players_per_side: name.includes("7×7") ? 7 : spec.perSide,
      base_price_cents: int(spec.price[0], spec.price[1]) * 100,
      is_active: !(index === 0 && name === "Pitch C (5×5)"),
      photo_count: int(2, 8),
    }));
  });
  const created = daysAgo(seedVenue.createdDaysAgo, 11);
  const slug = seedVenue.name.toLowerCase().replace(/[^a-z]+/g, "");
  const venue: VenueDetail = {
    id: uuid(),
    name: seedVenue.name,
    city: seedVenue.city,
    address: seedVenue.address,
    logo_url: null,
    owner_id: owner.id,
    owner_name: owner.full_name,
    owner_email: owner.email,
    is_active: index !== 10,
    is_suspended: index === 10,
    reviewed_at: seedVenue.checked ? iso(created + 2 * DAY) : null,
    rating_avg: seedVenue.rating,
    rating_count: 0,
    field_count: fields.length,
    sports: seedVenue.sports,
    online_payments_ready: seedVenue.online,
    created_at: iso(created),
    description: `Welcome to ${seedVenue.name}. Book online in seconds, changing rooms and parking on site.`,
    phone: `+30 2${int(10, 81)}0 ${int(100000, 999999)}`,
    email: `info@${slug.slice(0, 18)}.gr`,
    website: chance(0.6) ? `https://${slug.slice(0, 18)}.gr` : null,
    postal_code: String(int(10000, 85000)),
    country: "GR",
    timezone: "Europe/Athens",
    latitude: 37.9 + random() * 0.2,
    longitude: 23.7 + random() * 0.2,
    cover_url: null,
    amenities: ["parking", "showers", "changing_rooms", "cafe", "wifi", "equipment_rental"].filter(() => chance(0.6)),
    cancellation_hours: pick([6, 12, 24]),
    allow_on_site_payment: true,
    allow_online_payment: seedVenue.online,
    stripe_account_id: seedVenue.online ? `acct_1Q${Math.floor(random() * 1e12).toString(36).toUpperCase()}` : null,
    stripe_charges_enabled: seedVenue.online,
    suspended_at: index === 10 ? iso(daysAgo(12)) : null,
    suspension_reason: index === 10 ? "Listed fields that don't exist; three players paid and found a closed gate." : null,
    reviewed_by_name: seedVenue.checked ? "Nikos Georgiou" : null,
    owner: owner,
    fields,
    stats: { bookings_30d: 0, revenue_30d_cents: 0, cancelled_30d: 0, no_shows_30d: 0, upcoming: 0, leagues: 0, promotions_active: index < 4 ? int(0, 2) : 0 },
    currency: "eur",
  };
  owner.venues.push({ id: venue.id, name: venue.name, city: venue.city, is_active: venue.is_active, is_suspended: venue.is_suspended });
  return venue;
});

// --- Bookings and payments ------------------------------------------------------------------------

export const bookings: BookingDetail[] = [];
export const payments: Payment[] = [];

for (const venue of venues) {
  if (venue.is_suspended && !venue.reviewed_at) continue;
  const age = Math.floor((NOW - new Date(venue.created_at).getTime()) / DAY);
  const busy = venue.rating_avg >= 4.5 ? 4 : venue.rating_avg >= 4 ? 3 : 1;
  for (let day = Math.min(age, 75); day >= -14; day--) {
    if (venue.is_suspended && day < 12) continue;
    const count = int(0, busy + (day % 7 === 0 || day % 7 === 6 ? 2 : 0));
    for (let n = 0; n < count; n++) {
      const field = pick(venue.fields.filter((f) => f.is_active));
      const hour = int(9, 22);
      const start = new Date(NOW - day * DAY);
      start.setHours(hour, 0, 0, 0);
      const slots = chance(0.2) ? 2 : 1;
      const end = start.getTime() + slots * 3_600_000;
      const future = start.getTime() > NOW;
      const source = chance(0.65) ? "app" : chance(0.7) ? "phone" : "walk_in";
      const player = source === "app" ? pick(players.filter((p) => p.status !== "deleted" && p.status !== "unverified")) : null;
      const online = source === "app" && venue.allow_online_payment && chance(0.6);
      const price = field.base_price_cents * slots;
      const discount = chance(0.08) ? Math.round(price * 0.1) : 0;
      let status: BookingDetail["status"] = "confirmed";
      let cancelledBy: BookingDetail["cancelled_by"] = null;
      if (chance(0.08)) {
        status = "cancelled";
        cancelledBy = source === "app" && chance(0.7) ? "player" : "company";
      } else if (future && online && chance(0.04)) {
        status = "pending_payment";
      }
      let created = start.getTime() - int(1, 10) * DAY - int(0, 12) * 3_600_000;
      if (created > NOW) created = NOW - int(0, 13) * DAY - int(1, 600) * 60_000;
      const noShow = !future && status === "confirmed" && chance(0.03);
      let paymentStatus: BookingDetail["payment_status"] = "unpaid";
      if (online && status !== "pending_payment") paymentStatus = status === "cancelled" ? "refunded" : "paid";
      else if (!online && !future && status === "confirmed" && !noShow) paymentStatus = "paid";
      const customerName = player?.full_name ?? `${pick(FIRST)} ${pick(LAST)}`;
      const booking: BookingDetail = {
        id: uuid(),
        reference: reference(),
        company_id: venue.id,
        company_name: venue.name,
        field_name: field.name,
        sport: field.sport,
        timezone: "Europe/Athens",
        start_at: iso(start.getTime()),
        end_at: iso(end),
        status,
        source,
        payment_method: online ? "online" : "on_site",
        payment_status: paymentStatus,
        price_cents: price - discount,
        currency: "eur",
        customer_name: customerName,
        customer_email: player?.email ?? null,
        user_id: player?.id ?? null,
        no_show: noShow,
        created_at: iso(created),
        field_id: field.id,
        slot_count: slots,
        customer_phone: player?.phone ?? `+30 69${int(10000000, 99999999)}`,
        notes: chance(0.06) ? pick(["We'll bring our own ball.", "Can we get the pitch near the entrance?", "Birthday game, 12 people."]) : null,
        discount_cents: discount,
        promotion_name: discount ? "Weekday mornings −10%" : null,
        cancelled_at: status === "cancelled" ? iso(Math.min(NOW, created + int(1, 48) * 3_600_000)) : null,
        cancelled_by: cancelledBy,
        cancellation_reason: cancelledBy === "company" ? "Pitch maintenance" : null,
        hold_expires_at: status === "pending_payment" ? iso(NOW + 8 * 60_000) : null,
        series_id: chance(0.05) ? uuid() : null,
        owner_id: venue.owner_id,
        owner_name: venue.owner_name,
        company_phone: venue.phone,
        company_email: venue.email,
        payments: [],
        refundable_cents: 0,
        can_cancel: false,
      };
      if (online && status !== "pending_payment") {
        const payment: Payment = {
          id: uuid(),
          booking_id: booking.id,
          provider: "stripe",
          provider_payment_id: `pi_3Q${Math.floor(random() * 1e15).toString(36)}`,
          amount_cents: booking.price_cents,
          refunded_cents: status === "cancelled" ? booking.price_cents : 0,
          currency: "eur",
          state: status === "cancelled" ? "refunded" : "succeeded",
          failure_message: null,
          created_at: booking.created_at,
          updated_at: booking.cancelled_at ?? booking.created_at,
        };
        booking.payments.push(payment);
        payments.push(payment);
      }
      bookings.push(booking);
    }
  }
}

// A few failed card attempts (the booking hold expired).
for (let i = 0; i < 9; i++) {
  const booking = pick(bookings.filter((b) => b.payment_method === "online" && b.status === "confirmed"));
  const failed: Payment = {
    id: uuid(),
    booking_id: booking.id,
    provider: "stripe",
    provider_payment_id: `pi_3Q${Math.floor(random() * 1e15).toString(36)}`,
    amount_cents: booking.price_cents,
    refunded_cents: 0,
    currency: "eur",
    state: "failed",
    failure_message: pick(["Your card was declined.", "Your card has insufficient funds.", "3D Secure authentication failed."]),
    created_at: iso(new Date(booking.created_at).getTime() - 120_000),
    updated_at: iso(new Date(booking.created_at).getTime() - 110_000),
  };
  booking.payments.unshift(failed);
  payments.push(failed);
}

bookings.sort((a, b) => b.start_at.localeCompare(a.start_at));
payments.sort((a, b) => b.created_at.localeCompare(a.created_at));

// --- Reviews ---------------------------------------------------------------------------------------

const GOOD = ["Great pitch, lights are excellent and the staff are friendly.", "Booked in seconds, court was spotless.", "Best padel courts in the area, will be back.", "Changing rooms were clean and the coffee is good.", "Nice surface, a bit pricey on weekends but worth it.", ""];
const BAD = ["Arrived and the gate was locked, nobody answered the phone.", "Turf is worn out and the nets have holes.", "They cancelled an hour before the game. Not ok.", "Staff were rude when we asked for the ball.", "Total scam, avoid!!! call me on 69xxxx for a better place"];
const REPLIES = ["Thank you! See you on the pitch soon.", "Sorry about that, we've fixed the lights since. Hope to see you again.", "Thanks for the kind words!"];

export const reviews: Review[] = [];
for (const venue of venues) {
  if (venue.rating_avg === 0) continue;
  const count = venue.is_suspended ? 6 : int(6, 14);
  for (let i = 0; i < count; i++) {
    const low = venue.rating_avg < 3 ? chance(0.7) : chance(0.12);
    const rating = low ? int(1, 2) : venue.rating_avg > 4.5 ? int(4, 5) : int(3, 5);
    const author = pick(players.filter((p) => p.status !== "deleted"));
    const created = daysAgo(int(0, 120), int(9, 23));
    const text = low ? pick(BAD) : pick(GOOD);
    const reply = !low && chance(0.35) ? pick(REPLIES) : low && chance(0.3) ? "We're sorry to hear this. Please call us so we can make it right." : null;
    reviews.push({
      id: uuid(),
      company_id: venue.id,
      company_name: venue.name,
      user_id: author.id,
      author_name: author.full_name,
      author_email: author.email,
      rating,
      comment: text || null,
      owner_reply: reply,
      owner_replied_at: reply ? iso(created + int(1, 3) * DAY) : null,
      created_at: iso(created),
      updated_at: iso(chance(0.1) ? created + DAY : created),
    });
  }
}
reviews.sort((a, b) => b.created_at.localeCompare(a.created_at));

// --- Leagues ---------------------------------------------------------------------------------------

export const leagues: LeagueDetail[] = [
  ["Marousi Winter League", "2026–27", "football", "round_robin", 0, 10],
  ["Glyfada Padel Open", "Winter 2026", "padel", "groups_knockout", 1, 16],
  ["Thessaloniki 3x3 Cup", "2026", "basketball", "knockout", 4, 8],
  ["Kalamaria Beach Series", "Summer 2026", "volleyball", "round_robin", 5, 6],
  ["Office Five-a-Side", null, "football", "custom", null, 6],
  ["Kifisia Doubles Ladder", "2026", "tennis", "round_robin", 2, 8],
].map(([name, season, sport, format, venueIndex, teams]) => {
  const venue = venueIndex === null ? null : venues[venueIndex as number]!;
  if (venue) venue.stats.leagues += 1;
  const teamCount = teams as number;
  const matches = format === "knockout" ? teamCount - 1 : format === "groups_knockout" ? 31 : (teamCount * (teamCount - 1)) / 2;
  const main = pick(players);
  const helper = pick(players);
  return {
    id: uuid(),
    name: name as string,
    season: season as string | null,
    sport: sport as Sport,
    format: format as LeagueDetail["format"],
    is_public: venueIndex !== null,
    company_id: venue?.id ?? null,
    company_name: venue?.name ?? null,
    teams: teamCount,
    matches,
    completed_matches: Math.floor(matches * (0.2 + random() * 0.7)),
    members: teamCount * int(5, 9),
    created_at: iso(daysAgo(int(20, 150))),
    description: venue ? `Weekly games at ${venue.name}. Results, table and player stats in the app.` : "Friday games between colleagues.",
    timezone: "Europe/Athens",
    accepts_requests: chance(0.5),
    coordinators: [
      { user_id: main.id, full_name: main.full_name, email: main.email, role: "main" },
      { user_id: helper.id, full_name: helper.full_name, email: helper.email, role: "coordinator" },
    ],
  };
});

// --- Admins and audit log -------------------------------------------------------------------------

export const ME_ID = uuid();
export const admins: TeamMember[] = [
  { id: ME_ID, email: "eleni@sportspot.gr", full_name: "Eleni Papadopoulou", role: "super_admin", is_active: true, last_login_at: iso(NOW), created_at: iso(daysAgo(200)), is_set_up: true, is_locked: false, setup_pending: false },
  { id: uuid(), email: "nikos@sportspot.gr", full_name: "Nikos Georgiou", role: "support", is_active: true, last_login_at: iso(daysAgo(0, 9)), created_at: iso(daysAgo(180)), is_set_up: true, is_locked: false, setup_pending: false },
  { id: uuid(), email: "maria@sportspot.gr", full_name: "Maria Konstantinou", role: "support", is_active: true, last_login_at: iso(daysAgo(2, 15)), created_at: iso(daysAgo(90)), is_set_up: true, is_locked: false, setup_pending: false },
  { id: uuid(), email: "giorgos@sportspot.gr", full_name: "Giorgos Stavrou", role: "viewer", is_active: true, last_login_at: null, created_at: iso(daysAgo(1)), is_set_up: false, is_locked: false, setup_pending: true },
];

export const audit: AuditEntry[] = [];
let auditId = 1;
export function addAudit(entry: Partial<AuditEntry> & { action: string }, at = NOW, admin = admins[0]!): AuditEntry {
  const full: AuditEntry = {
    id: auditId++,
    created_at: iso(Math.min(at, NOW - 60_000)),
    admin_id: admin.id,
    admin_email: admin.email,
    target_type: null,
    target_id: null,
    target_label: null,
    reason: null,
    details: {},
    ip: admin === admins[0] ? "203.0.113.24" : "198.51.100.7",
    user_agent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0 Safari/537.36",
    request_id: Math.floor(random() * 1e16).toString(16),
    ...entry,
  };
  audit.unshift(full);
  return full;
}

const nikos = admins[1]!;
const maria = admins[2]!;
addAudit({ action: "auth.login", target_type: "admin", target_id: nikos.id, target_label: nikos.email }, daysAgo(30, 9), nikos);
addAudit({ action: "user.suspended", target_type: "user", target_id: players[17]!.id, target_label: players[17]!.email, reason: players[17]!.suspension_reason, details: { notified: true } }, daysAgo(26, 10), nikos);
addAudit({ action: "auth.login_failed", target_type: "admin", target_id: maria.id, target_label: maria.email, details: { attempts: 1 } }, daysAgo(20, 8), maria);
addAudit({ action: "auth.login", target_type: "admin", target_id: maria.id, target_label: maria.email }, daysAgo(20, 8), maria);
addAudit({ action: "review.removed", target_type: "review", target_id: uuid(), target_label: "Piraeus Five-a-Side", reason: "Phone number and insults in the text", details: { rating: 1, comment: "Total scam!!! call 69xxxxxxx", author: "Kostas Vlachos" } }, daysAgo(18, 12), maria);
addAudit({ action: "payment.refunded", target_type: "booking", target_id: bookings[400]!.id, target_label: bookings[400]!.reference, reason: "Floodlights failed halfway through the game", details: { amount_cents: 2500, currency: "eur" } }, daysAgo(15, 18), nikos);
addAudit({ action: "venue.suspended", target_type: "venue", target_id: venues[10]!.id, target_label: venues[10]!.name, reason: venues[10]!.suspension_reason, details: { cancelled_bookings: 4, refunded_cents: 18000 } }, daysAgo(12, 11), admins[0]!);
addAudit({ action: "user.suspended", target_type: "user", target_id: players[3]!.id, target_label: players[3]!.email, reason: players[3]!.suspension_reason, details: { notified: true } }, daysAgo(9, 16), maria);
addAudit({ action: "booking.cancelled", target_type: "booking", target_id: bookings[120]!.id, target_label: bookings[120]!.reference, reason: "Venue asked us: burst water pipe", details: { refunded_cents: 0 } }, daysAgo(6, 13), nikos);
addAudit({ action: "venue.checked", target_type: "venue", target_id: venues[7]!.id, target_label: venues[7]!.name }, daysAgo(5, 10), nikos);
addAudit({ action: "admin.invited", target_type: "admin", target_id: admins[3]!.id, target_label: admins[3]!.email, details: { role: "viewer" } }, daysAgo(1, 17), admins[0]!);
addAudit({ action: "auth.login", target_type: "admin", target_id: nikos.id, target_label: nikos.email }, daysAgo(0, 9), nikos);

// --- Derived numbers ------------------------------------------------------------------------------

export function recompute(): void {
  for (const venue of venues) {
    const own = reviews.filter((r) => r.company_id === venue.id);
    venue.rating_count = own.length;
    venue.rating_avg = own.length ? Math.round((own.reduce((s, r) => s + r.rating, 0) / own.length) * 10) / 10 : 0;
    const recent = bookings.filter((b) => b.company_id === venue.id && NOW - new Date(b.start_at).getTime() < 30 * DAY && new Date(b.start_at).getTime() <= NOW);
    venue.stats.bookings_30d = recent.filter((b) => b.status === "confirmed").length;
    venue.stats.revenue_30d_cents = recent.filter((b) => b.status === "confirmed").reduce((s, b) => s + b.price_cents, 0);
    venue.stats.cancelled_30d = recent.filter((b) => b.status === "cancelled").length;
    venue.stats.no_shows_30d = recent.filter((b) => b.no_show).length;
    venue.stats.upcoming = bookings.filter((b) => b.company_id === venue.id && b.status === "confirmed" && new Date(b.start_at).getTime() > NOW).length;
  }
  for (const booking of bookings) {
    booking.refundable_cents = booking.payments
      .filter((p) => p.state === "succeeded" || p.state === "partially_refunded")
      .reduce((s, p) => s + p.amount_cents - p.refunded_cents, 0);
    booking.can_cancel = (booking.status === "confirmed" || booking.status === "pending_payment") && new Date(booking.start_at).getTime() > NOW;
  }
  for (const user of users) {
    const own = bookings.filter((b) => b.user_id === user.id);
    user.stats = {
      bookings: own.length,
      upcoming: own.filter((b) => b.status === "confirmed" && new Date(b.start_at).getTime() > NOW).length,
      cancelled_by_player: own.filter((b) => b.cancelled_by === "player").length,
      no_shows: own.filter((b) => b.no_show).length,
      paid_cents: own.filter((b) => b.payment_status === "paid").reduce((s, b) => s + b.price_cents, 0),
      reviews: reviews.filter((r) => r.user_id === user.id).length,
    };
    user.recent_bookings = own.slice(0, 10);
    user.reviews = reviews
      .filter((r) => r.user_id === user.id)
      .slice(0, 5)
      .map((r) => ({ id: r.id, company_id: r.company_id, company_name: r.company_name, rating: r.rating, comment: r.comment, created_at: r.created_at }));
  }
}
recompute();
