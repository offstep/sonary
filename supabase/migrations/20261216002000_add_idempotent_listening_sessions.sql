-- Reliable, idempotent listening-session progress.
alter table public.listening_history
  add column if not exists session_id uuid,
  add constraint listening_history_user_session_key unique (user_id, session_id);

create index if not exists idx_listening_history_user_track_played
  on public.listening_history (user_id, track_id, played_at desc);

create or replace function public.record_listening_progress(
  p_session_id uuid,
  p_track_id uuid,
  p_listened_ms integer,
  p_completed boolean default false,
  p_source text default 'search'
)
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_history_id bigint;
begin
  if v_user_id is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;
  if p_session_id is null or p_track_id is null then
    raise exception 'Session ID and track ID are required' using errcode = '22023';
  end if;
  if p_listened_ms is null or p_listened_ms < 0 then
    raise exception 'Listening duration must be a non-negative integer' using errcode = '22023';
  end if;
  if p_source is not null and p_source not in ('search','playlist','radio','recommendation','local','dj','album','artist') then
    raise exception 'Unsupported listening source' using errcode = '22023';
  end if;

  insert into public.listening_history (
    user_id, track_id, session_id, listened_ms, completed, source
  ) values (
    v_user_id, p_track_id, p_session_id, p_listened_ms, coalesce(p_completed, false), coalesce(p_source, 'search')
  )
  on conflict (user_id, session_id) do update
    set listened_ms = greatest(public.listening_history.listened_ms, excluded.listened_ms),
        completed = public.listening_history.completed or excluded.completed,
        source = coalesce(public.listening_history.source, excluded.source)
  returning id into v_history_id;

  return v_history_id;
end;
$$;

revoke all on function public.record_listening_progress(uuid, uuid, integer, boolean, text) from public, anon;
grant execute on function public.record_listening_progress(uuid, uuid, integer, boolean, text) to authenticated;
