import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router";

import { venuesApi } from "@/api/endpoints/venues";
import type { VenueDetail } from "@/api/types";
import { useSession } from "@/auth/SessionProvider";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { AuditLink } from "@/components/AuditLink/AuditLink";
import { Avatar } from "@/components/Avatar/Avatar";
import { Badge } from "@/components/Badge/Badge";
import { Banner } from "@/components/Banner/Banner";
import { Button, ButtonLink } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { Checkbox } from "@/components/Checkbox/Checkbox";
import { DescriptionList } from "@/components/DescriptionList/DescriptionList";
import { Icon } from "@/components/Icon/Icon";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { StatGrid } from "@/components/StatGrid/StatGrid";
import { Stars } from "@/components/Stars/Stars";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate, formatDateTime, formatMoney, formatNumber } from "@/lib/format";
import { safeExternalUrl } from "@/lib/safeUrl";
import { venueStatus, venueStatusTone } from "@/lib/status";

import { FieldList } from "./FieldList";

type Dialog = "checked" | "suspend" | "reinstate" | null;

export function VenueDetailPage() {
  const { id = "" } = useParams();
  const { t } = useI18n();
  const query = useQuery({ queryKey: ["venue", id], queryFn: ({ signal }) => venuesApi.get(id, signal) });
  return (
    <>
      {!query.data && <PageHeader title={t("venues.title")} back={{ to: "/venues", label: t("venues.title") }} />}
      <QueryState isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()}>
        {query.data && <VenueView venue={query.data} />}
      </QueryState>
    </>
  );
}

function VenueView({ venue }: { venue: VenueDetail }) {
  const { t, locale, label } = useI18n();
  const { can } = useSession();
  const run = useAdminAction();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notify, setNotify] = useState(true);
  const [cancelUpcoming, setCancelUpcoming] = useState(false);
  const [makeVisible, setMakeVisible] = useState(true);

  const status = venueStatus(venue);
  const website = safeExternalUrl(venue.website);
  const manage = can("manage_venues");
  const invalidate = [["venue", venue.id], ["venues"], ["dashboard"]];
  const money = (cents: number) => formatMoney(cents, venue.currency, locale);

  const open = (next: Dialog) => {
    setNotify(true);
    setCancelUpcoming(false);
    setMakeVisible(true);
    setDialog(next);
  };

  return (
    <>
      <PageHeader
        back={{ to: "/venues", label: t("venues.title") }}
        leading={<Avatar name={venue.name} size="lg" square />}
        title={venue.name}
        subtitle={`${venue.address}, ${venue.city}`}
        meta={
          <>
            <Badge tone={venueStatusTone[status]}>{label("venueStatus", status)}</Badge>
            {venue.reviewed_at ? (
              <Badge tone="success">
                <Icon name="check" size={12} />
                {t("venues.checked", {
                  date: formatDate(venue.reviewed_at, locale),
                  name: venue.reviewed_by_name ?? t("audit.system"),
                })}
              </Badge>
            ) : (
              <Badge tone="warning">{t("venues.notChecked")}</Badge>
            )}
            {venue.rating_count > 0 && (
              <span className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
                <Stars rating={venue.rating_avg} />
                {venue.rating_avg.toFixed(1)} ({venue.rating_count})
              </span>
            )}
          </>
        }
        actions={
          <>
            <AuditLink targetId={venue.id} />
            {manage && !venue.reviewed_at && !venue.is_suspended && (
              <Button variant="volt" icon="check" onClick={() => open("checked")}>
                {t("venues.markChecked")}
              </Button>
            )}
            {manage &&
              (venue.is_suspended ? (
                <Button icon="check" onClick={() => open("reinstate")}>
                  {t("venues.reinstate")}
                </Button>
              ) : (
                <Button variant="danger" icon="lock" onClick={() => open("suspend")}>
                  {t("venues.suspend")}
                </Button>
              ))}
          </>
        }
      />

      {venue.is_suspended && (
        <Banner tone="danger" title={t("venues.suspendedBanner", { date: formatDateTime(venue.suspended_at, locale) })}>
          {venue.suspension_reason}
        </Banner>
      )}

      <div className="flex flex-col gap-6">
        <StatGrid
          items={[
            { label: t("venues.stats.bookings"), value: formatNumber(venue.stats.bookings_30d, locale) },
            { label: t("venues.stats.revenue"), value: money(venue.stats.revenue_30d_cents) },
            { label: t("venues.stats.cancelled"), value: formatNumber(venue.stats.cancelled_30d, locale) },
            { label: t("venues.stats.noShows"), value: formatNumber(venue.stats.no_shows_30d, locale) },
            { label: t("venues.stats.upcoming"), value: formatNumber(venue.stats.upcoming, locale) },
            { label: t("venues.stats.leagues"), value: formatNumber(venue.stats.leagues, locale) },
          ]}
        />

        <div className="flex flex-wrap gap-2">
          <ButtonLink to={`/bookings?company_id=${venue.id}`} icon="calendar" size="sm">
            {t("venues.viewBookings")}
          </ButtonLink>
          <ButtonLink to={`/reviews?company_id=${venue.id}`} icon="star" size="sm">
            {t("venues.viewReviews")}
          </ButtonLink>
          {venue.stats.leagues > 0 && (
            <ButtonLink to={`/leagues?company_id=${venue.id}`} icon="trophy" size="sm">
              {t("nav.leagues")}
            </ButtonLink>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            {venue.description && (
              <Card title={t("common.details")}>
                <p className="whitespace-pre-line text-sm text-fg-muted">{venue.description}</p>
              </Card>
            )}
            <Card title={t("venues.fields")} padded={false}>
              <FieldList fields={venue.fields} currency={venue.currency} />
            </Card>
            <Card title={t("venues.policy")}>
              <DescriptionList
                items={[
                  {
                    label: t("venues.cancellation"),
                    value: t("venues.cancellationHours", { hours: venue.cancellation_hours }),
                  },
                  {
                    label: t("venues.payments"),
                    value: [
                      venue.allow_on_site_payment ? t("venues.payAtVenue") : null,
                      venue.allow_online_payment ? t("venues.payOnline") : null,
                    ]
                      .filter(Boolean)
                      .join(" · "),
                  },
                  {
                    label: t("venues.stripe"),
                    value: venue.stripe_account_id ? (
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs">{venue.stripe_account_id}</span>
                        <Badge tone={venue.stripe_charges_enabled ? "success" : "warning"}>
                          {venue.stripe_charges_enabled ? t("venues.stripeReady") : t("venues.stripeNotReady")}
                        </Badge>
                      </span>
                    ) : (
                      "—"
                    ),
                  },
                  { label: t("venues.stats.promotions"), value: formatNumber(venue.stats.promotions_active, locale) },
                  {
                    label: t("venues.amenities"),
                    value: venue.amenities.length ? venue.amenities.map((a) => a.replaceAll("_", " ")).join(", ") : "—",
                  },
                  { label: t("venues.created"), value: formatDateTime(venue.created_at, locale) },
                ]}
              />
            </Card>
          </div>

          <div className="flex flex-col gap-6">
            <Card title={t("venues.owner")}>
              <Link to={`/users/${venue.owner.id}`} className="group flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-surface-muted text-fg-muted">
                  <Icon name="user" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-medium group-hover:underline">{venue.owner.full_name}</span>
                  <span className="block truncate text-xs text-fg-muted">{venue.owner.email}</span>
                </span>
              </Link>
              {venue.owner.phone && <p className="mt-3 text-sm text-fg-muted">{venue.owner.phone}</p>}
            </Card>
            <Card title={t("venues.contact")}>
              <DescriptionList
                items={[
                  { label: t("login.email"), value: venue.email },
                  { label: t("venues.phone"), value: venue.phone },
                  {
                    label: t("venues.website"),
                    value: website ? (
                      <a href={website} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                        {website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      </a>
                    ) : (
                      venue.website
                    ),
                  },
                  {
                    label: t("venues.address"),
                    value: [venue.address, venue.postal_code, venue.city, venue.country].filter(Boolean).join(", "),
                  },
                ]}
              />
              {venue.latitude !== null && venue.longitude !== null && (
                <a
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                  href={`https://www.openstreetmap.org/?mlat=${venue.latitude}&mlon=${venue.longitude}#map=17/${venue.latitude}/${venue.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="external" size={16} />
                  OpenStreetMap
                </a>
              )}
            </Card>
          </div>
        </div>
      </div>

      <ActionDialog
        open={dialog === "checked"}
        onClose={() => setDialog(null)}
        title={t("venues.markChecked")}
        description={t("venues.markCheckedHint")}
        confirmLabel={t("venues.markChecked")}
        requireReason={false}
        onConfirm={() => run(() => venuesApi.markChecked(venue.id), { success: t("venues.done.checked"), invalidate })}
      />
      <ActionDialog
        open={dialog === "suspend"}
        onClose={() => setDialog(null)}
        title={t("venues.suspend")}
        description={t("venues.suspendHint")}
        confirmLabel={t("venues.suspend")}
        tone="danger"
        onConfirm={(reason) =>
          run(
            () => venuesApi.suspend(venue.id, { reason, cancel_upcoming_bookings: cancelUpcoming, notify }),
            { success: t("venues.done.suspended"), invalidate },
          )
        }
      >
        {venue.stats.upcoming > 0 && (
          <Checkbox
            checked={cancelUpcoming}
            onChange={setCancelUpcoming}
            label={t("venues.cancelUpcoming", { count: venue.stats.upcoming })}
          />
        )}
        <Checkbox checked={notify} onChange={setNotify} label={t("common.notify")} />
      </ActionDialog>
      <ActionDialog
        open={dialog === "reinstate"}
        onClose={() => setDialog(null)}
        title={t("venues.reinstate")}
        description={t("venues.reinstateHint")}
        confirmLabel={t("venues.reinstate")}
        onConfirm={(reason) =>
          run(() => venuesApi.reinstate(venue.id, { reason, make_visible: makeVisible, notify }), {
            success: t("venues.done.reinstated"),
            invalidate,
          })
        }
      >
        <Checkbox checked={makeVisible} onChange={setMakeVisible} label={t("venues.makeVisible")} />
        <Checkbox checked={notify} onChange={setNotify} label={t("common.notify")} />
      </ActionDialog>
    </>
  );
}
