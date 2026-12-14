# SONARY Backend

Backend foundation for SONARY, an independent intelligent music application.

## Stack
- Supabase Auth for identity and sessions.
- PostgreSQL for user-owned metadata, playlists, listening history, preferences and activity.
- Supabase Storage for permitted user assets (not the private offline audio library).
- Supabase Edge Functions for privileged integrations and AI orchestration.
- React Native / Expo client (separate application layer).

## Security principles
- Every exposed table has Row Level Security enabled.
- User-owned rows are scoped to `auth.uid()`.
- Never put a Supabase service-role/secret key in a mobile client.
- Audio files downloaded for offline playback belong in the device's private app sandbox. This database stores metadata only.
- Music catalogue, recognition, lyrics and download providers must be used only within their licensing/API terms.

## Database
The first migration creates the initial account, catalogue metadata, playlists, favorites, listening history, preferences, AI recommendations, DJ sessions, device registrations, Studio projects and PLAY scores.

## Setup
1. Create or select a dedicated Supabase project for SONARY.
2. Link it locally with the Supabase CLI.
3. Review and apply migrations with the Supabase CLI.
4. Configure mobile app environment variables using a publishable key only.
5. Deploy Edge Functions after provider credentials have been configured as server-side secrets.

See `supabase/migrations/` for the schema.
