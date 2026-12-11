import type {
  BookingStatus,
  PaymentState,
  PaymentStatus,
  UserStatus,
  VenueItem,
  VenueStatus,
} from "@/api/types";
import type { Tone } from "@/components/Badge/Badge";

/** Badge colours for the statuses the API returns. */

export const userStatusTone: Record<UserStatus, Tone> = {
  active: "success",
  suspended: "danger",
  unverified: "warning",
  deleted: "neutral",
};

export const venueStatusTone: Record<VenueStatus, Tone> = {
  visible: "success",
  hidden: "neutral",
  suspended: "danger",
  to_check: "warning",
};

export const bookingStatusTone: Record<BookingStatus, Tone> = {
  pending_payment: "warning",
  confirmed: "success",
  cancelled: "danger",
  expired: "neutral",
};

export const paymentStatusTone: Record<PaymentStatus, Tone> = {
  unpaid: "neutral",
  paid: "success",
  refunded: "info",
};

export const paymentStateTone: Record<PaymentState, Tone> = {
  requires_payment: "neutral",
  succeeded: "success",
  failed: "danger",
  canceled: "neutral",
  refunded: "info",
  partially_refunded: "info",
};

export function venueStatus(venue: Pick<VenueItem, "is_suspended" | "is_active" | "reviewed_at">): VenueStatus {
  if (venue.is_suspended) return "suspended";
  if (!venue.is_active) return "hidden";
  return "visible";
}
