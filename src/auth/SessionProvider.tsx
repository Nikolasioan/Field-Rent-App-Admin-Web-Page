import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { ApiError, onSessionEnded, setCsrfToken } from "@/api/client";
import { authApi } from "@/api/endpoints/auth";
import type { AdminSession, Permission } from "@/api/types";

export type SignedOutReason = "expired" | "signed_out" | null;

interface SessionContextValue {
  session: AdminSession | null;
  loading: boolean;
  signedOutReason: SignedOutReason;
  can: (permission: Permission) => boolean;
  /** After the second sign-in step. */
  start: (session: AdminSession) => void;
  signOut: () => Promise<void>;
  /** End the session because it timed out (idle or too old): the sign-in page says so. */
  expire: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);
export const SESSION_KEY = ["session"] as const;

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [signedOutReason, setSignedOutReason] = useState<SignedOutReason>(null);

  const query = useQuery({
    queryKey: SESSION_KEY,
    queryFn: async () => {
      try {
        return await authApi.session();
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: Infinity,
    retry: false,
  });

  const session = query.data ?? null;

  useEffect(() => {
    setCsrfToken(session?.csrf_token ?? null);
  }, [session]);

  const clear = useCallback(
    (reason: SignedOutReason) => {
      setCsrfToken(null);
      setSignedOutReason(reason);
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== SESSION_KEY[0] });
      queryClient.setQueryData(SESSION_KEY, null);
    },
    [queryClient],
  );

  // Only a session we had can end; a 401 before signing in is just "not signed in yet".
  useEffect(
    () =>
      onSessionEnded(() => {
        if (queryClient.getQueryData(SESSION_KEY)) clear("expired");
      }),
    [clear, queryClient],
  );

  const start = useCallback(
    (next: AdminSession) => {
      setCsrfToken(next.csrf_token);
      setSignedOutReason(null);
      queryClient.setQueryData(SESSION_KEY, next);
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clear("signed_out");
    }
  }, [clear]);

  const expire = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Already ended on the server: nothing to undo.
    } finally {
      clear("expired");
    }
  }, [clear]);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      loading: query.isLoading,
      signedOutReason,
      can: (permission) => session?.permissions.includes(permission) ?? false,
      start,
      signOut,
      expire,
    }),
    [session, query.isLoading, signedOutReason, start, signOut, expire],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession must be used inside SessionProvider");
  return context;
}
