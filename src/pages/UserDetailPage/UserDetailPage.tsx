import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { usersApi } from "@/api/endpoints/users";
import type { UserDetail } from "@/api/types";
import { useSession } from "@/auth/SessionProvider";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { AuditLink } from "@/components/AuditLink/AuditLink";
import { Avatar } from "@/components/Avatar/Avatar";
import { Badge } from "@/components/Badge/Badge";
import { Banner } from "@/components/Banner/Banner";
import { useBookingColumns } from "@/components/BookingTable/useBookingColumns";
import { Button, ButtonLink } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { Checkbox } from "@/components/Checkbox/Checkbox";
import { DataTable } from "@/components/DataTable/DataTable";
import { DescriptionList } from "@/components/DescriptionList/DescriptionList";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { QueryState } from "@/components/QueryState/QueryState";
import { StatGrid } from "@/components/StatGrid/StatGrid";
import { Stars } from "@/components/Stars/Stars";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate, formatDateTime, formatMoney, formatNumber, formatRelative } from "@/lib/format";
import { userStatusTone, venueStatus, venueStatusTone } from "@/lib/status";

type Dialog = "suspend" | "reinstate" | "signOut" | null;

export function UserDetailPage() {
  const { id = "" } = useParams();
  const { t } = useI18n();
  const query = useQuery({ queryKey: ["user", id], queryFn: ({ signal }) => usersApi.get(id, signal) });

  return (
    <>
      {!query.data && <PageHeader title={t("users.profile")} back={{ to: "/users", label: t("users.title") }} />}
      <QueryState isLoading={query.isLoading} error={query.error} onRetry={() => void query.refetch()}>
        {query.data && <UserView user={query.data} />}
      </QueryState>
    </>
  );
}

function UserView({ user }: { user: UserDetail }) {
  const { t, locale, label } = useI18n();
  const { can } = useSession();
  const navigate = useNavigate();
  const run = useAdminAction();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [notify, setNotify] = useState(true);
  const bookingColumns = useBookingColumns({ customer: false });

  const invalidate = [["user", user.id], ["users"]];
  const manage = can("manage_users") && user.status !== "deleted";
  const currency = user.recent_bookings[0]?.currency ?? "EUR";

  const open = (next: Dialog) => {
    setNotify(true);
    setDialog(next);
  };

  return (
    <>
      <PageHeader
        back={{ to: "/users", label: t("users.title") }}
        leading={<Avatar name={user.full_name} size="lg" />}
        title={user.full_name}
        subtitle={user.email}
        meta={
          <>
            <Badge tone={userStatusTone[user.status]}>{label("userStatus", user.status)}</Badge>
            <Badge>{label("userRole", user.role)}</Badge>
          </>
        }
        actions={
          <>
            <AuditLink targetId={user.id} />
            {manage && user.sessions.length > 0 && (
              <Button variant="secondary" icon="logout" onClick={() => open("signOut")}>
                {t("users.signOut")}
              </Button>
            )}
            {manage &&
              (user.status === "suspended" ? (
                <Button icon="check" onClick={() => open("reinstate")}>
                  {t("users.reinstate")}
                </Button>
              ) : (
                <Button variant="danger" icon="lock" onClick={() => open("suspend")}>
                  {t("users.suspend")}
                </Button>
              ))}
          </>
        }
      />

      {user.status === "suspended" && (
        <Banner tone="danger" title={t("users.suspendedBanner", { date: formatDateTime(user.suspended_at, locale) })}>
          {user.suspension_reason}
        </Banner>
      )}
      {user.status === "deleted" && (
        <Banner tone="info" title={t("users.deletedBanner", { date: formatDate(user.deleted_at, locale) })} />
      )}

      <div className="flex flex-col gap-6">
        <StatGrid
          items={[
            { label: t("users.stats.bookings"), value: formatNumber(user.stats.bookings, locale) },
            { label: t("users.stats.upcoming"), value: formatNumber(user.stats.upcoming, locale) },
            { label: t("users.stats.cancelled"), value: formatNumber(user.stats.cancelled_by_player, locale) },
            { label: t("users.stats.noShows"), value: formatNumber(user.stats.no_shows, locale) },
            { label: t("users.stats.paid"), value: formatMoney(user.stats.paid_cents, currency, locale) },
            { label: t("users.stats.reviews"), value: formatNumber(user.stats.reviews, locale) },
          ]}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          <Card title={t("users.profile")} className="lg:col-span-2">
            <DescriptionList
              items={[
                { label: t("users.contact"), value: [user.email, user.phone].filter(Boolean).join(" · ") },
                { label: t("users.language"), value: user.locale === "el" ? "Ελληνικά" : "English" },
                {
                  label: t("users.signInMethods"),
                  value:
                    [user.has_password ? t("users.password") : null, ...user.providers.map((p) => p[0]?.toUpperCase() + p.slice(1))]
                      .filter(Boolean)
                      .join(", ") || "—",
                },
                { label: t("users.joined"), value: formatDateTime(user.created_at, locale) },
                {
                  label: t("users.lastSignIn"),
                  value: user.last_login_at ? formatDateTime(user.last_login_at, locale) : t("common.never"),
                },
                {
                  label: t("users.terms"),
                  value: user.terms_accepted_at
                    ? `${user.terms_version ?? ""} · ${formatDate(user.terms_accepted_at, locale)}`
                    : "—",
                },
              ]}
            />
          </Card>

          <Card title={t("users.sessions")} padded={false}>
            {user.sessions.length === 0 ? (
              <p className="px-5 py-6 text-sm text-fg-muted">{t("users.noSessions")}</p>
            ) : (
              <ul className="divide-y divide-line">
                {user.sessions.map((session) => (
                  <li key={session.id} className="px-5 py-3 text-sm">
                    <p className="font-medium">{session.device_name ?? t("common.unknown")}</p>
                    <p className="text-xs text-fg-muted">
                      {session.auth_method ? `${session.auth_method} · ` : ""}
                      {t("account.lastSeen", { time: formatRelative(session.last_active_at, locale) })}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {user.venues.length > 0 && (
          <Card title={t("users.venues")} padded={false}>
            <ul className="divide-y divide-line">
              {user.venues.map((venue) => {
                const status = venueStatus({ ...venue, reviewed_at: null });
                return (
                  <li key={venue.id}>
                    <Link to={`/venues/${venue.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-muted">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{venue.name}</span>
                        <span className="block text-xs text-fg-muted">{venue.city}</span>
                      </span>
                      <Badge tone={venueStatusTone[status]}>{label("venueStatus", status)}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>
        )}

        <Card
          title={t("users.recentBookings")}
          padded={false}
          actions={
            user.stats.bookings > 0 && (
              <ButtonLink to={`/bookings?user_id=${user.id}`} size="sm" variant="ghost">
                {t("users.viewBookings")}
              </ButtonLink>
            )
          }
        >
          {user.recent_bookings.length === 0 ? (
            <EmptyState icon="calendar" title={t("common.empty")} />
          ) : (
            <DataTable
              columns={bookingColumns}
              rows={user.recent_bookings}
              rowKey={(booking) => booking.id}
              onRowClick={(booking) => navigate(`/bookings/${booking.id}`)}
              rowLabel={(booking) => booking.reference}
              caption={t("users.recentBookings")}
            />
          )}
        </Card>

        {user.reviews.length > 0 && (
          <Card
            title={t("users.reviews")}
            padded={false}
            actions={
              <ButtonLink to={`/reviews?user_id=${user.id}`} size="sm" variant="ghost">
                {t("common.viewAll")}
              </ButtonLink>
            }
          >
            <ul className="divide-y divide-line">
              {user.reviews.map((review) => (
                <li key={review.id} className="px-5 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars rating={review.rating} />
                    <Link to={`/venues/${review.company_id}`} className="font-medium hover:underline">
                      {review.company_name}
                    </Link>
                    <span className="text-xs text-fg-subtle">{formatDate(review.created_at, locale)}</span>
                  </div>
                  <p className="mt-1 text-sm text-fg-muted">{review.comment ?? t("reviews.noText")}</p>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      <ActionDialog
        open={dialog === "suspend"}
        onClose={() => setDialog(null)}
        title={t("users.suspend")}
        description={t("users.suspendHint")}
        confirmLabel={t("users.suspend")}
        tone="danger"
        onConfirm={(reason) =>
          run(() => usersApi.suspend(user.id, reason, notify), { success: t("users.done.suspended"), invalidate })
        }
      >
        <Checkbox checked={notify} onChange={setNotify} label={t("common.notify")} />
      </ActionDialog>
      <ActionDialog
        open={dialog === "reinstate"}
        onClose={() => setDialog(null)}
        title={t("users.reinstate")}
        description={t("users.reinstateHint")}
        confirmLabel={t("users.reinstate")}
        onConfirm={(reason) =>
          run(() => usersApi.reinstate(user.id, reason, notify), { success: t("users.done.reinstated"), invalidate })
        }
      >
        <Checkbox checked={notify} onChange={setNotify} label={t("common.notify")} />
      </ActionDialog>
      <ActionDialog
        open={dialog === "signOut"}
        onClose={() => setDialog(null)}
        title={t("users.signOut")}
        description={t("users.signOutHint")}
        confirmLabel={t("users.signOut")}
        onConfirm={(reason) => run(() => usersApi.signOut(user.id, reason), { success: t("users.done.signedOut"), invalidate })}
      />
    </>
  );
}
