/** Shapes of the admin API's responses (app/modules/admin on the backend). */

export type Uuid = string;
export type IsoDateTime = string;
export type IsoDate = string;

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export type AdminRole = "super_admin" | "support" | "viewer";
export type Permission =
  | "view"
  | "view_audit"
  | "manage_users"
  | "manage_venues"
  | "manage_bookings"
  | "refund"
  | "moderate_content"
  | "manage_admins";

export interface Admin {
  id: Uuid;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  last_login_at: IsoDateTime | null;
  created_at: IsoDateTime;
}

export interface AdminSession {
  admin: Admin;
  permissions: Permission[];
  csrf_token: string;
  idle_timeout_seconds: number;
  expires_at: IsoDateTime;
  elevated_until: IsoDateTime | null;
  recovery_codes_left: number;
}

export interface Challenge {
  challenge_token: string;
  expires_in: number;
}

export interface SetupStart {
  email: string;
  full_name: string;
  totp_secret: string;
  otpauth_uri: string;
}

export interface RecoveryCodes {
  recovery_codes: string[];
}

export interface BrowserSession {
  id: Uuid;
  created_at: IsoDateTime;
  last_seen_at: IsoDateTime;
  expires_at: IsoDateTime;
  ip: string | null;
  user_agent: string | null;
  is_current: boolean;
}

export interface TeamMember extends Admin {
  is_set_up: boolean;
  is_locked: boolean;
  setup_pending: boolean;
}

export interface SetupLink {
  member: TeamMember;
  setup_url: string;
}

// --- Dashboard -----------------------------------------------------------------------------------

export interface Metric {
  current: number;
  previous: number;
}

export type Sport = "football" | "basketball" | "tennis" | "padel" | "volleyball";

export interface Dashboard {
  days: number;
  timezone: string;
  currency: string;
  users: { total: number; players: number; owners: number; suspended: number; unverified: number; new: Metric };
  venues: {
    visible: number;
    hidden: number;
    suspended: number;
    to_check: number;
    fields: number;
    online_payments_ready: number;
  };
  bookings: {
    created: Metric;
    confirmed: Metric;
    cancelled: Metric;
    booked_value_cents: Metric;
    app_share_percent: number;
  };
  payments: {
    card_volume_cents: Metric;
    refunded_cents: Metric;
    failed: Metric;
    platform_fee_percent: number;
    estimated_fees_cents: number;
  };
  series: { day: IsoDate; sign_ups: number; bookings: number; booked_value_cents: number }[];
  sports: { sport: Sport; bookings: number }[];
  top_venues: { id: Uuid; name: string; city: string; bookings: number; booked_value_cents: number }[];
  attention: { venues_to_check: number; low_reviews_7d: number; failed_payments_7d: number; suspended_users: number };
}

// --- Users ---------------------------------------------------------------------------------------

export type UserRole = "player" | "owner" | "admin";
export type UserStatus = "active" | "suspended" | "unverified" | "deleted";

export interface UserItem {
  id: Uuid;
  email: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  email_verified: boolean;
  providers: string[];
  created_at: IsoDateTime;
  last_login_at: IsoDateTime | null;
}

export interface AppSession {
  id: Uuid;
  device_name: string | null;
  auth_method: string | null;
  started_at: IsoDateTime;
  last_active_at: IsoDateTime;
  current: boolean;
}

export interface UserDetail extends UserItem {
  locale: string;
  has_password: boolean;
  suspended_at: IsoDateTime | null;
  suspension_reason: string | null;
  deleted_at: IsoDateTime | null;
  terms_version: string | null;
  terms_accepted_at: IsoDateTime | null;
  stats: { bookings: number; upcoming: number; cancelled_by_player: number; no_shows: number; paid_cents: number; reviews: number };
  venues: { id: Uuid; name: string; city: string; is_active: boolean; is_suspended: boolean }[];
  sessions: AppSession[];
  recent_bookings: BookingItem[];
  reviews: { id: Uuid; company_id: Uuid; company_name: string; rating: number; comment: string | null; created_at: IsoDateTime }[];
}

// --- Venues --------------------------------------------------------------------------------------

export type VenueStatus = "visible" | "hidden" | "suspended" | "to_check";

export interface VenueItem {
  id: Uuid;
  name: string;
  city: string;
  address: string;
  logo_url: string | null;
  owner_id: Uuid;
  owner_name: string;
  owner_email: string;
  is_active: boolean;
  is_suspended: boolean;
  reviewed_at: IsoDateTime | null;
  rating_avg: number;
  rating_count: number;
  field_count: number;
  sports: Sport[];
  online_payments_ready: boolean;
  created_at: IsoDateTime;
}

export interface VenueField {
  id: Uuid;
  name: string;
  sport: Sport;
  surface: string;
  is_indoor: boolean;
  has_lighting: boolean;
  players_per_side: number | null;
  base_price_cents: number;
  is_active: boolean;
  photo_count: number;
}

export interface VenueDetail extends VenueItem {
  description: string | null;
  phone: string;
  email: string | null;
  website: string | null;
  postal_code: string | null;
  country: string;
  timezone: string;
  latitude: number | null;
  longitude: number | null;
  cover_url: string | null;
  amenities: string[];
  cancellation_hours: number;
  allow_on_site_payment: boolean;
  allow_online_payment: boolean;
  stripe_account_id: string | null;
  stripe_charges_enabled: boolean;
  suspended_at: IsoDateTime | null;
  suspension_reason: string | null;
  reviewed_by_name: string | null;
  owner: UserItem;
  fields: VenueField[];
  stats: {
    bookings_30d: number;
    revenue_30d_cents: number;
    cancelled_30d: number;
    no_shows_30d: number;
    upcoming: number;
    leagues: number;
    promotions_active: number;
  };
  currency: string;
}

// --- Bookings and payments -----------------------------------------------------------------------

export type BookingStatus = "pending_payment" | "confirmed" | "cancelled" | "expired";
export type PaymentStatus = "unpaid" | "paid" | "refunded";
export type PaymentMethod = "online" | "on_site";
export type BookingSource = "app" | "phone" | "walk_in";
export type PaymentState =
  | "requires_payment"
  | "succeeded"
  | "failed"
  | "canceled"
  | "refunded"
  | "partially_refunded";

export interface BookingItem {
  id: Uuid;
  reference: string;
  company_id: Uuid;
  company_name: string;
  field_name: string;
  sport: Sport;
  timezone: string;
  start_at: IsoDateTime;
  end_at: IsoDateTime;
  status: BookingStatus;
  source: BookingSource;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  price_cents: number;
  currency: string;
  customer_name: string;
  customer_email: string | null;
  user_id: Uuid | null;
  no_show: boolean;
  created_at: IsoDateTime;
}

export interface Payment {
  id: Uuid;
  booking_id: Uuid;
  provider: string;
  provider_payment_id: string;
  amount_cents: number;
  refunded_cents: number;
  currency: string;
  state: PaymentState;
  failure_message: string | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

export interface PaymentItem extends Payment {
  booking_reference: string;
  company_id: Uuid;
  company_name: string;
  customer_name: string;
}

export interface BookingDetail extends BookingItem {
  field_id: Uuid;
  slot_count: number;
  customer_phone: string | null;
  notes: string | null;
  discount_cents: number;
  promotion_name: string | null;
  cancelled_at: IsoDateTime | null;
  cancelled_by: "player" | "company" | "system" | null;
  cancellation_reason: string | null;
  hold_expires_at: IsoDateTime | null;
  series_id: Uuid | null;
  owner_id: Uuid;
  owner_name: string;
  company_phone: string;
  company_email: string | null;
  payments: Payment[];
  refundable_cents: number;
  can_cancel: boolean;
}

// --- Reviews and leagues -------------------------------------------------------------------------

export interface Review {
  id: Uuid;
  company_id: Uuid;
  company_name: string;
  user_id: Uuid;
  author_name: string;
  author_email: string;
  rating: number;
  comment: string | null;
  owner_reply: string | null;
  owner_replied_at: IsoDateTime | null;
  created_at: IsoDateTime;
  updated_at: IsoDateTime;
}

export interface LeagueItem {
  id: Uuid;
  name: string;
  season: string | null;
  sport: Sport;
  format: "round_robin" | "knockout" | "groups_knockout" | "custom";
  is_public: boolean;
  company_id: Uuid | null;
  company_name: string | null;
  teams: number;
  matches: number;
  completed_matches: number;
  members: number;
  created_at: IsoDateTime;
}

export interface LeagueDetail extends LeagueItem {
  description: string | null;
  timezone: string;
  accepts_requests: boolean;
  coordinators: { user_id: Uuid; full_name: string; email: string; role: string }[];
}

// --- Audit log -----------------------------------------------------------------------------------

export interface AuditEntry {
  id: number;
  created_at: IsoDateTime;
  admin_id: Uuid | null;
  admin_email: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  target_label: string | null;
  reason: string | null;
  details: Record<string, unknown>;
  ip: string | null;
  user_agent: string | null;
  request_id: string | null;
}

// --- Growth --------------------------------------------------------------------------------------

export interface DayNumbers {
  signed_up: number;
  active_users: number;
  returning_users: number;
  bookings: number;
  booked_value_cents: number;
  first_bookings: number;
}

export interface Growth {
  days: number;
  timezone: string;
  currency: string;
  today: DayNumbers;
  yesterday: DayNumbers;
  active: { daily: number; weekly: number; monthly: number; stickiness_percent: number };
  activity: { day: IsoDate; new_users: number; returning_users: number }[];
  activation: { signed_up: number; booked_in_first_week: number; percent: number };
  sign_up_methods: { method: "email" | "google" | "facebook"; users: number }[];
  retention: { week_start: IsoDate; users: number; weeks: number[] }[];
  bookers: {
    bookers: number;
    repeat_bookers: number;
    repeat_percent: number;
    returning_bookers: number;
    bookings_per_booker: number;
  };
  health: {
    bookings: number;
    cancelled_by_player: number;
    cancelled_by_venue: number;
    cancelled_by_platform: number;
    cancellation_percent: number;
    no_show_percent: number;
    venues_with_bookings: number;
    live_venues: number;
  };
  peak_hours: { weekday: number; hour: number; bookings: number }[];
  cities: { city: string; venues: number; bookings: number; booked_value_cents: number }[];
}
