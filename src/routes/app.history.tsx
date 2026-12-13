import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { learnerQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/history")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Conversation history — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const { data, isLoading, error } = useQuery({ ...learnerQueries.sessions(user?.id ?? ""), enabled: Boolean(user?.id) });
  return (
    <>
      <PageHeader title="Conversation history" korean="대화 기록" description="Review your saved AI tutor sessions and speaking scores." />
      {isLoading ? <p className="text-sm text-muted-foreground">Loading your conversations…</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">Conversation history could not be loaded.</p> : null}
      {!isLoading && !error && !data?.length ? <div className="surface-card p-6 text-sm text-muted-foreground">You have not completed a conversation yet. Start a class with your AI tutor and it will appear here.</div> : null}
      <div className="space-y-3">
        {(data ?? []).map((session) => (
          <article key={session.id} className="surface-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{session.topic || session.scenarios?.title || "Korean conversation"}</h2>
              <span className="text-xs text-muted-foreground">{new Date(session.created_at).toLocaleString()}</span>
            </div>
            <p className="mt-2 text-xs capitalize text-muted-foreground">{session.kind.replace(/_/g, " ")} · {session.turns} turns · {Math.round((session.seconds_spent ?? 0) / 60)} min</p>
            <p className="mt-1 text-sm">{session.summary || (session.ended_at ? "Session completed." : "Session in progress.")}</p>
            {session.overall_score !== null ? <p className="mt-2 text-sm font-medium">Speaking score: {session.overall_score}%</p> : null}
          </article>
        ))}
      </div>
    </>
  );
}
