import { createFileRoute, Link } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTutorVoice } from "@/hooks/use-voice";
import {
  LEVELS,
  SOURCE_CREDIT,
  firstExample,
  levelLabel,
  meaning,
  searchVocabulary,
  type Kind,
  type VocabEntry,
} from "@/lib/vocabulary";

type Search = { kind?: Kind | undefined; level?: string | undefined };

export const Route = createFileRoute("/vocabulary")({
  staticData: { sitemap: true },
  validateSearch: (s: Record<string, unknown>): Search => ({
    kind: s["kind"] === "grammar" ? "grammar" : "words",
    level: typeof s["level"] === "string" && s["level"] ? s["level"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Korean Vocabulary & Grammar Dictionary | Urinara Academy" },
      {
        name: "description",
        content:
          "Search Korean vocabulary and grammar by level, with available meanings, example sentences and speaking practice.",
      },
    ],
  }),
  component: VocabularyPage,
});

function VocabularyPage() {
  const { kind = "words", level } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(text);
      setPage(0);
    }, 350);
    return () => clearTimeout(t);
  }, [text]);
  useEffect(() => setPage(0), [kind, level]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["vocabulary", kind, level, q, page],
    queryFn: () => searchVocabulary({ kind, level, q, page }),
    placeholderData: keepPreviousData,
  });
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / 24));
  const go = (patch: Search) => navigate({ search: (prev: Search) => ({ ...prev, ...patch }) });

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-semibold">
        {kind === "grammar" ? "Grammar" : "Vocabulary"}{" "}
        <span className="font-kr text-xl text-muted-foreground">{kind === "grammar" ? "문법" : "어휘"}</span>
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {data ? `${data.total.toLocaleString()} entries` : "Loading…"} · search in Korean or English
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {(["words", "grammar"] as const).map((k) => (
          <Button key={k} size="sm" variant={kind === k ? "default" : "outline"} onClick={() => go({ kind: k })}>
            {k === "words" ? "Words" : "Grammar"}
          </Button>
        ))}
        <span className="mx-1 h-5 w-px bg-border" aria-hidden />
        <Button size="sm" variant={!level ? "secondary" : "ghost"} onClick={() => go({ level: undefined })}>
          All levels
        </Button>
        {LEVELS.map((l) => (
          <Button key={l.value} size="sm" variant={level === l.value ? "secondary" : "ghost"} onClick={() => go({ level: l.value })}>
            {l.label}
          </Button>
        ))}
        <Button asChild size="sm" className="ml-auto">
          <Link to="/word-practice" search={{ kind, level }}>
            Practice these
          </Link>
        </Button>
      </div>

      <Input
        className="mt-4 max-w-md"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search, e.g. 가게 or shop"
        aria-label="Search"
      />

      {isLoading && !data ? (
        <p className="surface-card mt-8 p-6 text-sm text-muted-foreground">Loading vocabulary and grammar entries…</p>
      ) : null}
      {isError ? (
        <div role="alert" className="surface-card mt-8 p-6 text-sm text-destructive">
          <p>Could not load the vocabulary and grammar library: {error instanceof Error ? error.message : "Unknown database error"}</p>
          <Button className="mt-3" size="sm" variant="outline" onClick={() => void refetch()}>Try again</Button>
        </div>
      ) : null}
      {!isLoading && !isError && data?.rows.length === 0 ? (
        <div className="surface-card mt-8 p-6 text-sm text-muted-foreground">
          No {kind === "grammar" ? "grammar patterns" : "vocabulary words"} were found for this selection. Check that the curriculum seed migration has been applied to Supabase.
        </div>
      ) : null}
      {data?.rows.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.rows.map((e) => <EntryCard key={e.id} entry={e} />)}
        </div>
      ) : null}
      {data && data.total === 0 && (q || level) ? (
        <p className="mt-6 text-sm text-muted-foreground">No matches. Try another search.</p>
      ) : null}

      <div className="mt-8 flex items-center justify-center gap-3">
        <Button variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <span className="text-sm text-muted-foreground">
          Page {page + 1} of {pages}
        </span>
        <Button variant="outline" disabled={page + 1 >= pages} onClick={() => setPage((p) => p + 1)}>
          Next
        </Button>
      </div>
      <p className="mt-10 text-xs text-muted-foreground">{SOURCE_CREDIT}</p>
    </div>
  );
}

function EntryCard({ entry }: { entry: VocabEntry }) {
  const { speak } = useTutorVoice();
  const example = firstExample(entry);
  return (
    <article className="surface-card p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-kr text-2xl font-semibold">{entry.word}</p>
          <p className="text-xs text-muted-foreground">
            {[entry.pronunciation, entry.pos].filter(Boolean).join(" · ")}
          </p>
        </div>
        <Badge variant="secondary">{levelLabel(entry.level)}</Badge>
      </div>
      {meaning(entry) ? <p className="mt-3 text-sm font-medium">{meaning(entry)}</p> : null}
      {entry.senses?.[0]?.ko ? <p className="mt-1 font-kr text-xs text-muted-foreground">{entry.senses[0].ko}</p> : null}
      {example ? <p className="mt-3 rounded-lg bg-secondary/70 p-2 font-kr text-sm">{example}</p> : null}
      <Button variant="outline" size="sm" className="mt-3" onClick={() => speak(entry.word, "normal")}>
        <Volume2 className="size-4" /> Listen
      </Button>
    </article>
  );
}
