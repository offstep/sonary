# SONARY PWA

Cette branche contient une version web installable construite à partir du fichier `apercu/sonary-apercu.html` de l'archive `sonary.zip`.

## Ce qui est fait
- Le `index.html` reprend le prototype original. Les seules insertions sont les métadonnées PWA et l'enregistrement du service worker.
- Le manifeste utilise des chemins relatifs (`./`) pour fonctionner à la racine ou dans un sous-dossier, notamment avec GitHub Pages.
- Le service worker précache l'écran d'accueil, le manifeste et l'icône, puis utilise une stratégie réseau avec repli hors ligne pour les navigations.
- L'icône SVG SONARY est conservée.

## Limites fonctionnelles à ce stade
- Le prototype utilise des morceaux et des appareils fictifs ; il ne contient pas de catalogue musical réel.
- `CONFIG.baseUrl` est vide dans le prototype. Les routes du contrat API ne sont donc pas connectées à un backend.
- La lecture réelle de titres, la reconnaissance, les téléchargements, les favoris synchronisés et les playlists nécessitent les services décrits dans `docs/api-contract.yaml`.
- Le mode hors ligne conserve le shell de l'application ; il ne télécharge pas les fichiers audio du catalogue.
- Les commandes Media Session sont prises en charge par le navigateur quand il le permet. Les fonctions natives Android/iOS ne sont pas incluses dans une PWA.

## Déploiement GitHub Pages
Publier le contenu de cette branche depuis la racine du dépôt. Les chemins relatifs du manifeste et du service worker sont conçus pour une URL de projet du type `https://<compte>.github.io/sonary/`.

Après activation de Pages, ouvrir l'URL HTTPS, attendre le chargement, puis utiliser le menu du navigateur **Installer l'application** ou **Ajouter à l'écran d'accueil** selon le navigateur.

## Vérifications
Le JavaScript du prototype et du service worker doit être vérifié avec `node --check`. Vérifier aussi que `manifest.webmanifest`, `sw.js` et `icons/icon.svg` répondent depuis l'URL HTTPS publiée. Le fonctionnement réel du service worker et l'installation doivent ensuite être confirmés sur un navigateur mobile.
