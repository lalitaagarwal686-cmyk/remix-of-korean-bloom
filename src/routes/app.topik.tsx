import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app/AppShell";
import { useAuth } from "@/lib/auth";
import { curriculumQueries, learnerQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/topik")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "TOPIK — Urinara Academy" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const { data: categories, isLoading, error } = useQuery(curriculumQueries.topik());
  const { data: progress } = useQuery({
    ...learnerQueries.topik(user?.id ?? ""),
    enabled: Boolean(user?.id),
  });

  return (
    <>
      <PageHeader title="TOPIK preparation" korean="토픽 준비" description="Practise the exam skills and track your category progress." />
      {isLoading ? <p className="text-sm text-muted-foreground">Loading TOPIK categories…</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">TOPIK categories could not be loaded. Please try again later.</p> : null}
      {!isLoading && !error && !categories?.length ? <div className="surface-card p-6 text-sm text-muted-foreground">TOPIK categories have not been added yet. They will appear here when the course content is published.</div> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {(categories ?? []).map((category) => {
          const row = progress?.find((item) => item.category_id === category.id);
          return (
            <article key={category.id} className="surface-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">{category.exam} · {category.skill}</p>
              <h2 className="mt-2 font-display text-lg font-semibold">{category.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>{category.item_count} practice items</span>
                <span>{row?.completed_items ?? 0} completed</span>
                <span>{row?.best_score ?? 0}% best score</span>
                <span>{row?.attempts ?? 0} attempts</span>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
