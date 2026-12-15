# Sonary : paquet de travail

## Contenu
- `apercu/sonary-apercu.html` : l'aperçu interactif complet (ouvrir dans un navigateur, de préférence sur téléphone). C'est la version la plus à jour.
- `docs/api-contract.yaml` : contrat d'API (OpenAPI 3) attendu par l'interface.
- `expo-projet/` : projet Expo/React Native (voir son README). Style et services à jour ; PLAY, Studio, DJ, Mood Engine, Sonary AI et la roue de navigation restent à porter depuis l'aperçu.

## Brancher le backend dans l'aperçu
Dans le script de `sonary-apercu.html`, renseigner `CONFIG.baseUrl`. Trois couches passent alors par le réseau : `/catalog`, `/tracks/{id}/lyrics`, `/ai/suggestions` (et `/devices`). Le backend doit autoriser le CORS.
Tout le reste (recherche, reconnaissance, téléchargements, favoris, playlists) est encore simulé : les routes sont déjà décrites dans le contrat (`x-status: planned`).

## Limites connues
- Aucun son réel pour les morceaux fictifs. Seuls Beat Tap et le Studio produisent de l'audio.
- Notification média : via le navigateur uniquement. Widget d'écran d'accueil, activité en direct iOS et notification Android native demandent un build natif.
- Appareils, batterie, latence : données de démonstration.
