import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/app/AppShell";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { curriculumQueries } from "@/lib/queries";

export const Route = createFileRoute("/app/grammar")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Korean Grammar — Urinara Academy" },
      { name: "description", content: "Learn Korean grammar with Hindi and English explanations, examples and TOPIK levels." },
      { property: "og:title", content: "Korean Grammar — Urinara Academy" },
      { property: "og:description", content: "Korean grammar topics with examples and Hindi explanations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const { data: topics, isLoading, isError, error, refetch } = useQuery(curriculumQueries.grammar());

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return (topics ?? []).filter((topic) => {
      const matchesLevel = level === "all" || topic.level === level;
      // Empty/missing columns must never crash the page, so every field is null-safe.
      const matchesSearch = !term || [topic.pattern, topic.meaning, topic.explanation_en, topic.explanation_hi, topic.example_ko]
        .some((value) => (value ?? "").toLocaleLowerCase().includes(term));
      return matchesLevel && matchesSearch;
    });
  }, [topics, search, level]);

  const levels = [...new Set((topics ?? []).map((topic) => topic.level).filter(Boolean))];

  return (
    <>
      <PageHeader title="Korean Grammar" korean="문법" description="Understand Korean sentence patterns with clear Hindi and English explanations." />
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {isLoading ? "Loading grammar topics…" : isError ? "Grammar could not be loaded." : `${topics?.length ?? 0} grammar topics in your curriculum`}
          </p>
          <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search grammar patterns…" aria-label="Search grammar" className="max-w-sm" />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setLevel("all")} className={`rounded-full border px-3 py-1.5 text-xs ${level === "all" ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>All levels</button>
          {levels.map((item) => (
            <button key={item} type="button" onClick={() => setLevel(item)} className={`rounded-full border px-3 py-1.5 text-xs capitalize ${level === item ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
              {item.replace(/_/g, " ")}
            </button>
          ))}
        </div>
        {isLoading ? (
          <div className="surface-card p-6 text-sm text-muted-foreground">Loading your grammar lessons…</div>
        ) : isError ? (
          <div role="alert" className="surface-card p-6 text-sm text-destructive">
            <p>Could not load grammar topics: {error instanceof Error ? error.message : "Unknown database error"}</p>
            <button type="button" onClick={() => void refetch()} className="mt-3 rounded-lg border border-current px-3 py-1.5">Try again</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="surface-card p-6 text-sm text-muted-foreground">
            {topics?.length ? "No grammar topics match your search or level." : "No grammar topics were found in the connected database. Add grammar_topics records in Supabase to populate this page."}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((topic) => (
              <article key={topic.id} className="surface-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-kr text-2xl font-semibold">{topic.pattern}</h2>
                  <Badge variant="secondary">{(topic.level ?? "").replace(/_/g, " ")}</Badge>
                </div>
                <p className="mt-2 font-medium">{topic.meaning}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{topic.explanation_en}</p>
                <div className="mt-3 rounded-xl bg-secondary/70 p-3">
                  <p className="text-xs font-semibold text-muted-foreground">हिंदी में समझें</p>
                  <p className="mt-1 text-sm leading-relaxed">{topic.explanation_hi}</p>
                </div>
                <div className="mt-3 border-t border-border pt-3">
                  <p className="font-kr text-lg">{topic.example_ko}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{topic.example_romanization}</p>
                  <p className="mt-1 text-sm">{topic.example_en}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
