-- Per-user AI endpoint rate limits. The table is not directly accessible to API roles;
-- a SECURITY DEFINER function enforces fixed server-side limits by operation.
create table if not exists public.ai_request_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  operation text not null check (operation in ('tutor_start', 'tutor_turn', 'pronunciation', 'translate', 'explain')),
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, operation)
);

alter table public.ai_request_limits
  drop constraint if exists ai_request_limits_operation_check;
alter table public.ai_request_limits
  add constraint ai_request_limits_operation_check
  check (operation in ('tutor_start', 'tutor_turn', 'pronunciation', 'translate', 'explain'));

alter table public.ai_request_limits enable row level security;
revoke all on table public.ai_request_limits from public, anon, authenticated;

create or replace function public.consume_ai_request(p_operation text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_window_start timestamptz := date_trunc('minute', now());
  v_limit integer;
  v_rows integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  case p_operation
    when 'tutor_start' then v_limit := 6;
    when 'tutor_turn' then v_limit := 20;
    when 'pronunciation' then v_limit := 12;
    when 'translate' then v_limit := 5;
    when 'explain' then v_limit := 10;
    else raise exception 'Unsupported AI operation';
  end case;

  insert into public.ai_request_limits (user_id, operation, window_start, request_count)
  values (v_user_id, p_operation, v_window_start, 1)
  on conflict (user_id, operation)
  do update set
    window_start = excluded.window_start,
    request_count = case
      when public.ai_request_limits.window_start = excluded.window_start
        then public.ai_request_limits.request_count + 1
      else 1
    end,
    updated_at = now()
  where public.ai_request_limits.window_start <> excluded.window_start
     or public.ai_request_limits.request_count < v_limit;

  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$$;

revoke all on function public.consume_ai_request(text) from public, anon;
grant execute on function public.consume_ai_request(text) to authenticated;
