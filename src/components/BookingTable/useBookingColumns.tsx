import type { BookingItem } from "@/api/types";
import { Badge } from "@/components/Badge/Badge";
import type { Column } from "@/components/DataTable/DataTable";
import { SportBadge } from "@/components/SportBadge/SportBadge";
import { useI18n } from "@/i18n/I18nProvider";
import { formatMoney, formatTimeRange } from "@/lib/format";
import { bookingStatusTone, paymentStatusTone } from "@/lib/status";

/** Booking columns, shared by the bookings list and the user and venue pages. */
export function useBookingColumns(options: { venue?: boolean; customer?: boolean } = {}): Column<BookingItem>[] {
  const { t, locale, label } = useI18n();
  const { venue = true, customer = true } = options;

  const columns: (Column<BookingItem> | false)[] = [
    {
      key: "reference",
      header: t("bookings.reference"),
      cell: (booking) => <span className="font-mono text-sm font-semibold">{booking.reference}</span>,
    },
    {
      key: "when",
      header: t("bookings.when"),
      cell: (booking) => (
        <div className="min-w-0">
          <p className="whitespace-nowrap">{formatTimeRange(booking.start_at, booking.end_at, locale, booking.timezone)}</p>
          <SportBadge sport={booking.sport} />
        </div>
      ),
    },
    venue && {
      key: "venue",
      header: t("bookings.venue"),
      hideOnMobile: true,
      cell: (booking) => (
        <div className="min-w-0">
          <p className="truncate font-medium">{booking.company_name}</p>
          <p className="truncate text-xs text-fg-muted">{booking.field_name}</p>
        </div>
      ),
    },
    customer && {
      key: "customer",
      header: t("bookings.customer"),
      hideOnMobile: true,
      cell: (booking) => (
        <div className="min-w-0">
          <p className="truncate">{booking.customer_name}</p>
          <p className="truncate text-xs text-fg-muted">{label("source", booking.source)}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: t("bookings.status"),
      cell: (booking) => (
        <div className="flex flex-wrap gap-1">
          <Badge tone={bookingStatusTone[booking.status]}>{label("bookingStatus", booking.status)}</Badge>
          {booking.no_show && <Badge tone="danger">{t("bookings.noShow")}</Badge>}
        </div>
      ),
    },
    {
      key: "price",
      header: t("bookings.price"),
      align: "right",
      cell: (booking) => (
        <div>
          <p className="font-medium">{formatMoney(booking.price_cents, booking.currency, locale)}</p>
          <p className="text-xs">
            <Badge tone={paymentStatusTone[booking.payment_status]}>
              {label("paymentMethod", booking.payment_method)} · {label("paymentStatus", booking.payment_status)}
            </Badge>
          </p>
        </div>
      ),
    },
  ];
  return columns.filter((column): column is Column<BookingItem> => column !== false);
}
