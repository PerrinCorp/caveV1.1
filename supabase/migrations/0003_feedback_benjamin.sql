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
