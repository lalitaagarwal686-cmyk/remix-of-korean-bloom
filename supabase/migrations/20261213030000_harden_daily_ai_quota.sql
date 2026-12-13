-- Harden the daily AI quota endpoint: callers must not choose the usage date
-- or daily limit. Derive the UTC date and free-tier limit inside Postgres.
drop function if exists public.consume_ai_conversation(date, integer);

create or replace function public.consume_daily_ai_conversation()
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_usage_date date := (now() at time zone 'utc')::date;
  v_unlimited boolean := false;
  v_rows integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select exists (
    select 1
    from public.subscriptions
    where user_id = v_user_id
      and plan = 'premium'
      and status = 'active'
      and (current_period_end is null or current_period_end > now())
  ) into v_unlimited;

  insert into public.ai_usage (user_id, usage_date, conversations_started)
  values (v_user_id, v_usage_date, 1)
  on conflict (user_id, usage_date)
  do update set
    conversations_started = public.ai_usage.conversations_started + 1,
    updated_at = now()
  where v_unlimited
     or public.ai_usage.conversations_started < 1;

  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$$;

revoke all on function public.consume_daily_ai_conversation() from public, anon;
grant execute on function public.consume_daily_ai_conversation() to authenticated;
