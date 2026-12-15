-- Public catalogue metadata can be browsed in guest mode.
-- This does not expose user-owned rows or grant any write access.
drop policy if exists "Public can read artists" on public.artists;
drop policy if exists "Public can read albums" on public.albums;
drop policy if exists "Public can read tracks" on public.tracks;
create policy "Public can read artists" on public.artists for select to anon using (true);
create policy "Public can read albums" on public.albums for select to anon using (true);
create policy "Public can read tracks" on public.tracks for select to anon using (true);
