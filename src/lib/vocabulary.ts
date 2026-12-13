import { supabase } from "@/integrations/supabase/client";

export type Sense = { ko: string; en: string; en_def: string; ex: string[] };
export type VocabEntry = {
  id: string;
  word: string;
  pos: string | null;
  level: string | null;
  unit: string | null;
  category: string | null;
  hanja: string | null;
  pronunciation: string | null;
  audio_url: string | null;
  senses: Sense[];
  english: string | null;
};
export type Kind = "words" | "grammar";

export const LEVELS = [
  { value: "초급", label: "Beginner" },
  { value: "중급", label: "Intermediate" },
  { value: "고급", label: "Advanced" },
] as const;

export const levelLabel = (v?: string | null) => LEVELS.find((l) => l.value === v)?.label ?? "Unlisted";

export const SOURCE_CREDIT =
  "Source: 한국어기초사전 (Korean Learners' Dictionary), National Institute of Korean Language (국립국어원)";

const COLUMNS = "id,word,pos,level,unit,category,hanja,pronunciation,audio_url,senses,english";

// The vocabulary table is not in the generated Supabase types yet.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const table = () => (supabase as any).from("vocabulary");

// Grammar expressions have unit "문법‧표현"; everything else is a word or phrase.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function scoped(query: any, kind: Kind, level?: string) {
  let q = kind === "grammar" ? query.like("unit", "문법%") : query.not("unit", "like", "문법%");
  if (level) q = q.eq("level", level);
  return q;
}

export async function searchVocabulary(opts: {
  kind: Kind;
  level?: string;
  q?: string;
  page: number;
  pageSize?: number;
}) {
  const size = opts.pageSize ?? 24;
  let query = scoped(table().select(COLUMNS, { count: "exact" }), opts.kind, opts.level);
  const term = (opts.q ?? "").trim().replace(/[,()%*]/g, " ");
  if (term) query = query.or(`word.ilike.%${term}%,english.ilike.%${term}%`);
  const { data, count, error } = await query
    .order("word")
    .range(opts.page * size, opts.page * size + size - 1);
  if (error) throw error;
  return { rows: (data ?? []) as VocabEntry[], total: (count ?? 0) as number };
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function loadDeck(kind: Kind, level: string | undefined, size = 20) {
  const head = await scoped(table().select("id", { count: "exact", head: true }), kind, level);
  const total: number = head.count ?? 0;
  if (!total) return [] as VocabEntry[];
  const start = Math.floor(Math.random() * Math.max(1, total - 80));
  const { data, error } = await scoped(table().select(COLUMNS), kind, level)
    .order("id")
    .range(start, start + 79);
  if (error) throw error;
  return shuffle((data ?? []) as VocabEntry[]).slice(0, size);
}

export const meaning = (e: VocabEntry) =>
  e.english || e.senses?.[0]?.en || e.senses?.[0]?.ko || "";

export const firstExample = (e: VocabEntry) =>
  e.senses?.flatMap((s) => s.ex ?? []).find(Boolean) ?? "";

const norm = (s: string) => s.normalize("NFC").replace(/[\s.,!?~'"]/g, "");

/** 0–100 similarity between what was said and the target text. */
export function similarity(heard: string, target: string) {
  const x = norm(heard);
  const y = norm(target);
  if (!x || !y) return 0;
  const d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) d[0][j] = j;
  for (let i = 1; i <= x.length; i++)
    for (let j = 1; j <= y.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1),
      );
  return Math.max(0, Math.round(100 * (1 - d[x.length][y.length] / Math.max(x.length, y.length))));
}
