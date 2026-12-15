# Sonary : projet Expo

## Installation
    npx create-expo-app@latest sonary --template blank-typescript
    cd sonary
    npx expo install expo-router expo-audio react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-linear-gradient @expo/vector-icons zustand

1. Copiez `app/`, `src/` et `app.json` dans le projet, supprimez `App.tsx` et `index.ts`.
2. Dans `package.json` : `"main": "expo-router/entry"`.
3. Lancement rapide (Expo Go) : `npx expo start`. L'interface fonctionne, la lecture est simulée.
4. Écran verrouillé, lecture en arrière-plan : build natif obligatoire, `npx expo run:ios` ou `npx expo run:android` (ou EAS Build).

## Backend
Définir `EXPO_PUBLIC_API_URL` (ex. `https://api.exemple.com`). Tout passe par `src/services/api.ts`, voir `../docs/api-contract.yaml`.
La lecture réelle démarre quand `GET /tracks/{id}/source` renvoie une URL. Sans source, la lecture est simulée.

## État
Présents : splash, accueil, recherche, découverte, bibliothèque, profil, lecteur, centre de contrôle avec appareils, paroles, reconnaissance, téléchargements (simulés), moteur audio expo-audio.
Pas encore portés : PLAY, Studio, DJ automatique, Mood Engine, Sonary AI, menu en roue, aperçu d'écran verrouillé.
Limite : expo-audio gère lecture/pause/position sur l'écran verrouillé ; précédent/suivant demandent react-native-track-player.
