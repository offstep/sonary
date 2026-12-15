# SONARY

Backend foundation and mobile data layer for SONARY, an independent intelligent music application.

## Supabase project

- Project: SONARY
- Project ref: `umffmishxoiqxqvinlyp`
- Region: Paris (`eu-west-3`)
- Dashboard: https://supabase.com/dashboard/project/umffmishxoiqxqvinlyp

## Stack

- Supabase Auth for identity, password sign-in, password reset and persistent sessions.
- PostgreSQL for catalogue metadata, profiles, playlists, favorites, listening history, preferences, AI recommendations, DJ sessions, Studio projects and PLAY scores.
- React Native / Expo client integration with `expo-audio` for playback.
- Supabase Storage for permitted user assets (not the private offline audio library).
- Supabase Edge Functions for future privileged integrations and AI orchestration.

## Implemented client services

The `src/` directory contains the first reusable TypeScript service layer:

- `lib/supabase.ts`: configured Supabase client with OS-secured, chunked Expo SecureStore session persistence.
- `services/auth.ts`: email registration, login, logout, password reset and auth-state subscription.
- `services/profile.ts`: read and update the signed-in user's profile.
- `services/music.ts`: track search, track detail and new-release catalogue queries.
- `services/library.ts`: playlists, playlist tracks and favorites.
- `services/listening.ts`: listening-history writes and history retrieval.\n- `services/audio-settings.ts`: persistent audio preferences and output-control preferences.\n- `services/devices.ts`: register, heartbeat, list and remove SONARY app installations.\n- `services/dj.ts`: save and retrieve autonomous DJ sessions and their track sequences.\n- `services/studio.ts`: create, save, list and delete Studio projects.\n- `services/play.ts`: save and retrieve PLAY game scores.
- `services/recommendations.ts`: retrieve generated recommendations, save or dismiss them, and request personalized candidate tracks.
- `services/library.ts`: create, edit, delete, share, browse and reorder playlists; manage favorites.
- `player/engine.ts`: app-wide playback engine with queue, play/pause, next/previous, seek, shuffle, repeat, volume, speed and lock-screen metadata.
- `player/useSonaryPlayer.ts`: React hook for mini-player and full-player screens.
- `player/types.ts`: shared track and playback state types.

Import the public API from `src/index.ts`.

## Mobile setup

Install these runtime dependencies in the Expo application:

```bash
npx expo install expo-secure-store react-native-url-polyfill expo-audio
npm install @supabase/supabase-js
```

Enable background playback in the Expo config plugin (see `app.json.example`), then copy `.env.example` to `.env` and set the project's publishable key:

```env
EXPO_PUBLIC_SUPABASE_URL=https://umffmishxoiqxqvinlyp.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

Get the publishable key from the SONARY project's **Connect** dialog or **Settings → API Keys**. Only the publishable key belongs in the mobile app. Never place a Supabase secret/service-role key or music-provider private credentials in an `EXPO_PUBLIC_*` variable.

## Database

Migrations are in `supabase/migrations/`. They create 15 application tables, indexes, ownership policies and account-creation triggers. All 15 public tables have Row Level Security enabled. Listening history uses a per-playback session ID and an atomic progress RPC so repeated progress updates are idempotent. The database stores metadata only: offline audio files remain in the app's private device sandbox.

## Security and product constraints

- User-owned rows are restricted by `auth.uid()` policies.
- The client verifies the current user through `auth.getUser()` before account-scoped operations.
- Do not use editable user metadata as an authorization source.
- Never expose service-role/secret keys in the app.
- Music catalogue, streaming, recognition, lyrics, translations and downloads must use providers only within their licensing and API terms. SONARY does not bypass DRM or third-party access controls.

## Current scope

The database, reusable client service layer and first playback-engine layer are in place. The player engine is wired to `expo-audio`, but still needs to be compiled and tested in a real Expo app on Android and iOS. External music-provider integrations, the recommendation-generation engine, DJ intelligence, Studio audio processing and PLAY game logic remain separate milestones. The recommendation layer now includes a transparent v1 artist-affinity baseline: it ranks unplayed catalogue tracks using the signed-in user's listening history and favorites. It is a deterministic candidate generator, not an AI model; collaborative filtering and AI ranking remain future milestones. Audio-output routing and Bluetooth accessory telemetry are native OS responsibilities: the backend stores user preferences and SONARY app-device registrations, not invented battery or signal readings from headphones.
