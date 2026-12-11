import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { bookingsApi } from "@/api/endpoints/bookings";
import type { PaymentItem } from "@/api/types";
import { Badge } from "@/components/Badge/Badge";
import type { Column } from "@/components/DataTable/DataTable";
import { TextField } from "@/components/FormField/FormField";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Select } from "@/components/Select/Select";
import { useListParams } from "@/hooks/useListParams";
import { useOptions } from "@/hooks/useOptions";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDateTime, formatMoney } from "@/lib/format";
import { paymentStateTone } from "@/lib/status";

const FILTERS = ["q", "state", "date_from", "date_to"] as const;

export function PaymentsPage() {
  const { t, locale, label } = useI18n();
  const navigate = useNavigate();
  const options = useOptions();
  const list = useListParams(FILTERS);

  const query = useQuery({
    queryKey: ["payments", list.query],
    queryFn: ({ signal }) => bookingsApi.payments(list.query, signal),
    placeholderData: (previous) => previous,
  });

  const columns: Column<PaymentItem>[] = [
    {
      key: "date",
      header: t("payments.date"),
      cell: (payment) => <span className="whitespace-nowrap">{formatDateTime(payment.created_at, locale)}</span>,
    },
    {
      key: "booking",
      header: t("bookings.reference"),
      cell: (payment) => (
        <div className="min-w-0">
          <p className="font-mono text-sm font-semibold">{payment.booking_reference}</p>
          <p className="truncate text-xs text-fg-muted">{payment.company_name}</p>
        </div>
      ),
    },
    { key: "customer", header: t("bookings.customer"), hideOnMobile: true, cell: (payment) => payment.customer_name },
    {
      key: "stripe",
      header: t("payments.stripeId"),
      hideOnMobile: true,
      cell: (payment) => <span className="font-mono text-xs text-fg-muted">{payment.provider_payment_id}</span>,
    },
    {
      key: "state",
      header: t("payments.state"),
      cell: (payment) => (
        <div>
          <Badge tone={paymentStateTone[payment.state]}>{label("paymentState", payment.state)}</Badge>
          {payment.failure_message && <p className="mt-1 max-w-56 truncate text-xs text-danger">{payment.failure_message}</p>}
        </div>
      ),
    },
    {
      key: "amount",
      header: t("payments.amount"),
      align: "right",
      cell: (payment) => (
        <div>
          <p className="font-medium">{formatMoney(payment.amount_cents, payment.currency, locale)}</p>
          {payment.refunded_cents > 0 && (
            <p className="text-xs text-fg-muted">
              {t("bookings.refunded", { amount: formatMoney(payment.refunded_cents, payment.currency, locale) })}
            </p>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={t("payments.title")} subtitle={t("payments.subtitle")} />
      <ListView
        toolbar={
          <>
            <SearchInput
              value={list.values.q}
              onChange={(value) => list.set("q", value)}
              placeholder={t("payments.search")}
              className="min-w-60 flex-1"
            />
            <Select
              label={t("payments.state")}
              value={list.values.state}
              onChange={(value) => list.set("state", value)}
              options={options("paymentState", [
                "requires_payment",
                "succeeded",
                "failed",
                "canceled",
                "refunded",
                "partially_refunded",
              ])}
            />
            <TextField
              type="date"
              label={t("bookings.dateFrom")}
              value={list.values.date_from}
              onChange={(event) => list.set("date_from", event.target.value)}
              wrapperClassName="w-40"
            />
            <TextField
              type="date"
              label={t("bookings.dateTo")}
              value={list.values.date_to}
              min={list.values.date_from || undefined}
              onChange={(event) => list.set("date_to", event.target.value)}
              wrapperClassName="w-40"
            />
          </>
        }
        data={query.data}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        columns={columns}
        rowKey={(payment) => payment.id}
        onRowClick={(payment) => navigate(`/bookings/${payment.booking_id}`)}
        rowLabel={(payment) => payment.booking_reference}
        caption={t("payments.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
      />
    </>
  );
}
