-- SONARY initial backend schema
-- Metadata only: offline audio files remain in the app's private device sandbox.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text,
  avatar_path text,
  bio text,
  country_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_length check (username is null or char_length(username) between 3 and 30)
);

create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  normalized_name text,
  biography text,
  image_url text,
  provider text,
  provider_artist_id text,
  created_at timestamptz not null default now(),
  unique (provider, provider_artist_id)
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references public.artists(id) on delete set null,
  title text not null,
  release_date date,
  cover_url text,
  provider text,
  provider_album_id text,
  created_at timestamptz not null default now(),
  unique (provider, provider_album_id)
);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.albums(id) on delete set null,
  artist_id uuid references public.artists(id) on delete set null,
  title text not null,
  duration_ms integer,
  isrc text,
  audio_source text,
  provider text,
  provider_track_id text,
  artwork_url text,
  created_at timestamptz not null default now(),
  constraint tracks_duration_nonnegative check (duration_ms is null or duration_ms >= 0),
  unique (provider, provider_track_id)
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  cover_path text,
  is_public boolean not null default false,
  is_smart boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.playlist_tracks (
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  position integer not null default 0,
  added_at timestamptz not null default now(),
  primary key (playlist_id, track_id),
  constraint playlist_tracks_position_nonnegative check (position >= 0)
);

create table if not exists public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

create table if not exists public.listening_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id uuid references public.tracks(id) on delete set null,
  played_at timestamptz not null default now(),
  listened_ms integer not null default 0,
  completed boolean not null default false,
  source text,
  constraint listening_history_duration_nonnegative check (listened_ms >= 0)
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  audio_quality text not null default 'high',
  crossfade_seconds integer not null default 0,
  autoplay boolean not null default true,
  ai_personalization boolean not null default true,
  auto_dj_enabled boolean not null default false,
  offline_wifi_only boolean not null default true,
  preferences jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint preferences_crossfade_range check (crossfade_seconds between 0 and 15)
);

create table if not exists public.ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id uuid references public.tracks(id) on delete cascade,
  recommendation_type text not null,
  reason text,
  score numeric(5,4),
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint ai_recommendations_score_range check (score is null or score between 0 and 1)
);

create table if not exists public.dj_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  mood text,
  target_bpm integer,
  settings jsonb not null default '{}'::jsonb,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  constraint dj_sessions_bpm_range check (target_bpm is null or target_bpm between 30 and 300)
);

create table if not exists public.dj_session_tracks (
  session_id uuid not null references public.dj_sessions(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  position integer not null,
  transition_settings jsonb not null default '{}'::jsonb,
  primary key (session_id, position)
);

create table if not exists public.registered_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_name text,
  platform text not null,
  device_token text,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.studio_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  project_data jsonb not null default '{}'::jsonb,
  export_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.play_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_type text not null,
  track_id uuid references public.tracks(id) on delete set null,
  score integer not null default 0,
  accuracy numeric(5,2),
  duration_ms integer,
  played_at timestamptz not null default now(),
  constraint play_scores_nonnegative check (score >= 0),
  constraint play_scores_accuracy_range check (accuracy is null or accuracy between 0 and 100)
);

create index if not exists idx_tracks_artist on public.tracks(artist_id);
create index if not exists idx_albums_artist on public.albums(artist_id);
create index if not exists idx_playlists_user_updated on public.playlists(user_id, updated_at desc);
create index if not exists idx_history_user_played on public.listening_history(user_id, played_at desc);
create index if not exists idx_recommendations_user_created on public.ai_recommendations(user_id, created_at desc);
create index if not exists idx_dj_sessions_user_created on public.dj_sessions(user_id, created_at desc);
create index if not exists idx_studio_projects_user_updated on public.studio_projects(user_id, updated_at desc);
create index if not exists idx_play_scores_user_played on public.play_scores(user_id, played_at desc);

-- Enable RLS on every exposed application table.
alter table public.profiles enable row level security;
alter table public.artists enable row level security;
alter table public.albums enable row level security;
alter table public.tracks enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.user_favorites enable row level security;
alter table public.listening_history enable row level security;
alter table public.user_preferences enable row level security;
alter table public.ai_recommendations enable row level security;
alter table public.dj_sessions enable row level security;
alter table public.dj_session_tracks enable row level security;
alter table public.registered_devices enable row level security;
alter table public.studio_projects enable row level security;
alter table public.play_scores enable row level security;

-- Public catalogue metadata is readable by signed-in users; writes stay server-side.
create policy "Signed-in users can read artists" on public.artists for select to authenticated using (true);
create policy "Signed-in users can read albums" on public.albums for select to authenticated using (true);
create policy "Signed-in users can read tracks" on public.tracks for select to authenticated using (true);

create policy "Users can read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users can insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users can update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Users manage own playlists" on public.playlists for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage tracks in own playlists" on public.playlist_tracks for all to authenticated
using (exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = (select auth.uid())))
with check (exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = (select auth.uid())));

create policy "Users manage own favorites" on public.user_favorites for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own listening history" on public.listening_history for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own preferences" on public.user_preferences for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users read own recommendations" on public.ai_recommendations for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users manage own DJ sessions" on public.dj_sessions for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage tracks in own DJ sessions" on public.dj_session_tracks for all to authenticated
using (exists (select 1 from public.dj_sessions s where s.id = session_id and s.user_id = (select auth.uid())))
with check (exists (select 1 from public.dj_sessions s where s.id = session_id and s.user_id = (select auth.uid())));
create policy "Users manage own devices" on public.registered_devices for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own Studio projects" on public.studio_projects for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users read own PLAY scores" on public.play_scores for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert own PLAY scores" on public.play_scores for insert to authenticated with check ((select auth.uid()) = user_id);

create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_playlists_updated_at before update on public.playlists for each row execute function public.set_updated_at();
create trigger set_studio_projects_updated_at before update on public.studio_projects for each row execute function public.set_updated_at();

-- Create a profile and default preferences for each newly registered account.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''));
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

revoke all on function public.handle_new_user() from public, anon, authenticated;
