import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { curriculumQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/leaderboard")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Leaderboard — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { data, isLoading, error } = useQuery(curriculumQueries.leaderboard());
  return (
    <>
      <PageHeader title="Leaderboard" korean="순위" description="Learners ranked by experience points." />
      <h2 className="mb-3 font-display text-lg font-semibold">Learner rankings</h2>
      <section className="surface-card p-4">
        {isLoading ? <p className="text-sm text-muted-foreground">Loading leaderboard…</p> : null}
        {error ? <p role="alert" className="text-sm text-destructive">Leaderboard could not be loaded.</p> : null}
        {!isLoading && !error && !data?.length ? <p className="text-sm text-muted-foreground">The leaderboard is empty so far. Complete lessons to earn XP and appear here.</p> : null}
        <ol className="divide-y divide-border">
          {(data ?? []).map((entry, index) => <li key={entry.user_id} className="flex items-center gap-3 py-3">
            <span className="w-7 text-sm font-semibold tabular-nums text-muted-foreground">#{index + 1}</span>
            {entry.avatar_url ? <img src={entry.avatar_url} alt="" className="size-9 rounded-full object-cover" /> : <span className="grid size-9 place-items-center rounded-full bg-secondary font-semibold">{entry.display_name.slice(0, 1).toUpperCase()}</span>}
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{entry.display_name}</p><p className="text-xs capitalize text-muted-foreground">{entry.level.replace(/_/g, " ")} · {entry.streak_days} day streak</p></div>
            <strong className="text-sm tabular-nums">{entry.xp.toLocaleString()} XP</strong>
          </li>)}
        </ol>
        <p className="mt-3 text-xs text-muted-foreground">Only display names and learning totals supplied by the public leaderboard view are shown.</p>
      </section>
    </>
  );
}
