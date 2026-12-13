import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { learnerQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/pricing")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Plans & billing — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const { data: subscription, isLoading, error } = useQuery({ ...learnerQueries.subscription(user?.id ?? ""), enabled: Boolean(user?.id) });
  return <>
    <PageHeader title="Plans & billing" korean="요금제" description="See your current plan and the status of premium billing." />
    <section className="surface-card max-w-2xl p-6">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">Current plan</p>
      <h2 className="mt-2 text-2xl font-semibold capitalize">{subscription?.plan ?? "Free"}</h2>
      <p className="mt-1 text-sm text-muted-foreground">Status: {subscription?.status ?? "none"}</p>
      {subscription?.current_period_end ? <p className="mt-1 text-sm text-muted-foreground">Current period ends {new Date(subscription.current_period_end).toLocaleDateString()}.</p> : null}
      {isLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading billing details…</p> : null}
      {error ? <p role="alert" className="mt-3 text-sm text-destructive">Billing information could not be loaded.</p> : null}
      <div className="mt-5 rounded-xl bg-secondary/60 p-4 text-sm">
        <strong>Payment provider not connected.</strong>
        <p className="mt-1 text-muted-foreground">Premium checkout is not available yet. Urinara will not charge you or mark a subscription as paid until a real payment provider and verified webhook are configured.</p>
      </div>
    </section>
  </>;
}
