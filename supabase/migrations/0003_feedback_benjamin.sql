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

-- ───────── 4. Demandes d'achat de vin ─────────
create table wine_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  budget text not null check (char_length(budget) between 1 and 200),
  recherche text not null check (char_length(recherche) between 1 and 5000),
  commune text not null check (char_length(commune) between 1 and 200),
  delai text check (delai is null or char_length(delai) <= 200),
  statut text not null default 'nouvelle' check (statut in ('nouvelle','en_cours','proposee','livree','annulee')),
  created_at timestamptz not null default now()
);
create index on wine_requests (client_id, created_at desc);
alter table wine_requests enable row level security;

-- L'abonné (accès en cours) crée et lit les siennes ; le conseiller lit et modifie tout.
create policy wine_requests_client_read on wine_requests for select using (client_id = my_client_id() or is_admin());
create policy wine_requests_client_insert on wine_requests for insert with check (
  client_id = my_client_id() and statut = 'nouvelle'
);
create policy wine_requests_admin on wine_requests for all using (is_admin()) with check (is_admin());

-- Date et statut fixés par le serveur à la création
create or replace function wine_requests_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() then
    new.statut := 'nouvelle';
    new.created_at := now();
  end if;
  return new;
end $$;
create trigger wine_requests_guard before insert on wine_requests for each row execute function wine_requests_guard();
create trigger audit_wine_requests after insert or update or delete on wine_requests for each row execute function audit_trigger();

-- Paramètres du site (minimum de commande, etc.) : lus par tous, modifiés par le conseiller.
create table site_settings (
  cle text primary key,
  valeur text check (valeur is null or char_length(valeur) <= 500)
);
alter table site_settings enable row level security;
create policy settings_read on site_settings for select using (true);
create policy settings_admin on site_settings for all using (is_admin()) with check (is_admin());
-- Minimum de commande : à fournir (null = emplacement marqué dans le formulaire)
insert into site_settings (cle, valeur) values ('minimum_commande', null) on conflict do nothing;
