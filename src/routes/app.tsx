import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { AppShell } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/app")({
  staticData: { sitemap: "exclude-subtree" },
  component: AppLayout,
});

function AppLayout() {
  const { user, loading, authError, retryAuth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !authError && !user) void navigate({ to: "/auth" });
  }, [user, loading, authError, navigate]);

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background">
        <div className="text-center">
          <div className="mx-auto size-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="mt-3 text-sm text-muted-foreground">Restoring your Korean workspace…</p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background p-6">
        <div className="surface-card w-full max-w-md p-6 text-center">
          <h1 className="text-lg font-semibold">We couldn't load your workspace</h1>
          <p className="mt-2 text-sm text-muted-foreground">{authError}</p>
          <Button className="mt-5" onClick={retryAuth}>Try again</Button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
