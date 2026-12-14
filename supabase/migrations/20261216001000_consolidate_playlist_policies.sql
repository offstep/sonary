-- Consolidate playlist RLS policies to avoid overlapping permissive SELECT rules.
drop policy if exists "Users manage own playlists" on public.playlists;
drop policy if exists "Authenticated users can read public playlists" on public.playlists;
create policy "Users can read own or public playlists" on public.playlists
for select to authenticated using ((select auth.uid()) = user_id or is_public = true);
create policy "Users can create own playlists" on public.playlists
for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can update own playlists" on public.playlists
for update to authenticated using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "Users can delete own playlists" on public.playlists
for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Users manage tracks in own playlists" on public.playlist_tracks;
drop policy if exists "Authenticated users can read tracks in public playlists" on public.playlist_tracks;
create policy "Users can read tracks in own or public playlists" on public.playlist_tracks
for select to authenticated using (
  exists (select 1 from public.playlists p where p.id = playlist_id
    and (p.user_id = (select auth.uid()) or p.is_public = true))
);
create policy "Users can add tracks to own playlists" on public.playlist_tracks
for insert to authenticated with check (
  exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = (select auth.uid()))
);
create policy "Users can update tracks in own playlists" on public.playlist_tracks
for update to authenticated using (
  exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = (select auth.uid()))
) with check (
  exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = (select auth.uid()))
);
create policy "Users can remove tracks from own playlists" on public.playlist_tracks
for delete to authenticated using (
  exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = (select auth.uid()))
);