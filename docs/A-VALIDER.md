# À valider avant mise en ligne

Ce document rassemble ce qui demande votre accord : choix proposés, listes de corrections et questions ouvertes. Un envoi sur `main` publie la démo : validez les photos avant de fusionner.

## 1. Décisions à prendre

| Sujet | Ce qui est en place en attendant |
|---|---|
| Orthographe de l'école « AIVA » | Écrit comme dans vos instructions (`src/content/apropos.ts`) |
| Ajout d'une bouteille par le client | Inchangé : « Ajouter un vin » et le bouton « + » de la fiche restent disponibles |
| Température des rouges intermédiaires (12 à 16 °C) | « Température à confirmer » sur les fiches concernées |
| Photo par défaut des nouveaux vins | Automatique : cru, puis région, puis visuel neutre |
| Bouton du hero « Accéder à ma carte » | Laissé à « Accéder à ma cave », car « carte » semble être une faute de frappe |

Décidé : l'intervention sur place se fait dans un rayon de 25 km autour de Liège, sur devis (`src/content/abonnements.ts`).

## 2. Accords, catalogue et conseils déjà présents chez Claire

Décidé : l'offre Digital comprend des accords mets et vins classiques ; l'offre Sommelier, des accords plus recherchés et personnalisés. Les plats affichés sur les fiches de Claire (« Viandes rouges », « Gibier ») et le filtre « Accords » sont donc conservés.

Restent aussi en place les commentaires du conseiller et le bouton « Demander des vins ». L'espace de Claire ne contient pas le catalogue de 3 000 références.

## 3. Catégories de service

Attribuées vin par vin dans `src/content/service.ts`. Ce sont des propositions.

| Vin | Domaine | Catégorie proposée | Température affichée | À vérifier |
|---|---|---|---|---|
| Pauillac | Château Pontet-Canet | Rouges puissants et structurés | 16 à 18 °C, jamais plus |  |
| Côte-Rôtie | Domaine Jamet | Rouges puissants et structurés | 16 à 18 °C, jamais plus | Syrah structurée |
| Sassicaia | Tenuta San Guido | Rouges puissants et structurés | 16 à 18 °C, jamais plus |  |
| Échezeaux | Domaine de la Romanée-Conti | Rouges intermédiaires | « Température à confirmer » | Cité dans vos points en attente |
| Bourgogne Hautes-Côtes de Nuits | Domaine Bachelet-Monnot | Rouges intermédiaires | « Température à confirmer » | Pinot noir : léger (environ 12 °C) ou intermédiaire ? |
| Les Poyeux | Clos Rougeard | Rouges intermédiaires | « Température à confirmer » | Cabernet franc de garde : intermédiaire ou puissant ? |
| La Mémé | Domaine Gramenon | Rouges intermédiaires | « Température à confirmer » | Grenache : intermédiaire ou puissant ? |
| Barda | Bodega Chacra | Rouges intermédiaires | « Température à confirmer » | Pinot noir de Patagonie |
| Raisins Gaulois | Domaine Lapierre | Rouges légers et fruités | environ 12 °C | Gamay du Beaujolais |
| Le Haut-Lieu Sec | Domaine Huet | Grands blancs | 10 à 12 °C | Vouvray sec de garde |
| Muenchberg Riesling | Domaine Ostertag | Grands blancs | 10 à 12 °C | Grand cru d'Alsace |
| Muscadet Sèvre et Maine | Domaine de la Pépière | Blancs secs, vifs et légers, sans élevage en fût | 7 à 8 °C | Sec et vif |
| Brut Tradition Grand Cru | Champagne Egly-Ouriet | Grands champagnes | 8 à 9 °C | Champagne de grand cru : 8 à 9 °C plutôt que 6 à 8 °C ? |
| Barsac | Château Climens | Blancs moelleux | 6 à 8 °C |  |
| Bandol rosé | Domaine Tempier | Rosés (la plupart) | 7 à 8 °C |  |
| Symphonie rosé | Château Sainte-Marguerite | Rosés (la plupart) | 7 à 8 °C |  |
| Savagnin | Domaine Overnoy-Houillon | Aucune | « Température à confirmer » | Vin orange : aucune catégorie dans votre référence |

Un vin ajouté ensuite affiche « Température à confirmer » tant qu'il n'est pas dans cette liste. Pour le régler depuis le dashboard, il faudrait un champ en base (section 5).

### Températures et conseils corrigés

| Endroit | Ancien texte | Nouveau texte |
|---|---|---|
| Bien servir | Rouges puissants : 16 à 18 °C | Rouges puissants et structurés : 16 à 18 °C, jamais plus |
| Bien servir | Rouges moins puissants : un peu plus frais | Rouges légers et fruités : environ 12 °C |
| Bien servir | Blancs : 8 à 10 °C | Blancs secs, vifs et légers : 7 à 8 °C ; grands blancs : 10 à 12 °C |
| Bien servir | Blancs liquoreux : jusqu'à 6 °C | Blancs moelleux : 6 à 8 °C |
| Bien servir | Pétillants : 8 à 10 °C | Effervescents : 6 à 8 °C ; grands champagnes : 8 à 9 °C |
| Bien servir | Rosés : à fournir | Rosés (la plupart) : 7 à 8 °C |
| Bien servir | Vins orange et vins mutés : à fournir | Lignes retirées, absentes de votre référence |
| Bien servir | Grands vins : ouvrir et/ou carafer environ 2 h avant | Remplacé par vos rubriques de conseils. La case « Ouvrir ou carafer environ 2 h avant » reste sur la fiche, dans « Informations » |
| Article « À quelle température garder ses vins » | Pour les blancs et les bulles prévus pour le week-end, 2 heures au frigo suffisent. | Pour les blancs légers et les rosés prévus pour le week-end, comptez au moins 2 heures au réfrigérateur. Mettez les bulles au frais la veille, ou le matin pour le soir. |

La conservation « entre 10 et 14 °C » de cet article ne contredit pas la référence : elle est inchangée.

## 4. Corrections de texte

| Page | Ancien texte | Nouveau texte |
|---|---|---|
| Accueil, titre | Buvez chaque bouteille au bon moment. | Savourez une bouteille au bon moment |
| Accueil, exemple Côte-Rôtie | À boire rapidement | À savourer rapidement |
| Pied de page | Je vous aide à boire vos vins au bon moment. | Je vous aide à savourer vos vins au bon moment. |
| Articles, catégorie | Accords mets-vins | Accords mets et vins |
| Formulaire d'un vin | Accords mets-vins | Accords mets et vins |
| Article Hautes-Côtes de Nuits | la bourgogne qui reste abordable | la Bourgogne qui reste abordable |
| Article Saumur-Champigny | Coup de coeur | Coup de cœur |
| Cave de Claire | Échézeaux | Échezeaux |
| Bandeau de connexion | Hors-ligne. | Hors ligne. |
| Accueil de « Ma cave » | bues ce mois-ci | ouverte(s) ce mois-ci |
| Services, introduction | Un abonnement pour accéder à votre espace Ma cave et, sur demande, un inventaire sur place. Vous réglez […] | Deux abonnements pour votre cave. Vous réglez […] |
| Contact, introduction | Une question sur l'abonnement, un inventaire sur place, une soirée : écrivez-moi. | Une question sur les abonnements, un inventaire sur place : écrivez-moi. |
| Cartes de vin, sous la frise | À boire avant 2027 | 2027 |

Les articles et pages déjà enregistrés dans Supabase n'ont pas été relus : le projet n'y a pas accès. Seul le nom de la catégorie « Accords mets et vins » y est corrigé à l'affichage.

## 5. Base de données

Décidé : chaque client a un abonnement, Digital ou Sommelier, choisi par le conseiller sur la fiche client. **La migration `supabase/migrations/0005_abonnement.sql` reste à exécuter sur Supabase.** Les clients existants sont « Non renseigné » jusqu'à votre choix.

À décider : régler la catégorie de service de chaque vin depuis le dashboard (`docs/propositions/0006_categorie_service.sql`, non exécutée).

## 6. Dashboard admin

Décidé : toutes les fonctionnalités de soirée sont retirées du code, dashboard compris (compteur, menu, page, onglet de la fiche client, accès aux données).

Décidé aussi : les tables `soiree_requests` et `soiree_internal_notes` sont supprimées par la migration `supabase/migrations/0004_retrait_soirees.sql`. **Elle reste à exécuter sur Supabase**, après la mise en ligne. Elle efface définitivement les demandes reçues : vérifiez d'abord leur nombre avec `select count(*) from soiree_requests;`.

L'onglet « Services » du dashboard existe toujours, mais ne pilote plus le site public : les deux offres sont dans `src/content/offres.ts`.

## 7. Photos

Les pages de licence Unsplash n'ont pas pu être relues (site bloqué depuis l'environnement de travail) : leurs crédits viennent de l'ancienne liste du projet.

### Cartes de vin (accueil client et « Ma cave »)

Décidé : les cartes montrent une bouteille ou un verre ; la photo de région reste sur le bandeau de la fiche. 23 photos ajoutées (`carte-…`), sous licence CC BY 2.0 d'après le jeu de données Open Images de Google. Flickr n'a pas pu être rouvert depuis l'environnement de travail : **vérifiez la licence sur la page de chaque photo avant la mise en ligne**. Aucune bouteille de rosé ni de vin orange n'a été trouvée : ces deux couleurs n'ont que des verres.

### Bandeau de la fiche, par vin de la cave de démonstration

| Vin | Domaine | Niveau | Lieu de la photo | Auteur | Licence | Source |
|---|---|---|---|---|---|---|
| Pauillac | Château Pontet-Canet | Région | Vignoble de Blaye (Gironde) | Tangopaso | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:La_ville_et_le_vignoble_de_Blaye_depuis_la_citadelle.jpg) |
| Barsac | Château Climens | Région | Vignoble de Blaye (Gironde) | Tangopaso | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:La_ville_et_le_vignoble_de_Blaye_depuis_la_citadelle.jpg) |
| Côte-Rôtie | Domaine Jamet | Région | Le Rhône et les vignes de Tain-l'Hermitage | Véronique PAGNIER | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tain_-_Rh%C3%B4ne_et_Vignobles.jpg) |
| La Mémé | Domaine Gramenon | Région | Le Rhône et les vignes de Tain-l'Hermitage | Véronique PAGNIER | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tain_-_Rh%C3%B4ne_et_Vignobles.jpg) |
| Échezeaux | Domaine de la Romanée-Conti | Région | Vignes de la Côte de Nuits | Ile-de-re at German Wikipedia | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cote-de-Nuits_01.JPG) |
| Bourgogne Hautes-Côtes de Nuits | Domaine Bachelet-Monnot | Région | Vignes de la Côte de Nuits | Ile-de-re at German Wikipedia | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cote-de-Nuits_01.JPG) |
| Les Poyeux | Clos Rougeard | Région | Cirque de Bué, près de Sancerre | Cjp24 | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cirque_de_Bu%C3%A9.jpg) |
| Le Haut-Lieu Sec | Domaine Huet | Région | Cirque de Bué, près de Sancerre | Cjp24 | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cirque_de_Bu%C3%A9.jpg) |
| Raisins Gaulois | Domaine Lapierre | Région | Chânes, vu depuis Saint-Amour-Bellevue | Nalex25 | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chanes-Panorama.jpg) |
| Muenchberg Riesling | Domaine Ostertag | Région | Vignoble de Rosenwiller (Bas-Rhin) | Valentin F.R. | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Soleil_%C3%A9crasant_sur_Rosenwiller_et_sa_grande_colline_(50020702136).jpg) |
| Brut Tradition Grand Cru | Champagne Egly-Ouriet | Région | Trépail, Montagne de Reims | Havang(nl) | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tr%C3%A9pail,_vignes_au_pied_de_la_Montagne_de_Reims.JPG) |
| Savagnin | Domaine Overnoy-Houillon | Région | Vignes à Arbois | Benoît Prieur | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wikirencontre_%C3%A0_Arbois_-_juin_2013_-_007.JPG) |
| Bandol rosé | Domaine Tempier | Région | Cabanon dans les vignes, Var | Véronique PAGNIER | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Provence_Vieux_cabanon_au_milieu_des_vignes.jpg) |
| Sassicaia | Tenuta San Guido | Région | Castello la Leccia, Toscane | Der Robert | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Castello_la_Leccia,_Tuscany.jpg) |
| Barda | Bodega Chacra | Neutre | Non précisé (visuel neutre) | Denis Sousa | Licence Unsplash | [Unsplash](https://unsplash.com/photos/PzZnixZv12U) |

**Échezeaux et Côte-Rôtie** affichent pour l'instant leur région : Wikimedia a refusé le téléchargement des photos plus précises (limite de débit). Candidates retenues d'après leur légende et leur licence, images à regarder avant de choisir :

| Vin | Lieu indiqué par la légende | Auteur | Licence | Source |
|---|---|---|---|---|
| Côte-Rôtie | Terrasses de Côte-Rôtie en hiver | Karen (Flickr) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Terrasse_de_C%C3%B4te_R%C3%B4tie_en_hiver.jpg) |
| Côte-Rôtie | Parcelles du vignoble à Ampuis | Daniel CULSAN | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Parcelles_du_vignoble_%C3%A0_Ampuis.jpg) |
| Échezeaux | Vignoble de Vosne-Romanée | Wikipedro | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vosne-Roman%C3%A9e,_le_vignoble.jpg) |
| Échezeaux | Grands Échezeaux (cru voisin), Flagey-Échezeaux | Tomas er | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Grands_%C3%89chezeaux_at_Vougeot_wall.jpg) |

Pour les ajouter : `cru-cote-rotie-800.webp` et `-1600.webp` (ou `cru-echezeaux-…`) dans `public/photos/`, le crédit dans `src/content/photos.ts` et la clé dans `CRUS_DISPONIBLES` (`src/lib/regions.ts`).

Aucune photo de domaine : il faut une autorisation écrite des producteurs.

### Toutes les photos du site

| Fichier | Sujet | Lieu | Auteur | Licence | Source |
|---|---|---|---|---|---|
| `hero` | Bouteilles couchées en cave | Non précisé (visuel neutre) | Hermes Rivera | Licence Unsplash | [Unsplash](https://unsplash.com/photos/aK6WGqxyHFw) |
| `cave-bouteilles` | Rangées de bouteilles | Non précisé (visuel neutre) | Joao Vitor Marcilio | Licence Unsplash | [Unsplash](https://unsplash.com/photos/Sx15E8AtZh0) |
| `cave-futs` | Fûts dans une cave voûtée | Non précisé (visuel neutre) | Tamara Malaniy | Licence Unsplash | [Unsplash](https://unsplash.com/photos/jyii09cghJE) |
| `cave-couloir` | Couloir de cave | Non précisé (visuel neutre) | Amin Zabardast | Licence Unsplash | [Unsplash](https://unsplash.com/photos/mpfXEaWfdoQ) |
| `sommelier` | Service du vin | Non précisé (visuel neutre) | Douglas Lopez | Licence Unsplash | [Unsplash](https://unsplash.com/photos/Lf5Xzq6NvWw) |
| `vignes` | Rangs de vigne en lumière dorée | Non précisé (visuel neutre) | Sven Wilhelm | Licence Unsplash | [Unsplash](https://unsplash.com/photos/2cRXSWyMHA8) |
| `raisins` | Grappes sur la vigne | Non précisé (visuel neutre) | David Köhler | Licence Unsplash | [Unsplash](https://unsplash.com/photos/gBdG886bLDY) |
| `verre-bokeh` | Verre de rouge, lumières | Non précisé (visuel neutre) | Phakphoom Srinorajan | Licence Unsplash | [Unsplash](https://unsplash.com/photos/hPkUQ30hvRA) |
| `vin-rouge` | Verre de vin rouge | Non précisé (visuel neutre) | Denis Sousa | Licence Unsplash | [Unsplash](https://unsplash.com/photos/PzZnixZv12U) |
| `vin-blanc` | Verre de vin blanc | Non précisé (visuel neutre) | Thomas Martinsen | Licence Unsplash | [Unsplash](https://unsplash.com/photos/Eo9ZNtEUH_Y) |
| `vin-rose` | Verre de rosé vu du dessus | Non précisé (visuel neutre) | Taria Camerino | Licence Unsplash | [Unsplash](https://unsplash.com/photos/72ZLcZP3osI) |
| `vin-orange` | Verre ambré, guirlande | Non précisé (visuel neutre) | Oleg Moroz | Licence Unsplash | [Unsplash](https://unsplash.com/photos/ujGvFZf3HWY) |
| `carte-rouge-bouteilles-1` | Bouteilles couchées, en rangées | Non précisé (visuel neutre) | Mighty Travels | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/96223380@N02/12058055345/) |
| `carte-rouge-verre-1` | Verre de vin rouge | Non précisé (visuel neutre) | Bill Holmes | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/flaneur/3117183888) |
| `carte-rouge-bouteilles-2` | Bouteilles rangées dans un tonneau | Non précisé (visuel neutre) | bradleypjohnson | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/bradleypjohnson/5356329846) |
| `carte-rouge-verre-2` | Verre de vin rouge vu du dessus | Non précisé (visuel neutre) | beautiful-dissaster | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/10285404@N06/8721100039) |
| `carte-rouge-bouteille-3` | Bouteille et verre de vin rouge | Non précisé (visuel neutre) | hey Frank! | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/heyfrank/5119090433/) |
| `carte-rouge-verre-3` | Verres de vin rouge alignés | Non précisé (visuel neutre) | Chris Owen | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/chriscruises/15554810938/) |
| `carte-rouge-bouteilles-4` | Bouteilles anciennes couchées | Non précisé (visuel neutre) | Jameson Fink | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/jamesonfink/10079097124) |
| `carte-rouge-verre-4` | Trois verres de vin rouge | Non précisé (visuel neutre) | Dhinakaran Gajavarathan | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/dhinakaran/4238528578) |
| `carte-rouge-bouteilles-5` | Casiers à bouteilles | Non précisé (visuel neutre) | The Travelista | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/travelista/8451257406) |
| `carte-rouge-verre-5` | Verre de vin rouge devant un paysage | Non précisé (visuel neutre) | Omar G! | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/omargutierrez/513568276) |
| `carte-blanc-verre-1` | Verre de vin blanc devant les montagnes | Non précisé (visuel neutre) | Tim Lucas | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/toolmantim/7770039904) |
| `carte-blanc-bouteille-1` | Bouteille de vin blanc | Non précisé (visuel neutre) | Diego | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/dags1974/1634806366) |
| `carte-blanc-verre-2` | Verre de vin blanc sur une table | Non précisé (visuel neutre) | Ryan Albrey | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/ryan-albrey/6289620464) |
| `carte-blanc-bouteille-2` | Bouteille, verre et grappe de raisin blanc | Non précisé (visuel neutre) | digitalrob70 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/digitalrob70/7270476208) |
| `carte-blanc-verre-3` | Verre de vin blanc dans un jardin | Non précisé (visuel neutre) | Connor Dunn | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/connorhd/4671125017) |
| `carte-blanc-verre-4` | Verre de vin blanc sur fond gris | Non précisé (visuel neutre) | Edward Dalmulder | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/edwarddalmulder/3621991747) |
| `carte-bulles-bouteille-1` | Flûte et bouteille de vin effervescent | Non précisé (visuel neutre) | tracy ducasse | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/teagrrl/80012742) |
| `carte-bulles-verre-1` | Flûte de vin effervescent | Non précisé (visuel neutre) | James Brown | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/roguelazer/15014807103) |
| `carte-bulles-verre-2` | Flûte de vin effervescent au coin du feu | Non précisé (visuel neutre) | Mark Mitchell | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/mmitchell/3554927616) |
| `carte-bulles-verre-3` | Flûtes de vin effervescent | Non précisé (visuel neutre) | urbanfoodie33 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/75574760@N00/4023783558) |
| `carte-rose-verre-1` | Verre de rosé devant des fûts | Non précisé (visuel neutre) | Stephanie Chapman | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/imcountingufoz/3984447935) |
| `carte-rose-verre-2` | Verre de rosé, gros plan | Non précisé (visuel neutre) | Jeremy Atkinson | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/cloppy/5058624630) |
| `carte-orange-verre-1` | Verre de vin ambré | Non précisé (visuel neutre) | sylvar | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | [Flickr](https://www.flickr.com/photos/sylvar/10634111945) |
| `region-alsace` | Vignoble | Vignoble de Rosenwiller (Bas-Rhin) | Valentin F.R. | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Soleil_%C3%A9crasant_sur_Rosenwiller_et_sa_grande_colline_(50020702136).jpg) |
| `region-beaujolais` | Vignoble | Chânes, vu depuis Saint-Amour-Bellevue | Nalex25 | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chanes-Panorama.jpg) |
| `region-bordeaux` | Vignoble | Vignoble de Blaye (Gironde) | Tangopaso | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:La_ville_et_le_vignoble_de_Blaye_depuis_la_citadelle.jpg) |
| `region-bourgogne` | Vignoble | Vignes de la Côte de Nuits | Ile-de-re at German Wikipedia | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cote-de-Nuits_01.JPG) |
| `region-champagne` | Vignoble | Trépail, Montagne de Reims | Havang(nl) | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tr%C3%A9pail,_vignes_au_pied_de_la_Montagne_de_Reims.JPG) |
| `region-jura` | Vignoble | Vignes à Arbois | Benoît Prieur | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wikirencontre_%C3%A0_Arbois_-_juin_2013_-_007.JPG) |
| `region-languedoc` | Vignoble | Pouzols-Minervois | Chnarlok | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Panorama_pouzols_minervois.jpg) |
| `region-loire` | Vignoble | Cirque de Bué, près de Sancerre | Cjp24 | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cirque_de_Bu%C3%A9.jpg) |
| `region-provence` | Vignoble | Cabanon dans les vignes, Var | Véronique PAGNIER | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Provence_Vieux_cabanon_au_milieu_des_vignes.jpg) |
| `region-rhone` | Vignoble | Le Rhône et les vignes de Tain-l'Hermitage | Véronique PAGNIER | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tain_-_Rh%C3%B4ne_et_Vignobles.jpg) |
| `region-savoie` | Vignoble | Billième, coteaux de la Charvaz | Jdjogo | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Le_village_de_billieme.JPG) |
| `region-sudouest` | Vignoble | Vallée du Lot à Douelle (Cahors) | Torsade de Pointes | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Douelle_Vue_g%C3%A9n%C3%A9rale11.JPG) |
| `region-toscane` | Vignoble | Castello la Leccia, Toscane | Der Robert | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Castello_la_Leccia,_Tuscany.jpg) |
| `region-piemont` | Vignoble | Barolo | Bruno Sulis | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Barolo_Village_(163795471).jpeg) |
| `region-venetie` | Vignoble | Valdobbiadene | Oursana | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Valdobbiadene_-_San_Giovanni4.jpg) |
| `region-rioja` | Vignoble | Vignes au bord de l'Èbre, El Cortijo | Bea.miau | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vi%C3%B1as_junto_al_Ebro_en_El_Cortijo,_La_Rioja.jpg) |
| `region-douro` | Vignoble | Torre de Moncorvo, Douro supérieur | Magalhães at Dutch Wikipedia | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Torre_de_Moncorvo.jpg) |
| `region-moselle` | Vignoble | Vignes de Pölich, Moselle | Touriste | Domaine public | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Weinberge_in_P%C3%B6lich.jpg) |
| `region-wachau` | Vignoble | Dürnstein, Wachau | Chris De Wit skyxperience | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:D%C3%BCrnstein,_Austria_(Unsplash).jpg) |

Photos supprimées : `soiree` (table de fête) et `accords` (fromages). Portrait de « Qui suis-je » : à fournir (`src/content/apropos.ts`).
