import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { bookingsApi } from "@/api/endpoints/bookings";
import type { BookingDetail } from "@/api/types";
import { useSession } from "@/auth/SessionProvider";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { AuditLink } from "@/components/AuditLink/AuditLink";
import { Badge } from "@/components/Badge/Badge";
import { Banner } from "@/components/Banner/Banner";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { DescriptionList } from "@/components/DescriptionList/DescriptionList";
import { TextField } from "@/components/FormField/FormField";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { SportBadge } from "@/components/SportBadge/SportBadge";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDateTime, formatMoney, formatTimeRange, parseAmount } from "@/lib/format";
import { bookingStatusTone, paymentStateTone, paymentStatusTone } from "@/lib/status";

type Dialog = "cancel" | "refund" | null;

export function BookingDetailPage() {
  const { id = "" } = useParams();
  const { t } = useI18n();
  const query = useQuery({ queryKey: ["booking", id], queryFn: ({ signal }) => bookingsApi.get(id, signal) });
  return (
    <>
      {!query.data && <PageHeader title={t("bookings.title")} back={{ to: "/bookings", label: t("bookings.title") }} />}
      <QueryState isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()}>
        {query.data && <BookingView booking={query.data} />}
      </QueryState>
    </>
  );
}

function BookingView({ booking }: { booking: BookingDetail }) {
  const { t, locale, label } = useI18n();
  const { can } = useSession();
  const run = useAdminAction();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [amount, setAmount] = useState("");

  const money = (cents: number) => formatMoney(cents, booking.currency, locale);
  const invalidate = [["booking", booking.id], ["bookings"], ["payments"]];
  const parsedAmount = parseAmount(amount);
  const amountValid = amount.trim() === "" || (parsedAmount !== null && parsedAmount > 0 && parsedAmount <= booking.refundable_cents);

  return (
    <>
      <PageHeader
        back={{ to: "/bookings", label: t("bookings.title") }}
        title={<span className="font-mono">{booking.reference}</span>}
        subtitle={`${booking.company_name} · ${booking.field_name}`}
        meta={
          <>
            <Badge tone={bookingStatusTone[booking.status]}>{label("bookingStatus", booking.status)}</Badge>
            <Badge tone={paymentStatusTone[booking.payment_status]}>
              {label("paymentMethod", booking.payment_method)} · {label("paymentStatus", booking.payment_status)}
            </Badge>
            {booking.no_show && <Badge tone="danger">{t("bookings.noShow")}</Badge>}
            {booking.series_id && <Badge tone="info">{t("bookings.series")}</Badge>}
          </>
        }
        actions={
          <>
            <AuditLink targetId={booking.id} />
            {can("refund") && booking.refundable_cents > 0 && (
              <Button
                variant="secondary"
                icon="card"
                onClick={() => {
                  setAmount("");
                  setDialog("refund");
                }}
              >
                {t("bookings.refund")}
              </Button>
            )}
            {can("manage_bookings") && booking.can_cancel && (
              <Button variant="danger" icon="close" onClick={() => setDialog("cancel")}>
                {t("bookings.cancel")}
              </Button>
            )}
          </>
        }
      />

      {booking.status === "cancelled" && (
        <Banner
          tone="info"
          title={`${t("bookings.cancelled")} ${formatDateTime(booking.cancelled_at, locale)}${
            booking.cancelled_by ? ` ${t("bookings.cancelledBy", { who: label("cancelledBy", booking.cancelled_by) })}` : ""
          }`}
        >
          {booking.cancellation_reason}
        </Banner>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card title={t("common.details")}>
            <DescriptionList
              items={[
                {
                  label: t("bookings.when"),
                  value: (
                    <>
                      <span className="block">{formatTimeRange(booking.start_at, booking.end_at, locale, booking.timezone)}</span>
                      <span className="text-xs text-fg-muted">
                        {booking.timezone} · {t(booking.slot_count === 1 ? "bookings.slot" : "bookings.slots", { n: booking.slot_count })}
                      </span>
                    </>
                  ),
                },
                { label: t("common.sport"), value: <SportBadge sport={booking.sport} /> },
                {
                  label: t("bookings.price"),
                  value: (
                    <>
                      <span className="font-semibold">{money(booking.price_cents)}</span>
                      {booking.discount_cents > 0 && (
                        <span className="block text-xs text-fg-muted">
                          {t("bookings.discount")}: −{money(booking.discount_cents)}
                          {booking.promotion_name ? ` (${booking.promotion_name})` : ""}
                        </span>
                      )}
                    </>
                  ),
                },
                { label: t("bookings.source"), value: label("source", booking.source) },
                { label: t("bookings.created"), value: formatDateTime(booking.created_at, locale) },
                booking.hold_expires_at && booking.status === "pending_payment"
                  ? { label: t("bookingStatus.pending_payment"), value: formatDateTime(booking.hold_expires_at, locale) }
                  : null,
              ].filter((item) => item !== null)}
            />
            {booking.notes && (
              <div className="mt-5 rounded-xl bg-surface-muted p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{t("bookings.notes")}</p>
                <p className="mt-1 whitespace-pre-line text-sm">{booking.notes}</p>
              </div>
            )}
          </Card>

          <Card title={t("bookings.payments")} padded={false}>
            {booking.payments.length === 0 ? (
              <p className="px-5 py-6 text-sm text-fg-muted">{t("bookings.noPayments")}</p>
            ) : (
              <ul className="divide-y divide-line">
                {booking.payments.map((payment) => (
                  <li key={payment.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs text-fg-muted">{payment.provider_payment_id}</p>
                      <p className="text-xs text-fg-subtle">{formatDateTime(payment.created_at, locale)}</p>
                      {payment.failure_message && <p className="mt-1 text-xs text-danger">{payment.failure_message}</p>}
                    </div>
                    <Badge tone={paymentStateTone[payment.state]}>{label("paymentState", payment.state)}</Badge>
                    <div className="text-right tabular-nums">
                      <p className="font-semibold">{money(payment.amount_cents)}</p>
                      {payment.refunded_cents > 0 && (
                        <p className="text-xs text-fg-muted">{t("bookings.refunded", { amount: money(payment.refunded_cents) })}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card title={t("bookings.customer")}>
            <p className="font-medium">{booking.customer_name}</p>
            <p className="mt-1 text-sm text-fg-muted">{[booking.customer_email, booking.customer_phone].filter(Boolean).join(" · ")}</p>
            {booking.user_id && (
              <Link to={`/users/${booking.user_id}`} className="mt-3 inline-block text-sm font-medium text-accent hover:underline">
                {t("bookings.viewUser")}
              </Link>
            )}
          </Card>
          <Card title={t("bookings.venueContact")}>
            <Link to={`/venues/${booking.company_id}`} className="font-medium hover:underline">
              {booking.company_name}
            </Link>
            <p className="mt-1 text-sm text-fg-muted">{[booking.company_phone, booking.company_email].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 text-sm">
              {t("venues.owner")}:{" "}
              <Link to={`/users/${booking.owner_id}`} className="font-medium text-accent hover:underline">
                {booking.owner_name}
              </Link>
            </p>
          </Card>
        </div>
      </div>

      <ActionDialog
        open={dialog === "cancel"}
        onClose={() => setDialog(null)}
        title={t("bookings.cancel")}
        description={t("bookings.cancelHint")}
        confirmLabel={t("bookings.cancel")}
        tone="danger"
        onConfirm={(reason) => run(() => bookingsApi.cancel(booking.id, reason), { success: t("bookings.done.cancelled"), invalidate })}
      />
      <ActionDialog
        open={dialog === "refund"}
        onClose={() => setDialog(null)}
        title={t("bookings.refund")}
        description={t("bookings.refundHint")}
        confirmLabel={t("bookings.refund")}
        canConfirm={amountValid}
        onConfirm={(reason) =>
          run(() => bookingsApi.refund(booking.id, reason, amount.trim() ? parsedAmount : null), {
            success: t("bookings.done.refunded"),
            invalidate,
          })
        }
      >
        <TextField
          label={t("bookings.amount")}
          hint={t("bookings.amountHint", { max: money(booking.refundable_cents) })}
          error={amountValid ? undefined : t("error.refund_too_large")}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          inputMode="decimal"
          placeholder={(booking.refundable_cents / 100).toFixed(2)}
        />
      </ActionDialog>
    </>
  );
}
