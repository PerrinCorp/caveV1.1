# Ma cave : PWA de gestion de cave à vin

Tranche verticale du lot 1 de la description fonctionnelle v0.1 : site public, espace client "Ma cave", back-office essentiel, socle PWA.

## Démarrer (mode démo, sans serveur)

    npm install
    npm run dev        # http://localhost:5173

En mode démo (variables Supabase vides), les données sont locales à l'appareil. Profils de démo sur /connexion : Claire (cliente) et Benjamin (conseiller). "Réinitialiser la démo" dans le profil client.

## Brancher Supabase

1. Créer un projet Supabase, exécuter `supabase/migrations/0001_init.sql`, `0002_security.sql`, `0003_feedback_benjamin.sql`, `0004_retrait_soirees.sql` puis `0005_abonnement.sql`.
2. Copier `.env.example` vers `.env` et renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Ne jamais y mettre la clé `service_role`. Sans ces deux valeurs, `npm run build` s'arrête, sauf si `VITE_DEMO=true` (version de démo).
3. Déployer les fonctions (secrets : `SITE_URL`, service role) :
   - `supabase/functions/invite-client` : seul moyen de créer un compte client.
   - `supabase/functions/notify-wine-request` : emplacement de la notification e-mail des demandes de vins. Elle n'envoie encore rien ; voir l'en-tête du fichier pour la brancher, puis `VITE_NOTIFY_WINE_REQUESTS=true`.
   - `supabase/functions/send-contact` : seul point d'entrée du formulaire de contact (5 messages par heure et par adresse IP). Facultatif : `TURNSTILE_SECRET` pour un captcha Cloudflare Turnstile (à définir seulement après avoir ajouté le widget Turnstile au formulaire, sinon tous les envois sont refusés), `RATE_SALT` pour l'empreinte des adresses IP.
4. Créer le compte conseiller dans Supabase Auth, puis : `insert into profiles (id, role, prenom, nom, statut) values ('<uuid>', 'admin', 'Benjamin', 'Peterkenne', 'actif');`
5. Dans Auth, régler l'URL de redirection sur `<site>/activer`.
6. Réglages de sécurité dans Supabase Auth (obligatoires) :
   - désactiver « Allow new users to sign up » : les comptes ne se créent que par invitation ;
   - mot de passe de 10 caractères minimum, et activer la protection contre les mots de passe divulgués ;
   - vérifier que le conseiller a la double authentification dès qu'elle est disponible.
7. Hébergement : `public/_headers` fournit les en-têtes de sécurité (CSP, anti-iframe, HSTS) pour Netlify ou Cloudflare Pages. Ailleurs, reprendre les mêmes valeurs, et remplacer `*.supabase.co` par l'adresse du projet.

## Ce qui est fait

- Site public : accueil, qui suis-je, services, articles (filtres, recherche, pagination), contact (anti-spam), pages légales (textes provisoires).
- Espace client : tableau de bord, catalogue (recherche plein texte, filtres combinables, tris, état conservé dans l'URL), fiche vin avec frise de dégustation, « J'ouvre » en un clic avec annulation, note 0,0 à 5,0, commentaires, mouvements, journal, profil, export JSON.
- Back-office : tableau de bord, clients et invitations, fiche 360 (synthèse, cave modifiable, consommation, demandes de vins, notes internes, journal), demandes de vins, messages, services et articles.
- PWA : manifeste, service worker, installation guidée (iPhone inclus), consultation et saisie hors ligne avec file d'attente et synchronisation, bandeau de mise à jour.
- Règles : RG-01 à RG-06, RG-08 (journal d'audit côté base), RG-10, RG-14 (statut "à valider"), RG-17, RG-21. Sécurité par ligne (RLS) : un client ne voit jamais la cave d'un autre.

## Refonte du site et de « Ma cave »

Cette refonte remplace plusieurs points du feedback plus bas : offres, panneau « Bien servir », photos, soirées.

- **À valider avant mise en ligne : `docs/A-VALIDER.md`** (décisions, catégories de service, corrections de texte, photos et licences). Proposition de base de données : `docs/propositions/`.
- Textes et données à modifier dans `src/content/` : `accueil.ts` (haut de page), `offres.ts` (noms, prix, avantages), `abonnements.ts` (ce que chaque offre débloque), `apropos.ts` (présentation et portrait), `service.ts` (températures et conseils), `photos.ts` (crédits et licences).
- L'onglet « Services » du dashboard ne pilote plus le site public.
- Soirées et événements retirés de tout le code. La migration `0004_retrait_soirees.sql` supprime définitivement les tables : à exécuter après la mise en ligne, et après avoir vérifié qu'elles ne contiennent pas de vraies demandes.
- Abonnement de chaque client (`clients.abonnement`, migration 0005) : choisi sur la fiche client du dashboard, affiché dans son espace.
- La fonction `send-contact` a changé (objet « Événement » retiré) : à redéployer.
- Captures avant et après : `docs/captures/refonte/`.
- Mode démo : la clé de stockage passe à `cave-demo-v3`.

## Feedback de Benjamin (décembre 2026)

Un commit par point (`git log`). Décisions confirmées : abonnement récurrent, accès coupé à la date de fin ; le module des soirées accords mets et vins, conservé à l'époque, est depuis retiré ; correspondance des stades de la vue Carré validée.

1. **Deux offres.** « Accès à Ma cave » (abonnement) mise en avant sur l'accueil, la page Services et l'appel final ; « Déplacement et inventaire de cave » en option discrète, bouton « Demander un inventaire sur place ». Les trois anciens services sont retirés (seed et migration 0003). Fin d'abonnement (`clients.fin_acces`) saisie sur la fiche client, visible dans la liste avec un repère à 30 jours ; le client voit un rappel dans les 30 jours ; l'accès est coupé ensuite côté serveur (`my_client_id()`, migration 0002) et en démo.
2. **Vins à boire jeunes.** Potentiel de garde sur la fiche vin (`garde` : `garde` ou `jeune`). « À boire dans les N ans » (1 à 10) depuis le millésime, ou l'année d'achat si non millésimé. Logique dans `src/lib/wine.ts` (`statut`, `validerPeriode`, `periodeJeune`).
3. **Panneau « Bien servir ».** Contenu dans `src/content/service.ts` ; colonne sur ordinateur (1200 px et plus), tiroir ailleurs. Case « Ouvrir ou carafer environ 2 h avant » (`cave_lines.carafer`), reprise dans « Ce soir, ouvrez ».
4. **Demandes d'achat de vin.** Bouton « Demander des vins » (tableau de bord, catalogue), table `wine_requests`, page admin « Demandes de vins », compteur, onglet sur la fiche 360, liste dans le profil. Minimum de commande : paramètre du site (`site_settings`), modifiable sur la page admin.
5. **Photo de la région.** Bandeau sur la fiche vin ; correspondance et repli dans `src/lib/regions.ts` ; l'image par défaut d'un pays est celle d'une de ses régions ; image générale : `vignes`.
6. **Vue « Carré ».** Sélecteur Liste / Carré dans le catalogue (`vue=carre` dans l'adresse), stades par `stade()` dans `src/lib/wine.ts`.

Mode démo : la clé de stockage passe à `cave-demo-v2`, les données de démo sont donc recréées au premier chargement.

Captures à 375 et 1440 px, thèmes clair et sombre : `docs/captures/`.

### Contenus à fournir

- Minimum de commande des demandes de vins (paramètre du site, modifiable sur la page admin « Demandes de vins »).
- Adresse e-mail du conseiller et service d'envoi pour la notification des demandes de vins (`supabase/functions/notify-wine-request`).
- Portrait de Benjamin (`src/content/apropos.ts`), coordonnées, textes juridiques.

### Reste à faire après ce feedback

- Photos de régions manquantes : voir la section Photos.
- Brancher l'e-mail de notification des demandes de vins, puis activer `VITE_NOTIFY_WINE_REQUESTS`.
- Exécuter la migration 0003 sur le projet Supabase, puis valider la contrainte `cave_lines_jeune_periode` une fois les données existantes vérifiées (`alter table cave_lines validate constraint cave_lines_jeune_periode`).

## Reste à faire (lot 1)

Achats (saisie de vente, historique), import Excel ou CSV, e-mails transactionnels, édition des pages (Qui suis-je, légales), référentiel côté back-office, double authentification, textes juridiques validés. Notifications push, onboarding, "Que boire avec ?" et exports relèvent du lot 2.

## Version de démo en ligne (GitHub Pages)

Le workflow `.github/workflows/pages.yml` construit la version de démo (`VITE_DEMO=true`, données locales à chaque appareil, sans Supabase) et la publie sur GitHub Pages à chaque envoi sur `main` : https://perrincorp.github.io/caveV1.1/. Il faut une seule fois choisir « GitHub Actions » comme source dans Settings, Pages. Le sous-chemin est donné par `BASE_PATH` ; sans cette variable, l'app reste servie à la racine.

## Photos

Fichiers WebP en deux tailles dans `public/photos/`. Registre unique (lieu, auteur, licence) : `src/content/photos.ts`, affiché sur `/legal/credits-photos`. Ambiance : Unsplash. Vignobles : Wikimedia Commons.

La photo d'un vin est choisie dans `src/lib/regions.ts` : son cru, sinon sa région, sinon un visuel neutre ; jamais une autre région. Pour ajouter une région, déposer `region-{clé}-800.webp` et `-1600.webp`, ajouter la clé à `PHOTOS_DISPONIBLES` et le crédit au registre. Régions reconnues sans photo : Corse, Sicile, Ribera del Duero, Maipo, Rheingau, Napa, Oregon, Mendoza, Barossa, Marlborough, Stellenbosch.

Voir `docs/DESIGN.md` pour le design contract.
