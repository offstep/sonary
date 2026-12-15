-- Public, read-only catalogue for the first private SONARY build.
-- No account is required to browse or search the catalogue.
grant select on table public.artists, public.albums, public.tracks to anon, authenticated;

-- Consolidate earlier catalogue policies so each table has one clear public-read rule.
drop policy if exists "Public can read artists" on public.artists;
drop policy if exists "Signed-in users can read artists" on public.artists;
drop policy if exists "Public can read albums" on public.albums;
drop policy if exists "Signed-in users can read albums" on public.albums;
drop policy if exists "Public can read tracks" on public.tracks;
drop policy if exists "Signed-in users can read tracks" on public.tracks;

drop policy if exists "Anyone can read artists" on public.artists;
create policy "Anyone can read artists" on public.artists
for select to anon, authenticated using (true);

drop policy if exists "Anyone can read albums" on public.albums;
create policy "Anyone can read albums" on public.albums
for select to anon, authenticated using (true);

drop policy if exists "Anyone can read tracks" on public.tracks;
create policy "Anyone can read tracks" on public.tracks
for select to anon, authenticated using (true);
