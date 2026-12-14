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
- React Native / Expo client integration.
- Supabase Storage for permitted user assets (not the private offline audio library).
- Supabase Edge Functions for future privileged integrations and AI orchestration.

## Implemented client services

The `src/` directory contains the first reusable TypeScript service layer:

- `lib/supabase.ts`: configured Supabase client with OS-secured, chunked Expo SecureStore session persistence.
- `services/auth.ts`: email registration, login, logout, password reset and auth-state subscription.
- `services/profile.ts`: read and update the signed-in user's profile.
- `services/music.ts`: track search, track detail and new-release catalogue queries.
- `services/library.ts`: playlists, playlist tracks and favorites.
- `services/listening.ts`: listening-history writes and history retrieval.

Import the public API from `src/index.ts`.

## Mobile setup

Install these runtime dependencies in the Expo application:

```bash
npx expo install expo-secure-store react-native-url-polyfill
npm install @supabase/supabase-js
```

Copy `.env.example` to `.env` and set the project's publishable key:

```env
EXPO_PUBLIC_SUPABASE_URL=https://umffmishxoiqxqvinlyp.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

Get the publishable key from the SONARY project's **Connect** dialog or **Settings → API Keys**. Only the publishable key belongs in the mobile app. Never place a Supabase secret/service-role key or music-provider private credentials in an `EXPO_PUBLIC_*` variable.

## Database

The initial migration is in `supabase/migrations/`. It creates 15 application tables, indexes, ownership policies and account-creation triggers. All 15 public tables have Row Level Security enabled. The database stores metadata only: offline audio files remain in the app's private device sandbox.

## Security and product constraints

- User-owned rows are restricted by `auth.uid()` policies.
- The client verifies the current user through `auth.getUser()` before account-scoped operations.
- Do not use editable user metadata as an authorization source.
- Never expose service-role/secret keys in the app.
- Music catalogue, streaming, recognition, lyrics, translations and downloads must use providers only within their licensing and API terms. SONARY does not bypass DRM or third-party access controls.

## Current scope

The database and first client-side service layer are in place. The actual playback engine, provider integrations, recommendation/DJ intelligence, Studio processing and PLAY game logic are separate implementation milestones; they are not claimed as completed by these service modules.
