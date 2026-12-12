import { useQuery } from "@tanstack/react-query";

import { bookingsApi } from "@/api/endpoints/bookings";
import { useBookingColumns } from "@/components/BookingTable/useBookingColumns";
import { DateRangeFilter } from "@/components/DateRangeFilter/DateRangeFilter";
import { FilterSelect } from "@/components/FilterSelect/FilterSelect";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { useListParams } from "@/hooks/useListParams";
import { useOptions } from "@/hooks/useOptions";
import { useLinkedFilterChips } from "@/hooks/useLinkedFilterChips";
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
  const options = useOptions();
  const list = useListParams(FILTERS);
  const chips = useLinkedFilterChips(list.values, list.set);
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
        search={
          <SearchInput
            value={list.values.q}
            onChange={(value) => list.set("q", value)}
            placeholder={t("bookings.search")}
          />
        }
        chips={chips}
        toolbar={
          <>
            <FilterSelect
              label={t("bookings.status")}
              value={list.values.status}
              onChange={(value) => list.set("status", value)}
              options={options("bookingStatus", ["pending_payment", "confirmed", "cancelled", "expired"])}
            />
            <FilterSelect
              label={t("bookings.payment")}
              value={list.values.payment_status}
              onChange={(value) => list.set("payment_status", value)}
              options={options("paymentStatus", ["unpaid", "paid", "refunded"])}
            />
            <FilterSelect
              label={t("bookings.method")}
              value={list.values.payment_method}
              onChange={(value) => list.set("payment_method", value)}
              options={options("paymentMethod", ["online", "on_site"])}
            />
            <FilterSelect
              label={t("bookings.source")}
              value={list.values.source}
              onChange={(value) => list.set("source", value)}
              options={options("source", ["app", "phone", "walk_in"])}
            />
            <DateRangeFilter
              label={t("bookings.when")}
              from={list.values.date_from}
              to={list.values.date_to}
              onChange={(from, to) => list.setMany({ date_from: from, date_to: to })} future
            />
          </>
        }
        data={query.data}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        columns={columns}
        rowKey={(booking) => booking.id}
        rowHref={(booking) => `/bookings/${booking.id}`}
        rowLabel={(booking) => booking.reference}
        caption={t("bookings.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
      />
    </>
  );
}
