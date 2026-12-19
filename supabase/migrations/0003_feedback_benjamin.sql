-- Ma cave : modifications demandées par Benjamin (décembre 2026)
-- À exécuter après 0001_init.sql et 0002_security.sql.
-- (Le document de demande citait « 0002_feedback_benjamin.sql » ; 0002 était déjà pris par la revue de sécurité.)

-- ───────── 1. Deux offres seulement ─────────
-- Offre 1 : « Accès à Ma cave », par abonnement (prix et durée à fournir : tarif vide = emplacement marqué sur le site).
-- Offre 2 : « Déplacement et inventaire de cave », option sur demande.
-- La fin d'abonnement est la colonne existante clients.fin_acces : my_client_id() (migration 0002) coupe l'accès après cette date.
delete from services where slug in ('gestion-de-cave', 'conseil-d-achat', 'constitution-de-cave');

insert into services (slug, titre, resume, description, tarif, ordre, mis_en_avant, visible) values
  ('acces-ma-cave', 'Accès à Ma cave',
   'Votre cave dans votre poche, tenue à jour avec moi, et chaque vin bu au bon moment.',
   E'Par abonnement, vous accédez à l''espace Ma cave : vos bouteilles, la période idéale de chaque vin, ce qu''il faut ouvrir ce soir, vos notes de dégustation. Je vois votre cave, je corrige et je complète à distance, et je vous conseille.\n\nVous pouvez aussi me demander de vous trouver des vins depuis votre espace.\n\nLe règlement se fait directement auprès de moi, hors site. Aucun paiement en ligne.',
   '', 1, true, true),
  ('inventaire-de-cave', 'Déplacement et inventaire de cave',
   'Sur demande, je me déplace et je fais l''inventaire de votre cave sur place.',
   E'Vous avez déjà des vins et pas le temps de les saisir ? Sur demande particulière, je viens chez vous, je recense vos bouteilles et je les range dans votre espace Ma cave.\n\nCette option complète l''abonnement. Le règlement se fait hors site, sur devis.',
   'Sur devis', 2, false, true)
on conflict (slug) do update set
  titre = excluded.titre, resume = excluded.resume, description = excluded.description,
  tarif = excluded.tarif, ordre = excluded.ordre, mis_en_avant = excluded.mis_en_avant, visible = excluded.visible;

-- ───────── 2. Vins à boire jeunes ─────────
-- 'jeune' : « à boire dans les N ans » ; debut = millésime (ou année d'achat), fin = debut + N, pas d'apogée.
-- Le calcul et les statuts sont faits par l'application (src/lib/wine.ts) ; la base garde la cohérence.
alter table cave_lines add column garde text not null default 'garde' check (garde in ('garde','jeune'));
alter table wine_refs add column garde text not null default 'garde' check (garde in ('garde','jeune'));

alter table cave_lines add constraint cave_lines_jeune_periode check (
  garde = 'garde'
  or (apogee_debut is null and apogee_fin is null
      and (debut is null or (fin is not null and fin - debut between 1 and 10)))
) not valid;

-- ───────── 3. Bien servir ─────────
-- Case « Ouvrir ou carafer environ 2 h avant », modifiable par le client et le conseiller (politiques lines_update existantes).
alter table cave_lines add column carafer boolean not null default false;
