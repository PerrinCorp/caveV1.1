# Ma cave : PWA de gestion de cave à vin

Tranche verticale du lot 1 de la description fonctionnelle v0.1 : site public, espace client "Ma cave", back-office essentiel, socle PWA.

## Démarrer (mode démo, sans serveur)

    npm install
    npm run dev        # http://localhost:5173

En mode démo (variables Supabase vides), les données sont locales à l'appareil. Profils de démo sur /connexion : Claire (cliente) et Benjamin (conseiller). "Réinitialiser la démo" dans le profil client.

## Brancher Supabase

1. Créer un projet Supabase, exécuter `supabase/migrations/0001_init.sql` puis `0002_security.sql`.
2. Copier `.env.example` vers `.env` et renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Ne jamais y mettre la clé `service_role`. Sans ces deux valeurs, `npm run build` s'arrête, sauf si `VITE_DEMO=true` (version de démo).
3. Déployer les fonctions (secrets : `SITE_URL`, service role) :
   - `supabase/functions/invite-client` : seul moyen de créer un compte client.
   - `supabase/functions/send-contact` : seul point d'entrée du formulaire de contact (5 messages par heure et par adresse IP). Facultatif : `TURNSTILE_SECRET` pour un captcha Cloudflare Turnstile (à définir seulement après avoir ajouté le widget Turnstile au formulaire, sinon tous les envois sont refusés), `RATE_SALT` pour l'empreinte des adresses IP.
4. Créer le compte conseiller dans Supabase Auth, puis : `insert into profiles (id, role, prenom, nom, statut) values ('<uuid>', 'admin', 'Benjamin', 'Peterkenne', 'actif');`
5. Dans Auth, régler l'URL de redirection sur `<site>/activer`.
6. Réglages de sécurité dans Supabase Auth (obligatoires) :
   - désactiver « Allow new users to sign up » : les comptes ne se créent que par invitation ;
   - mot de passe de 10 caractères minimum, et activer la protection contre les mots de passe divulgués ;
   - vérifier que le conseiller a la double authentification dès qu'elle est disponible.
7. Hébergement : `public/_headers` fournit les en-têtes de sécurité (CSP, anti-iframe, HSTS) pour Netlify ou Cloudflare Pages. Ailleurs, reprendre les mêmes valeurs, et remplacer `*.supabase.co` par l'adresse du projet.

## Ce qui est fait

- Site public : accueil, qui suis-je, services, articles (filtres, recherche, pagination), événements, contact (anti-spam), pages légales (textes provisoires).
- Espace client : tableau de bord, catalogue (recherche plein texte, filtres combinables, tris, état conservé dans l'URL), fiche vin avec frise de dégustation, "J'ouvre une bouteille" avec annulation, note 0,0 à 5,0, commentaires, mouvements, journal, demandes de soirée, profil, export JSON.
- Back-office : tableau de bord, clients et invitations, fiche 360 (synthèse, cave modifiable, consommation, soirées, notes internes, journal), demandes de soirée, messages, services et articles.
- PWA : manifeste, service worker, installation guidée (iPhone inclus), consultation et saisie hors-ligne avec file d'attente et synchronisation, bandeau de mise à jour.
- Règles : RG-01 à RG-06, RG-08 (journal d'audit côté base), RG-10, RG-14 (statut "à valider"), RG-17, RG-21. Sécurité par ligne (RLS) : un client ne voit jamais la cave d'un autre.

## Reste à faire (lot 1)

Achats (saisie de vente, historique), import Excel ou CSV, e-mails transactionnels, édition des pages (Qui suis-je, légales), référentiel côté back-office, double authentification, textes juridiques validés. Notifications push, onboarding, "Que boire avec ?" et exports relèvent du lot 2.

## Photos

Photos Unsplash (licence Unsplash, usage commercial gratuit), optimisées en WebP dans `public/photos/`. Crédits : `public/photos/CREDITS.md` et page `/legal/credits-photos`. Pour remplacer une photo, déposez un fichier du même nom. Le portrait de Benjamin et les photos de ses soirées sont à fournir (emplacements marqués sur « Qui suis-je » et « Événements »).

Voir `docs/DESIGN.md` pour le design contract.
