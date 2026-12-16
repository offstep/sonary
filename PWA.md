# SONARY PWA

## Fonctionnalités intégrées
- Interface originale conservée : lecteur, pochettes, navigation et style visuel restent ceux du prototype SONARY.
- Les morceaux fictifs ne sont plus proposés dans les écrans principaux. La bibliothèque démarre vide.
- Import multiple de fichiers audio depuis le sélecteur de fichiers Android ou du navigateur.
- Copie des fichiers sélectionnés dans IndexedDB, le stockage privé du navigateur pour cette application.
- Les morceaux importés restent disponibles après fermeture et réouverture, y compris hors connexion, tant que les données du site ne sont pas effacées.
- Lecture réelle des fichiers importés, barre de progression, précédent/suivant, recherche locale et suppression de la copie SONARY.
- Supprimer un morceau de SONARY ne supprime pas le fichier original dans le stockage du téléphone.
- Navigation limitée aux écrans réellement fonctionnels : Accueil, Recherche, Bibliothèque et Téléchargements.

## Limites du navigateur
- Une PWA ne peut pas parcourir librement tout le stockage Android. L'utilisateur choisit les fichiers via le sélecteur système.
- Les fichiers sont conservés dans le stockage privé de SONARY (IndexedDB), pas dans le dossier public « Downloads » d'Android.
- La capacité disponible dépend du navigateur et de l'espace libre. Effacer les données du site ou désinstaller l'application peut supprimer les copies locales.
- Le catalogue en ligne, la reconnaissance musicale et la synchronisation entre appareils ne sont pas connectés à un backend à ce stade.

## Déploiement
GitHub Pages publie la PWA depuis la racine du dépôt sur la branche principale. Après publication, ouvrir l'URL HTTPS puis choisir « Installer l'application » ou « Ajouter à l'écran d'accueil » dans le menu de Chrome.

## Vérifications à effectuer
Tester sur Android : importer un MP3, fermer complètement SONARY, couper Internet, rouvrir l'application, lire le morceau, puis supprimer la copie et vérifier que le fichier original est toujours présent.

## Gestion du stockage (mise à jour)
- Affichage du volume des fichiers conservés par la bibliothèque et de l'estimation de quota du navigateur.
- Vérification indicative de l'espace estimé avant chaque import, avec signalement des fichiers qui échouent au lieu de les ignorer silencieusement.
- Demande au navigateur de conserver le stockage de l'origine lorsque cette API est disponible. Le navigateur reste décisionnaire et cette protection n'est pas garantie.
