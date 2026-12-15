-- Personalized v1 recommendation candidates based on the signed-in user's own listening signals.
-- This is a transparent artist-affinity baseline, not an AI-generated recommendation claim.
create or replace function public.get_my_recommendation_candidates(p_limit integer default 20)
returns table (
  id uuid,
  title text,
  artist_id uuid,
  album_id uuid,
  duration_ms integer,
  artwork_url text,
  score numeric,
  reason text
)
language sql
stable
security invoker
set search_path = ''
as $$
  with artist_signals as (
    select
      t.artist_id,
      sum(
        (case
          when h.completed then 1.5::numeric
          else greatest(0.25::numeric, least(h.listened_ms::numeric / 180000.0, 1.0::numeric))
        end)
        * greatest(
            0.1::numeric,
            1.0::numeric - (extract(epoch from (now() - h.played_at)) / 86400.0 / 180.0)::numeric
          )
      ) as affinity
    from public.listening_history h
    join public.tracks t on t.id = h.track_id
    where h.user_id = (select auth.uid())
      and t.artist_id is not null
      and h.played_at >= now() - interval '180 days'
      and h.listened_ms >= 10000
    group by t.artist_id

    union all

    select t.artist_id, 2.0::numeric as affinity
    from public.user_favorites f
    join public.tracks t on t.id = f.track_id
    where f.user_id = (select auth.uid())
      and t.artist_id is not null
  ),
  affinities as (
    select artist_id, sum(affinity) as affinity
    from artist_signals
    group by artist_id
  )
  select
    t.id,
    t.title,
    t.artist_id,
    t.album_id,
    t.duration_ms,
    t.artwork_url,
    least(1.0::numeric, a.affinity / 10.0)::numeric as score,
    'Parce que vous écoutez souvent cet artiste'::text as reason
  from affinities a
  join public.tracks t on t.artist_id = a.artist_id
  where (select auth.uid()) is not null
    and not exists (
      select 1
      from public.listening_history recent
      where recent.user_id = (select auth.uid())
        and recent.track_id = t.id
        and recent.played_at >= now() - interval '30 days'
    )
    and not exists (
      select 1
      from public.user_favorites fav
      where fav.user_id = (select auth.uid())
        and fav.track_id = t.id
    )
  order by a.affinity desc, t.created_at desc
  limit greatest(1, least(coalesce(p_limit, 20), 50));
$$;

revoke all on function public.get_my_recommendation_candidates(integer) from public, anon;
grant execute on function public.get_my_recommendation_candidates(integer) to authenticated;
