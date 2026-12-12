import { createBrowserRouter, Outlet, type RouteObject } from "react-router";

import { AppLayout } from "@/layout/AppLayout/AppLayout";
import { AccountPage } from "@/pages/AccountPage/AccountPage";
import { AdminsPage } from "@/pages/AdminsPage/AdminsPage";
import { AuditPage } from "@/pages/AuditPage/AuditPage";
import { BookingDetailPage } from "@/pages/BookingDetailPage/BookingDetailPage";
import { BookingsPage } from "@/pages/BookingsPage/BookingsPage";
import { DashboardPage } from "@/pages/DashboardPage/DashboardPage";
import { GrowthPage } from "@/pages/GrowthPage/GrowthPage";
import { LeagueDetailPage } from "@/pages/LeagueDetailPage/LeagueDetailPage";
import { LeaguesPage } from "@/pages/LeaguesPage/LeaguesPage";
import { LoginPage } from "@/pages/LoginPage/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";
import { PaymentsPage } from "@/pages/PaymentsPage/PaymentsPage";
import { ReviewsPage } from "@/pages/ReviewsPage/ReviewsPage";
import { SetupPage } from "@/pages/SetupPage/SetupPage";
import { UserDetailPage } from "@/pages/UserDetailPage/UserDetailPage";
import { UsersPage } from "@/pages/UsersPage/UsersPage";
import { VenueDetailPage } from "@/pages/VenueDetailPage/VenueDetailPage";
import { VenuesPage } from "@/pages/VenuesPage/VenuesPage";

import { RequireAuth, RequirePermission } from "./RequireAuth";

export const routes: RouteObject[] = [
  { path: "/login", element: <LoginPage /> },
  { path: "/setup", element: <SetupPage /> },
  {
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "growth", element: <GrowthPage /> },
      { path: "users", element: <UsersPage /> },
      { path: "users/:id", element: <UserDetailPage /> },
      { path: "venues", element: <VenuesPage /> },
      { path: "venues/:id", element: <VenueDetailPage /> },
      { path: "bookings", element: <BookingsPage /> },
      { path: "bookings/:id", element: <BookingDetailPage /> },
      { path: "payments", element: <PaymentsPage /> },
      { path: "reviews", element: <ReviewsPage /> },
      { path: "leagues", element: <LeaguesPage /> },
      { path: "leagues/:id", element: <LeagueDetailPage /> },
      {
        element: (
          <RequirePermission permission="view_audit">
            <Outlet />
          </RequirePermission>
        ),
        children: [{ path: "audit", element: <AuditPage /> }],
      },
      {
        element: (
          <RequirePermission permission="manage_admins">
            <Outlet />
          </RequirePermission>
        ),
        children: [{ path: "admins", element: <AdminsPage /> }],
      },
      { path: "account", element: <AccountPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
