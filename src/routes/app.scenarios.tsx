import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { curriculumQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/scenarios")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Speaking scenarios — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { data, isLoading, error } = useQuery(curriculumQueries.scenarios());
  return (
    <>
      <PageHeader title="Speaking scenarios" korean="상황별 말하기" description="Practise everyday conversations with a clear role, goal and useful Korean phrases." />
      {isLoading ? <p className="text-sm text-muted-foreground">Loading scenarios…</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">Scenarios could not be loaded.</p> : null}
      {!isLoading && !error && !data?.length ? <div className="surface-card p-6 text-sm text-muted-foreground">No speaking scenarios have been published yet.</div> : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(data ?? []).map((scenario) => <article key={scenario.id} className="surface-card flex flex-col p-5">
          <p className="text-3xl" aria-hidden>{scenario.emoji || "💬"}</p>
          <p className="mt-3 text-xs uppercase tracking-wide text-primary">{scenario.category} · {scenario.difficulty.replace(/_/g, " ")}</p>
          <h2 className="mt-1 font-display text-lg font-semibold">{scenario.title}</h2>
          <p className="font-kr text-sm text-muted-foreground">{scenario.korean_title}</p>
          <p className="mt-3 flex-1 text-sm text-muted-foreground">{scenario.objective}</p>
          <Button asChild className="mt-4"><Link to="/app/scenarios/$slug" params={{ slug: scenario.slug }}>Start role-play</Link></Button>
        </article>)}
      </div>
    </>
  );
}
