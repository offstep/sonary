-- SONARY library sharing, recommendation actions and query indexes.
-- Public playlists are discoverable only to authenticated SONARY users.
create policy "Authenticated users can read public playlists"
on public.playlists for select to authenticated
using (is_public = true);

create policy "Authenticated users can read tracks in public playlists"
on public.playlist_tracks for select to authenticated
using (
  exists (
    select 1 from public.playlists p
    where p.id = playlist_id and (p.user_id = (select auth.uid()) or p.is_public = true)
  )
);

-- Users may mark their own recommendations as saved, dismissed or played.
create policy "Users can update own recommendation status"
on public.ai_recommendations for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Cover foreign-key lookups and the most common library filters.
create index if not exists idx_playlist_tracks_track on public.playlist_tracks(track_id);
create index if not exists idx_history_track on public.listening_history(track_id);
create index if not exists idx_recommendations_track on public.ai_recommendations(track_id);
create index if not exists idx_dj_session_tracks_track on public.dj_session_tracks(track_id);
create index if not exists idx_registered_devices_user_seen on public.registered_devices(user_id, last_seen_at desc);
create index if not exists idx_play_scores_track on public.play_scores(track_id);
create index if not exists idx_tracks_album on public.tracks(album_id);
create index if not exists idx_favorites_track on public.user_favorites(track_id);

-- Keep preference timestamps consistent with profile and playlist timestamps.
drop trigger if exists set_user_preferences_updated_at on public.user_preferences;
create trigger set_user_preferences_updated_at
before update on public.user_preferences
for each row execute function public.set_updated_at();
