"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/store/hooks";
import { clearAuth, setCredentials, setStatus } from "@/store/authSlice";
import { getProfile, refreshToken } from "@/lib/api/auth";

/**
 * On first load, try to restore a session from the HttpOnly refresh cookie.
 * The access token lives only in memory, so every reload starts here.
 */
export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      dispatch(setStatus("authenticating"));
      try {
        const accessToken = await refreshToken();
        if (cancelled) return;
        // Have a token — hydrate the profile (best-effort).
        let user = null;
        try {
          user = await getProfile();
        } catch {
          // Profile hydration is non-fatal; the session is still valid.
        }
        if (!cancelled) dispatch(setCredentials({ accessToken, user }));
      } catch {
        if (!cancelled) dispatch(clearAuth());
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  return <>{children}</>;
}
