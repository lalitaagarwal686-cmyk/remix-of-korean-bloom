import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { learnerQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/progress")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Progress — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const id = user?.id ?? "";
  const profile = useQuery({ ...learnerQueries.profile(id), enabled: Boolean(id) });
  const progress = useQuery({ ...learnerQueries.progress(id), enabled: Boolean(id) });
  const days = useQuery({ ...learnerQueries.days(id), enabled: Boolean(id) });
  const sessions = useQuery({ ...learnerQueries.sessions(id), enabled: Boolean(id) });
  const completed = progress.data?.filter((item) => item.status === "completed").length ?? 0;
  const minutes = (days.data ?? []).reduce((sum, item) => sum + item.minutes, 0);
  const stats = [
    ["Total XP", profile.data?.xp ?? 0],
    ["Lessons completed", completed],
    ["Learning minutes", minutes],
    ["Conversations", sessions.data?.length ?? 0],
  ];

  return (
    <>
      <PageHeader title="Your progress" korean="학습 진도" description="Your learning totals are calculated from your saved account activity." />
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => <div key={label} className="surface-card p-4"><p className="text-2xl font-bold tabular-nums">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>)}
      </div>
      <section className="surface-card mt-5 p-5">
        <h2 className="font-display text-lg font-semibold">Recent learning days</h2>
        {days.isLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading activity…</p> : null}
        {!days.isLoading && !days.data?.length ? <p className="mt-3 text-sm text-muted-foreground">Your activity will appear here after your first lesson or practice session.</p> : null}
        <ul className="mt-3 divide-y divide-border">
          {(days.data ?? []).slice(0, 14).map((day) => <li key={day.day} className="flex justify-between py-2 text-sm"><span>{day.day}</span><span>{day.minutes} min · {day.xp_earned} XP</span></li>)}
        </ul>
      </section>
    </>
  );
}
