create extension if not exists pg_trgm;

-- Reconcile the legacy vocabulary schema with the dictionary importer without dropping data.
-- The existing table may already contain learner-facing columns (hangul, romanization, Hindi examples).
create table if not exists public.vocabulary (
  id text primary key,
  hangul text,
  romanization text,
  english text,
  hindi text,
  level text,
  part_of_speech text,
  category text,
  example_ko text,
  example_en text,
  example_hi text,
  created_at timestamptz not null default now()
);

alter table public.vocabulary
  add column if not exists hangul text,
  add column if not exists romanization text,
  add column if not exists english text,
  add column if not exists hindi text,
  add column if not exists level text,
  add column if not exists part_of_speech text,
  add column if not exists category text,
  add column if not exists example_ko text,
  add column if not exists example_en text,
  add column if not exists example_hi text,
  add column if not exists word text,
  add column if not exists pos text,
  add column if not exists unit text,
  add column if not exists hanja text,
  add column if not exists pronunciation text,
  add column if not exists audio_url text,
  add column if not exists senses jsonb not null default '[]'::jsonb;

-- Keep both naming conventions readable so old and new pages do not disagree.
update public.vocabulary
set
  word = coalesce(nullif(word, ''), hangul),
  hangul = coalesce(nullif(hangul, ''), word),
  pos = coalesce(nullif(pos, ''), part_of_speech),
  part_of_speech = coalesce(nullif(part_of_speech, ''), pos),
  pronunciation = coalesce(nullif(pronunciation, ''), romanization),
  romanization = coalesce(nullif(romanization, ''), pronunciation),
  senses = case
    when senses = '[]'::jsonb and (example_ko is not null or hindi is not null)
    then jsonb_build_array(jsonb_build_object(
      'ko', coalesce(example_hi, hindi, ''),
      'en', coalesce(english, ''),
      'en_def', coalesce(english, ''),
      'ex', case when coalesce(example_ko, '') = '' then '[]'::jsonb else jsonb_build_array(example_ko) end
    ))
    else senses
  end;

create index if not exists vocabulary_word_trgm
  on public.vocabulary using gin (word gin_trgm_ops);
create index if not exists vocabulary_english_trgm
  on public.vocabulary using gin (english gin_trgm_ops);
create index if not exists vocabulary_level_idx
  on public.vocabulary (level);

alter table public.vocabulary enable row level security;
drop policy if exists "vocabulary is readable by everyone" on public.vocabulary;
create policy "vocabulary is readable by everyone"
  on public.vocabulary for select using (true);

-- entry_id is text deliberately: existing vocabulary primary keys may be UUID or text.
create table if not exists public.vocabulary_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_id text not null,
  box int not null default 1 check (box between 1 and 6),
  next_review timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_id)
);

alter table public.vocabulary_progress enable row level security;
drop policy if exists "own progress select" on public.vocabulary_progress;
drop policy if exists "own progress insert" on public.vocabulary_progress;
drop policy if exists "own progress update" on public.vocabulary_progress;
create policy "own progress select" on public.vocabulary_progress
  for select using (auth.uid() = user_id);
create policy "own progress insert" on public.vocabulary_progress
  for insert with check (auth.uid() = user_id);
create policy "own progress update" on public.vocabulary_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
