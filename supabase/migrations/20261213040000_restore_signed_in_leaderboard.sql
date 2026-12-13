-- The signed-in leaderboard UI ranks learners across the cohort. Keep the
-- data visible only to authenticated learners, not anonymous visitors.
drop policy if exists "Learners can read own leaderboard entry" on public.leaderboard_entries;
drop policy if exists "Leaderboard readable by signed-in users" on public.leaderboard_entries;
create policy "Leaderboard readable by signed-in users"
  on public.leaderboard_entries
  for select to authenticated
  using (auth.uid() is not null);
