import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import type { Permission } from "@/api/types";
import { useSession } from "@/auth/SessionProvider";
import { Spinner } from "@/components/Spinner/Spinner";
import { NotFoundPage } from "@/pages/NotFoundPage/NotFoundPage";

/**
 * Pages need a session (and some a permission). This only shapes the interface: every request is
 * checked again by the API, which is what actually protects the data.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();
  const location = useLocation();
  if (loading) {
    return (
      <div className="grid min-h-full place-items-center">
        <Spinner />
      </div>
    );
  }
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <>{children}</>;
}

export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { can } = useSession();
  return can(permission) ? <>{children}</> : <NotFoundPage />;
}
