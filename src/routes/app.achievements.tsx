import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { curriculumQueries, learnerQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/achievements")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Achievements — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const badges = useQuery(curriculumQueries.badges());
  const earned = useQuery({ ...learnerQueries.badges(user?.id ?? ""), enabled: Boolean(user?.id) });
  const earnedIds = new Set((earned.data ?? []).map((item) => item.badge_id));
  return (
    <>
      <PageHeader title="Achievements" korean="업적" description="Badges you have earned and milestones still ahead." />
      {badges.isLoading ? <p className="text-sm text-muted-foreground">Loading achievements…</p> : null}
      {badges.error || earned.error ? <p role="alert" className="text-sm text-destructive">Achievements could not be loaded.</p> : null}
      {!badges.isLoading && !badges.data?.length ? <div className="surface-card p-6 text-sm text-muted-foreground">Achievement badges have not been published yet.</div> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(badges.data ?? []).map((badge) => {
          const unlocked = earnedIds.has(badge.id);
          return <article key={badge.id} className="surface-card p-5">
            <div className="flex items-center justify-between gap-3"><span className="text-3xl" aria-hidden>{badge.icon || "🏅"}</span><span className="rounded-full bg-secondary px-2 py-1 text-xs capitalize">{unlocked ? "Earned" : badge.tier}</span></div>
            <h2 className="mt-3 font-semibold">{badge.name}</h2><p className="mt-1 text-sm text-muted-foreground">{badge.description}</p>
          </article>;
        })}
      </div>
    </>
  );
}
