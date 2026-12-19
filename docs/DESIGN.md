# Design contract : Ma cave (v2, « la cave, le soir »)

**Utilisateur et tâche.** Client : debout devant sa cave, téléphone en main, il veut savoir quoi ouvrir et noter ce qu'il ouvre en un geste. Conseiller : sur ordinateur, il veut voir qui a quoi, qui boit quoi, et ce qui arrive en fin de garde. Visiteur : comprendre en quelques secondes qui est Benjamin et ce qu'il propose.

**Objet à lire en premier.** La fenêtre de dégustation d'un vin (la frise) et son statut. Elle apparaît sur l'accueil (panneau en verre), sur chaque carte, sur la fiche vin et dans « Ce soir, ouvrez » du tableau de bord client.

**Action principale.** Client : « J'ouvre ». Visiteur : « Découvrir l'abonnement » (offre « Accès à Ma cave »).

## Direction

Photos de cave plein cadre, assombries par un voile lie-de-vin, grand titre serif crème. Le site public alterne bandeaux photo sombres et sections claires (craie, papier). L'espace client reste clair et dense : la photo n'y apparaît qu'en bandeau d'accueil et sur les cartes de vin.

## Couleurs

| Rôle | Valeur |
|---|---|
| Fond clair | Craie #E8EAE6, Papier #F6F7F4 |
| Texte | Ardoise #1E2A2D, secondaire #4B5A5E |
| Primaire | Lie #5A1627 |
| Sur photo | Crème #F3EEE4, crème atténuée 78 % |
| Accent rare | Laiton clair #D9B968 (tarifs, « Ce soir, ouvrez ») |
| Voile photo | dégradé #120A0D de 92 % à 18 % |
| Verre | #1E1418 à 42 %, flou 18 px, filet blanc 16 % |

Statuts (annexe D), texte AA vérifié : urgence #A12828, rapidement #954A00, apogée #6B3FA0, prêt #236A32, garde #2C5F9E. Sur verre sombre : variantes claires (#FF9A9A, #F0A24B, #C9B0F0, #8FDA9E, #9CC2F5).

## Typographie

Josefin Sans (graisse 600) pour les titres et noms de vins (titre d'accueil jusqu'à 4,6 rem, interlignage 1,05, sans resserrement des lettres). Hanken Grotesk pour tout le reste, et pour les chiffres (tabulaires).

## Composants

- **Panneau en verre** : un seul par écran, toujours posé sur une photo (frise de l'accueil, soirées, « Ce soir, ouvrez »). Jamais sur fond uni.
- **Tuile photo** : services et formules de soirée, texte en bas sur voile.
- **Carte d'article** : photo 16:10 choisie selon la catégorie.
- **Carte de vin** : photo de l'étiquette si elle existe, sinon photo de verre selon la couleur.
- **Bandeau de page** : photo plein cadre de 340 à 400 px sous un en-tête transparent.
- **Offres** : l'abonnement en grande tuile photo ; toute autre offre en ligne secondaire sur fond papier (« Option, sur demande »), jamais en tuile de même niveau.
- **Bandeau de fiche vin** : photo de la région d'origine sous voile sombre, nom du vin en crème, photo de l'étiquette au premier plan. Statuts en variantes claires, comme sur le verre.
- **Panneau « Bien servir »** : colonne latérale de 280 px à partir de 1200 px (catalogue, fiche vin), tiroir ouvert par le bouton « Bien servir » en dessous.
- **Vue Carré** : un carré de 26 px par bouteille, couleur du vin, blocs par stade avec un filet de couleur de statut (garde, prêt, urgence, non renseigné). Sous 720 px : un carré de 48 px par référence avec le nombre.
- **Emplacement à fournir** : filet pointillé et mention « à fournir » (`.todo`, `.placeholder`). Jamais de texte inventé à la place.

## Mouvement

- Une seule séquence à l'ouverture de l'accueil : titre, texte, boutons, puis panneau en verre ; la frise se dessine.
- Fond de l'accueil : cinq photos de cave et de vigne en fondu enchaîné (1,6 s) toutes les 7 s, chacune reculant lentement ; défilement automatique, sans bouton. Seules la photo affichée et la suivante sont chargées.
- Une lueur lie-de-vin et laiton tourne derrière le panneau en verre (18 s).
- Profondeur au défilement sur les bandeaux photo, seulement si le navigateur gère les animations liées au défilement.
- Réactions aux gestes : zoom léger des photos au survol, tiroir, annulation après ouverture.
- `prefers-reduced-motion` coupe tout.

## Photos

Unsplash (licence Unsplash) pour les photos d'ambiance ; photos de région : Wikimedia Commons en CC0 ou domaine public. Fichiers WebP en deux tailles dans `public/photos/`, crédits dans `public/photos/CREDITS.md` et sur `/legal/credits-photos`. Aucune photo de personne ne représente Benjamin : le portrait et les photos de soirées réelles restent des emplacements marqués.

## Défauts interdits

Verre sur fond uni ou partout, dégradés décoratifs sans photo, cartes identiques sans image, étiquettes en majuscules espacées, mot unique en italique dans un titre, flèches ajoutées aux boutons, tirets longs dans les textes, chiffres ou témoignages inventés.

## Preuves de finition

Captures 375, 768 et 1440 px ; thème sombre ; navigation au clavier (anneau laiton visible sur photo) ; aucun défilement horizontal à 375 px sur les pages publiques.
