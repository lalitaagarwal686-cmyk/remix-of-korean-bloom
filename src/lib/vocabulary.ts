import { LOCAL_GRAMMAR, LOCAL_VOCABULARY } from "@/lib/local-curriculum";
import type { Database } from "@/integrations/supabase/types";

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
  hindi: string | null;
};
export type Kind = "words" | "grammar";
type KoreanLevel = Database["public"]["Enums"]["korean_level"];

export const LEVELS: { value: KoreanLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "topik_i", label: "TOPIK I" },
  { value: "intermediate", label: "Intermediate" },
  { value: "topik_ii", label: "TOPIK II" },
  { value: "advanced", label: "Advanced" },
];

export const levelLabel = (v?: string | null) =>
  LEVELS.find((l) => l.value === v)?.label ?? "Unlisted";

export const SOURCE_CREDIT =
  "Korean vocabulary and grammar curriculum in the connected Urinara Academy database.";

const WORD_COLUMNS =
  "id,hangul,romanization,english,hindi,level,part_of_speech,category,example_ko,example_en,example_hi";
const GRAMMAR_COLUMNS =
  "id,pattern,meaning,level,explanation_en,explanation_hi,example_ko,example_en,example_romanization,speech_level";

function fromWord(row: {
  id: string;
  hangul: string;
  romanization: string;
  english: string;
  hindi: string;
  level: KoreanLevel;
  part_of_speech: string;
  category: string;
  example_ko: string;
  example_en: string;
  example_hi: string;
}): VocabEntry {
  return {
    id: row.id,
    word: row.hangul,
    pos: row.part_of_speech,
    level: row.level,
    unit: null,
    category: row.category,
    hanja: null,
    pronunciation: row.romanization,
    audio_url: null,
    english: row.english,
    hindi: row.hindi,
    senses: [{
      ko: row.example_ko || row.hangul,
      en: row.english,
      en_def: row.english,
      ex: row.example_ko ? [row.example_ko] : [],
    }],
  };
}

function fromGrammar(row: {
  id: string;
  pattern: string;
  meaning: string;
  level: KoreanLevel;
  explanation_en: string;
  explanation_hi: string;
  example_ko: string;
  example_en: string;
  example_romanization: string;
  speech_level: string;
}): VocabEntry {
  return {
    id: row.id,
    word: row.pattern,
    pos: "Grammar",
    level: row.level,
    unit: "Grammar",
    category: row.speech_level,
    hanja: null,
    pronunciation: row.example_romanization,
    audio_url: null,
    english: row.meaning,
    hindi: row.explanation_hi,
    senses: [{
      ko: row.example_ko || row.pattern,
      en: row.meaning,
      en_def: row.explanation_en,
      ex: row.example_ko ? [row.example_ko] : [],
    }],
  };
}

export async function searchVocabulary(opts: {
  kind: Kind;
  level?: string | undefined;
  q?: string;
  page: number;
  pageSize?: number;
}) {
  const size = opts.pageSize ?? 24;
  const term = (opts.q ?? "").normalize("NFC").trim().toLocaleLowerCase();

  const rows: VocabEntry[] = opts.kind === "grammar"
    ? LOCAL_GRAMMAR.map((row) => ({
        id: row.id,
        word: row.pattern,
        pos: "Grammar",
        level: row.level,
        unit: "Grammar",
        category: row.speech_level,
        hanja: null,
        pronunciation: row.example_romanization,
        audio_url: null,
        english: row.meaning,
        hindi: row.explanation_hi,
        senses: [{ ko: row.example_ko, en: row.meaning, en_def: row.explanation_en, ex: [row.example_ko] }],
      }))
    : LOCAL_VOCABULARY.map((row, index) => ({
        id: `local-vocab-${index + 1}`,
        word: row[0],
        pos: row[5],
        level: row[4],
        unit: null,
        category: row[6],
        hanja: null,
        pronunciation: row[1],
        audio_url: null,
        english: row[2],
        hindi: row[3],
        senses: [{ ko: row[7], en: row[8], en_def: row[8], ex: [row[7]] }],
      }));

  const filtered = rows.filter((row) => {
    const matchesLevel = !opts.level || row.level === opts.level;
    const haystack = [row.word, row.english, row.hindi, row.senses[0]?.ko, row.senses[0]?.en_def]
      .filter(Boolean).join(" ").toLocaleLowerCase();
    return matchesLevel && (!term || haystack.includes(term));
  });
  const from = opts.page * size;
  return { rows: filtered.slice(from, from + size), total: filtered.length };
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export async function loadDeck(kind: Kind, level: string | undefined, size = 20) {
  const first = await searchVocabulary({ kind, ...(level ? { level } : {}), page: 0, pageSize: 80 });
  if (!first.total) return [] as VocabEntry[];
  const pageCount = Math.max(1, Math.ceil(first.total / 80));
  const page = Math.floor(Math.random() * pageCount);
  const deck = page === 0
    ? first.rows
    : (await searchVocabulary({ kind, ...(level ? { level } : {}), page, pageSize: 80 })).rows;
  return shuffle(deck).slice(0, size);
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
  for (let j = 1; j <= y.length; j++) d[0]![j] = j;
  for (let i = 1; i <= x.length; i++)
    for (let j = 1; j <= y.length; j++)
      d[i]![j] = Math.min(
        d[i - 1]![j]! + 1,
        d[i]![j - 1]! + 1,
        d[i - 1]![j - 1]! + (x[i - 1] === y[j - 1] ? 0 : 1),
      );
  return Math.max(0, Math.round(100 * (1 - d[x.length]![y.length]! / Math.max(x.length, y.length))));
}
