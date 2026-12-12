import { useEffect, useRef } from "react";

import { authApi } from "@/api/endpoints/auth";

import { useSession } from "./SessionProvider";

const CHECK_EVERY_MS = 15_000;
// While someone is working on a page without loading anything (reading, filling a form), tell
// the server now and then, so it doesn't end a session that is in use.
const KEEP_ALIVE_EVERY_MS = 5 * 60_000;
const ACTIVITY = ["pointerdown", "keydown", "wheel", "touchstart"] as const;

/**
 * Locks the console on this screen when the session times out, instead of leaving people's data
 * visible on an unattended computer until the next click:
 * - after the idle limit with no mouse, keyboard or touch input;
 * - when the session reaches its absolute limit.
 */
export function useSessionTimeout(): void {
  const { session, expire } = useSession();
  const lastActivity = useRef(0);
  const lastKeepAlive = useRef(0);

  const idleMs = (session?.idle_timeout_seconds ?? 0) * 1000;
  const expiresAt = session ? new Date(session.expires_at).getTime() : 0;

  useEffect(() => {
    if (!session) return;
    const now = Date.now();
    lastActivity.current = now;
    lastKeepAlive.current = now;

    const onActivity = () => {
      lastActivity.current = Date.now();
    };
    for (const name of ACTIVITY) window.addEventListener(name, onActivity, { passive: true, capture: true });

    const check = () => {
      const time = Date.now();
      if (time >= expiresAt || time - lastActivity.current >= idleMs) {
        void expire();
        return;
      }
      if (lastActivity.current > lastKeepAlive.current && time - lastKeepAlive.current >= KEEP_ALIVE_EVERY_MS) {
        lastKeepAlive.current = time;
        // A 401 here ends the session through the API client, like any other request.
        authApi.session().catch(() => undefined);
      }
    };
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    // Timers sleep in background tabs and on a sleeping laptop: check as soon as it's back.
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      for (const name of ACTIVITY) window.removeEventListener(name, onActivity, { capture: true });
    };
    // Restart only for a new session, not when its details refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.csrf_token, idleMs, expiresAt, expire]);
}
