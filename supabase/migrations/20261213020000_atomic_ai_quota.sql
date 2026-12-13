-- Atomically consume one daily AI conversation slot for the authenticated learner.
-- The unique key on (user_id, usage_date) is already required by the existing upsert.
create or replace function public.consume_ai_conversation(
  p_usage_date date,
  p_daily_limit integer,
  p_unlimited boolean default false
)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_rows integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.ai_usage (user_id, usage_date, conversations_started)
  values (v_user_id, p_usage_date, 1)
  on conflict (user_id, usage_date)
  do update set
    conversations_started = public.ai_usage.conversations_started + 1,
    updated_at = now()
  where p_unlimited
     or public.ai_usage.conversations_started < greatest(p_daily_limit, 0);

  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$$;

revoke all on function public.consume_ai_conversation(date, integer, boolean) from public;
grant execute on function public.consume_ai_conversation(date, integer, boolean) to authenticated;
