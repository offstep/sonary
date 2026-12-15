# Sonary : projet Expo

## Installation
    npx create-expo-app@latest sonary --template blank-typescript
    cd sonary
    npx expo install expo-router expo-audio react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-linear-gradient @expo/vector-icons zustand

1. Copiez `app/`, `src/` et `app.json` dans le projet, supprimez `App.tsx` et `index.ts`.
2. Dans `package.json` : `"main": "expo-router/entry"`.
3. Lancement rapide (Expo Go) : `npx expo start`. L'interface fonctionne, la lecture est simulée.
4. Écran verrouillé, lecture en arrière-plan : build natif obligatoire, `npx expo run:ios` ou `npx expo run:android` (ou EAS Build).

## Backend Supabase
1. Copier `.env.example` vers `.env`.
2. Renseigner `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (clé publishable uniquement, jamais de service_role).
3. Les écrans Catalogue et Recherche lisent les tables `tracks`, `artists` et `albums` via Supabase. La lecture du catalogue est publique en mode invité ; les données privées restent protégées par RLS.
4. Les favoris, playlists, historique et recommandations personnalisées nécessitent une session utilisateur ; l'écran de connexion et leur synchronisation sont à terminer.
5. La lecture réelle et les téléchargements restent désactivés tant qu'une source audio licenciée et une distribution sécurisée ne sont pas configurées.

## État
Présents : splash, accueil, recherche, découverte, bibliothèque, profil, lecteur, centre de contrôle avec appareils, paroles, reconnaissance, téléchargements (simulés), moteur audio expo-audio.
Pas encore portés : PLAY, Studio, DJ automatique, Mood Engine, Sonary AI, menu en roue, aperçu d'écran verrouillé.
Limite : expo-audio gère lecture/pause/position sur l'écran verrouillé ; précédent/suivant demandent react-native-track-player.
