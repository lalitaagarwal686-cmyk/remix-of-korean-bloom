-- Korean vocabulary (from the National Institute of Korean Language's Korean Learners' Dictionary)
-- and per-learner review progress. Safe to run more than once.
create extension if not exists pg_trgm;

create table if not exists public.vocabulary (
  id text primary key,
  word text not null,
  homonym int,
  pos text,
  level text,
  unit text,
  category text,
  hanja text,
  pronunciation text,
  audio_url text,
  senses jsonb not null default '[]',
  english text
);

create index if not exists vocabulary_word_trgm on public.vocabulary using gin (word gin_trgm_ops);
create index if not exists vocabulary_english_trgm on public.vocabulary using gin (english gin_trgm_ops);
create index if not exists vocabulary_level_idx on public.vocabulary (level);

alter table public.vocabulary enable row level security;
drop policy if exists "vocabulary is readable by everyone" on public.vocabulary;
create policy "vocabulary is readable by everyone" on public.vocabulary for select using (true);

create table if not exists public.vocabulary_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_id text not null references public.vocabulary(id) on delete cascade,
  box int not null default 1,
  next_review timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, entry_id)
);

alter table public.vocabulary_progress enable row level security;
drop policy if exists "own progress select" on public.vocabulary_progress;
drop policy if exists "own progress insert" on public.vocabulary_progress;
drop policy if exists "own progress update" on public.vocabulary_progress;
create policy "own progress select" on public.vocabulary_progress for select using (auth.uid() = user_id);
create policy "own progress insert" on public.vocabulary_progress for insert with check (auth.uid() = user_id);
create policy "own progress update" on public.vocabulary_progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
