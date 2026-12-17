import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mic, MicOff, Volume2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { useSpeechRecognition, useTutorVoice } from "@/hooks/use-voice";
import {
  LEVELS,
  SOURCE_CREDIT,
  firstExample,
  loadDeck,
  meaning,
  shuffle,
  similarity,
  type Kind,
  type VocabEntry,
} from "@/lib/vocabulary";
import { saveProgress } from "@/lib/vocabulary-progress";

type Search = { kind?: Kind | undefined; level?: string | undefined };
type Mode = "flash" | "quiz" | "speak" | "sentence";

export const Route = createFileRoute("/word-practice")({
  staticData: { sitemap: true },
  validateSearch: (s: Record<string, unknown>): Search => ({
    kind: s["kind"] === "grammar" ? "grammar" : "words",
    level: typeof s["level"] === "string" && s["level"] ? s["level"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Korean Word Practice — Flashcards, Quiz & Speaking | Urinara Academy" },
      { name: "description", content: "Practise Korean vocabulary with level-based flashcards, quizzes, listening and speaking exercises. Search by word type and study level." },
      { property: "og:title", content: "Korean Word Practice — Flashcards, Quiz & Speaking | Urinara Academy" },
      { property: "og:description", content: "Level-based Korean vocabulary practice with flashcards, quizzes, listening and speaking exercises." },
    ],
  }),
  component: WordPractice,
});

const MODES: { id: Mode; label: string }[] = [
  { id: "flash", label: "Flashcards" },
  { id: "quiz", label: "Quiz" },
  { id: "speak", label: "Say the word" },
  { id: "sentence", label: "Say the sentence" },
];

function WordPractice() {
  const { kind = "words", level } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [mode, setMode] = useState<Mode>("flash");
  const [round, setRound] = useState(0);
  const deck = useQuery({
    queryKey: ["deck", kind, level, round],
    queryFn: () => loadDeck(kind, level, 20),
    staleTime: Infinity,
  });
  const cards = deck.data ?? [];

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-semibold">Word practice</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant={!level ? "secondary" : "ghost"} onClick={() => navigate({ search: { kind, level: undefined } })}>
          All levels
        </Button>
        {LEVELS.map((l) => (
          <Button key={l.value} size="sm" variant={level === l.value ? "secondary" : "ghost"} onClick={() => navigate({ search: { kind, level: l.value } })}>
            {l.label}
          </Button>
        ))}
        <Button size="sm" variant="outline" className="ml-auto" onClick={() => setRound((r) => r + 1)}>
          New set
        </Button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist">
        {MODES.map((m) => (
          <Button key={m.id} role="tab" aria-selected={mode === m.id} variant={mode === m.id ? "default" : "outline"} onClick={() => setMode(m.id)}>
            {m.label}
          </Button>
        ))}
      </div>

      <div className="mt-6">
        {deck.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading cards…</p>
        ) : cards.length === 0 ? (
          <p className="surface-card p-6 text-sm text-muted-foreground">
            The word list is being loaded. Please check back soon, or{" "}
            <Link to="/vocabulary" className="underline">browse the dictionary</Link>.
          </p>
        ) : mode === "flash" ? (
          <Flash key={`f${round}${level}${kind}`} cards={cards} />
        ) : mode === "quiz" ? (
          <Quiz key={`q${round}${level}${kind}`} cards={cards} />
        ) : (
          <Speak key={`${mode}${round}${level}${kind}`} cards={cards} sentence={mode === "sentence"} />
        )}
      </div>
      <p className="mt-10 text-xs text-muted-foreground">{SOURCE_CREDIT}</p>
    </div>
  );
}

function Flash({ cards }: { cards: VocabEntry[] }) {
  const { speak } = useTutorVoice();
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const card = cards[i];
  if (!card)
    return (
      <div className="surface-card p-6 text-center">
        <p className="text-lg font-semibold">Done! You knew {known} of {cards.length}.</p>
      </div>
    );
  const next = (gotIt: boolean) => {
    void saveProgress(card.id, gotIt);
    if (gotIt) setKnown((k) => k + 1);
    setFlipped(false);
    setI((n) => n + 1);
  };
  return (
    <div className="mx-auto max-w-md">
      <p className="mb-2 text-xs text-muted-foreground">Card {i + 1} of {cards.length}</p>
      <button type="button" onClick={() => setFlipped((f) => !f)} className="surface-card min-h-56 w-full p-6 text-center">
        <span className="font-kr text-4xl font-semibold">{card.word}</span>
        {card.pronunciation ? <span className="mt-1 block text-xs text-muted-foreground">{card.pronunciation}</span> : null}
        {flipped ? (
          <span className="mt-4 block">
            <span className="block text-lg font-medium">{meaning(card)}</span>
            <span className="mt-1 block font-kr text-sm text-muted-foreground">{card.senses?.[0]?.ko}</span>
            <span className="mt-3 block font-kr text-sm">{firstExample(card)}</span>
          </span>
        ) : (
          <span className="mt-6 block text-xs text-muted-foreground">Tap to see the meaning</span>
        )}
      </button>
      <div className="mt-3 flex gap-2">
        <Button variant="outline" onClick={() => speak(card.word, "normal")}><Volume2 className="size-4" /> Listen</Button>
        <Button variant="outline" className="flex-1" onClick={() => next(false)}>Again</Button>
        <Button className="flex-1" onClick={() => next(true)}>Got it</Button>
      </div>
    </div>
  );
}

function Quiz({ cards }: { cards: VocabEntry[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const questions = useMemo(() => {
    const all = cards.map(meaning).filter(Boolean);
    return cards.filter((c) => meaning(c)).map((c) => ({
      card: c,
      answer: meaning(c),
      options: shuffle([meaning(c), ...shuffle(all.filter((m) => m !== meaning(c))).slice(0, 3)]),
    }));
  }, [cards]);
  const q = questions[i];
  if (!q)
    return (
      <div className="surface-card p-6 text-center">
        <p className="text-lg font-semibold">Score: {score} / {questions.length}</p>
      </div>
    );
  return (
    <div className="mx-auto max-w-md">
      <p className="mb-2 text-xs text-muted-foreground">Question {i + 1} of {questions.length}</p>
      <div className="surface-card p-6 text-center">
        <p className="text-sm text-muted-foreground">What does this mean?</p>
        <p className="mt-2 font-kr text-4xl font-semibold">{q.card.word}</p>
      </div>
      <div className="mt-3 grid gap-2">
        {q.options.map((o) => (
          <Button
            key={o}
            variant={picked ? (o === q.answer ? "default" : o === picked ? "destructive" : "outline") : "outline"}
            disabled={!!picked}
            className="h-auto whitespace-normal py-3"
            onClick={() => {
              setPicked(o);
              void saveProgress(q.card.id, o === q.answer);
              if (o === q.answer) setScore((s) => s + 1);
            }}
          >
            {o}
          </Button>
        ))}
      </div>
      {picked ? (
        <Button className="mt-3 w-full" onClick={() => { setPicked(null); setI((n) => n + 1); }}>Next</Button>
      ) : null}
    </div>
  );
}

function Speak({ cards, sentence }: { cards: VocabEntry[]; sentence: boolean }) {
  const { speak } = useTutorVoice();
  const stt = useSpeechRecognition();
  const items = useMemo(
    () => cards.map((c) => ({ card: c, target: sentence ? firstExample(c) : c.word })).filter((x) => x.target),
    [cards, sentence],
  );
  const [i, setI] = useState(0);
  const [result, setResult] = useState<{ heard: string; score: number } | null>(null);
  const item = items[i];
  if (!item) return <div className="surface-card p-6 text-center">All done. Great speaking!</div>;
  const toggle = () => {
    if (stt.listening) {
      const heard = stt.transcript.trim();
      stt.stop();
      const score = similarity(heard, item.target);
      setResult({ heard, score });
      void saveProgress(item.card.id, score >= 70);
    } else {
      setResult(null);
      stt.setTranscript("");
      stt.start();
    }
  };
  return (
    <div className="mx-auto max-w-md">
      <p className="mb-2 text-xs text-muted-foreground">{i + 1} of {items.length}</p>
      <div className="surface-card p-6 text-center">
        <p className={sentence ? "font-kr text-xl font-semibold" : "font-kr text-4xl font-semibold"}>{item.target}</p>
        <p className="mt-2 text-sm text-muted-foreground">{meaning(item.card)}</p>
        {stt.listening ? <p className="mt-3 font-kr text-sm">{stt.transcript || "…"}</p> : null}
        {result ? (
          <p className="mt-3 text-sm">
            You said: <span className="font-kr">{result.heard || "(nothing heard)"}</span> · Match {result.score}%
          </p>
        ) : null}
        {stt.error ? <p className="mt-3 text-xs text-destructive">Microphone is not available in this browser.</p> : null}
      </div>
      <div className="mt-3 flex gap-2">
        <Button variant="outline" onClick={() => speak(item.target, "normal")}><Volume2 className="size-4" /> Listen</Button>
        <Button className="flex-1" onClick={toggle}>
          {stt.listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          {stt.listening ? "Stop & check" : "Speak"}
        </Button>
        <Button variant="outline" onClick={() => { setResult(null); setI((n) => n + 1); }}>Next</Button>
      </div>
    </div>
  );
}
