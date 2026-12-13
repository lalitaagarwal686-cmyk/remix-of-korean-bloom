import type { Session, User } from "@supabase/supabase-js";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { supabase } from "@/integrations/supabase/client";

type AuthValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  authError: string | null;
  retryAuth: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue>({
  user: null,
  session: null,
  loading: true,
  authError: null,
  retryAuth: () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    setLoading(true);
    setAuthError(null);

    try {
      const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
        if (!active) return;
        setSession(next);
        setAuthError(null);
        setLoading(false);
      });
      unsubscribe = () => sub.subscription.unsubscribe();

      void supabase.auth
        .getSession()
        .then(({ data, error }) => {
          if (!active) return;
          if (error) throw error;
          setSession(data.session);
          setAuthError(null);
        })
        .catch(async (error: unknown) => {
          if (!active) return;
          console.error("Could not restore the Supabase session; clearing the local session", error);

          // A stale/corrupt browser token must not trap the learner on the
          // workspace error screen. Clear only this browser's local session;
          // the /app route will then send the learner to sign in again.
          try {
            await supabase.auth.signOut({ scope: "local" });
          } catch (cleanupError) {
            console.warn("Could not clear the local Supabase session", cleanupError);
          }

          if (!active) return;
          setSession(null);
          setAuthError(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } catch (error) {
      // A missing/malformed deployment configuration is different from an
      // expired browser session: keep a visible, retryable configuration error.
      console.error("Could not initialize Supabase authentication", error);
      setSession(null);
      setAuthError(
        error instanceof Error
          ? error.message
          : "Sign-in is temporarily unavailable. Check the Supabase connection and try again.",
      );
      setLoading(false);
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [retryKey]);

  const value = useMemo<AuthValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      authError,
      retryAuth: () => setRetryKey((key) => key + 1),
      signOut: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },
    }),
    [session, loading, authError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
