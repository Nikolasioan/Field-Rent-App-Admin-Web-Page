import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { bookingsApi } from "@/api/endpoints/bookings";
import { useBookingColumns } from "@/components/BookingTable/useBookingColumns";
import { TextField } from "@/components/FormField/FormField";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { Select } from "@/components/Select/Select";
import { useListParams } from "@/hooks/useListParams";
import { useOptions } from "@/hooks/useOptions";
import { useI18n } from "@/i18n/I18nProvider";

const FILTERS = [
  "q",
  "status",
  "payment_status",
  "payment_method",
  "source",
  "company_id",
  "user_id",
  "date_from",
  "date_to",
] as const;

export function BookingsPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const options = useOptions();
  const list = useListParams(FILTERS);
  const columns = useBookingColumns();

  const query = useQuery({
    queryKey: ["bookings", list.query],
    queryFn: ({ signal }) => bookingsApi.list(list.query, signal),
    placeholderData: (previous) => previous,
  });

  return (
    <>
      <PageHeader title={t("bookings.title")} subtitle={t("bookings.subtitle")} />
      <ListView
        toolbar={
          <>
            <SearchInput
              value={list.values.q}
              onChange={(value) => list.set("q", value)}
              placeholder={t("bookings.search")}
              className="min-w-full flex-1 md:min-w-72"
            />
            <Select
              label={t("bookings.status")}
              value={list.values.status}
              onChange={(value) => list.set("status", value)}
              options={options("bookingStatus", ["pending_payment", "confirmed", "cancelled", "expired"])}
            />
            <Select
              label={t("bookings.payment")}
              value={list.values.payment_status}
              onChange={(value) => list.set("payment_status", value)}
              options={options("paymentStatus", ["unpaid", "paid", "refunded"])}
            />
            <Select
              label={t("bookings.method")}
              value={list.values.payment_method}
              onChange={(value) => list.set("payment_method", value)}
              options={options("paymentMethod", ["online", "on_site"])}
            />
            <Select
              label={t("bookings.source")}
              value={list.values.source}
              onChange={(value) => list.set("source", value)}
              options={options("source", ["app", "phone", "walk_in"])}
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
        rowKey={(booking) => booking.id}
        onRowClick={(booking) => navigate(`/bookings/${booking.id}`)}
        rowLabel={(booking) => booking.reference}
        caption={t("bookings.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
      />
    </>
  );
}
