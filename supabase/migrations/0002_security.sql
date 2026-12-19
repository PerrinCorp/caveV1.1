-- Ma cave : durcissement de la sécurité (revue du 30/11/2026)
-- À exécuter après 0001_init.sql. Chaque bloc renvoie au constat de la revue.

-- ───────── 1. Un client désactivé ou hors période d'accès perd l'accès côté serveur ─────────
create or replace function my_client_id() returns uuid
language sql stable security definer set search_path = public as $$
  select c.id
  from clients c
  join profiles p on p.id = c.user_id
  where c.user_id = auth.uid()
    and p.statut <> 'desactive'
    and (c.fin_acces is null or c.fin_acces >= current_date);
$$;

drop policy if exists clients_read on clients;
create policy clients_read on clients for select using (id = my_client_id() or is_admin());

-- ───────── 2. Les vues respectent la sécurité par ligne de l'appelant ─────────
alter view line_quantities set (security_invoker = true);
alter view lines_to_check set (security_invoker = true);
revoke all on line_quantities, lines_to_check from anon;

-- ───────── 3. Le client ne modifie plus sa fiche directement ─────────
-- (fin_acces, e-mail, étiquettes du conseiller restaient modifiables)
drop policy if exists clients_self_update on clients;

-- Activation du compte : consentements + statut actif, et rien d'autre.
create or replace function activate_account(p_cgu_version text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Non authentifié'; end if;
  update clients
     set cgu_version = left(p_cgu_version, 20), cgu_accepte_le = now(),
         partage_cave_accepte_le = now(), age_legal_confirme_le = now()
   where user_id = auth.uid();
  -- un compte désactivé ne se réactive pas lui-même
  update profiles set statut = 'actif' where id = auth.uid() and statut = 'invite';
end $$;

-- Dernière connexion, seul champ que l'utilisateur écrit sur son profil.
create or replace function touch_login() returns void
language sql security definer set search_path = public as $$
  update profiles set derniere_connexion = now() where id = auth.uid();
$$;

revoke execute on function activate_account(text), touch_login() from public, anon;
grant execute on function activate_account(text), touch_login() to authenticated;

-- ───────── 4. Référentiel : réservé aux clients actifs et au conseiller ─────────
-- (complète la désactivation des inscriptions publiques dans Supabase Auth, voir README)
drop policy if exists refs_insert on wine_refs;
create policy refs_insert on wine_refs for insert with check (
  is_admin() or (my_client_id() is not null and statut = 'a_valider' and cree_par = auth.uid())
);

-- ───────── 5. Mouvements, dégustations et commentaires liés à la cave du même client ─────────
alter table cave_lines add constraint cave_lines_id_client_key unique (id, client_id);
alter table movements add constraint movements_id_client_key unique (id, client_id);

alter table movements add constraint movements_line_same_client
  foreign key (line_id, client_id) references cave_lines (id, client_id) on delete cascade;
alter table tastings add constraint tastings_line_same_client
  foreign key (line_id, client_id) references cave_lines (id, client_id) on delete cascade;
alter table tastings add constraint tastings_movement_same_client
  foreign key (movement_id, client_id) references movements (id, client_id) on delete cascade;
alter table comments add constraint comments_line_same_client
  foreign key (line_id, client_id) references cave_lines (id, client_id) on delete cascade;

-- ───────── 6. Auteur et rôle fixés par le serveur, jamais par l'appareil ─────────
create or replace function current_app_role() returns app_role
language sql stable security definer set search_path = public as $$
  select coalesce((select role from profiles where id = auth.uid()), 'client'::app_role);
$$;

create or replace function enforce_line_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if; -- clé de service, éditeur SQL
  if tg_op = 'INSERT' then
    new.cree_par := auth.uid();
    new.origine := case when current_app_role() = 'admin' then 'conseiller' else 'client' end;
  else
    new.cree_par := old.cree_par;
    new.origine := old.origine;
    new.created_at := old.created_at;
  end if;
  new.modifie_par := auth.uid();
  return new;
end $$;

create or replace function enforce_movement_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    new.auteur := auth.uid();
    new.auteur_role := current_app_role();
  else
    new.auteur := old.auteur;
    new.auteur_role := old.auteur_role;
    new.created_at := old.created_at;
  end if;
  return new;
end $$;

create or replace function enforce_tasting_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    new.auteur := auth.uid();
  else
    new.auteur := old.auteur;
  end if;
  return new;
end $$;

create or replace function enforce_comment_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    new.auteur := auth.uid();
    new.role := current_app_role();
  else
    new.auteur := old.auteur;
    new.role := old.role;
    new.created_at := old.created_at;
  end if;
  return new;
end $$;

create trigger cave_lines_author before insert or update on cave_lines for each row execute function enforce_line_author();
create trigger movements_author before insert or update on movements for each row execute function enforce_movement_author();
create trigger tastings_author before insert or update on tastings for each row execute function enforce_tasting_author();
create trigger comments_author before insert or update on comments for each row execute function enforce_comment_author();

-- ───────── 7. Soirées : notes internes séparées, statut imposé à la création ─────────
create table soiree_internal_notes (
  soiree_id uuid primary key references soiree_requests (id) on delete cascade,
  notes text check (notes is null or char_length(notes) <= 5000),
  updated_at timestamptz not null default now()
);
alter table soiree_internal_notes enable row level security;
create policy soiree_notes_admin on soiree_internal_notes for all using (is_admin()) with check (is_admin());

insert into soiree_internal_notes (soiree_id, notes)
select id, notes_internes from soiree_requests where notes_internes is not null;
alter table soiree_requests drop column notes_internes;

drop policy if exists soiree_client_insert on soiree_requests;
create policy soiree_client_insert on soiree_requests for insert with check (
  client_id = my_client_id() and statut = 'nouvelle' and reference_devis is null
);
-- l'annulation ne touche que le statut
create or replace function soiree_client_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin() then
    if new.client_id <> old.client_id or new.reference_devis is distinct from old.reference_devis
       or new.date_souhaitee is distinct from old.date_souhaitee or new.invites is distinct from old.invites
       or new.type_soiree is distinct from old.type_soiree or new.menu is distinct from old.menu
       or new.budget_vins is distinct from old.budget_vins or new.utiliser_cave <> old.utiliser_cave
       or new.remarques is distinct from old.remarques then
      raise exception 'Seule l''annulation est permise';
    end if;
  end if;
  return new;
end $$;
create trigger soiree_client_guard before update on soiree_requests for each row execute function soiree_client_guard();

-- ───────── 8. Contact : plus d'écriture directe, passage par la fonction send-contact ─────────
drop policy if exists contact_insert on contact_requests;
revoke insert on contact_requests from anon, authenticated;

-- Limitation de débit utilisée par la fonction send-contact (empreinte d'IP, jamais l'IP en clair).
create table contact_rate (
  id bigserial primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index on contact_rate (ip_hash, created_at);
alter table contact_rate enable row level security; -- aucune politique : clé de service uniquement

-- ───────── 9. Pas de suppression définitive par le client ; suppressions journalisées ─────────
drop policy if exists lines_client on cave_lines;
drop policy if exists movements_client on movements;
drop policy if exists tastings_client on tastings;
drop policy if exists comments_client on comments;

create policy lines_select on cave_lines for select using (client_id = my_client_id() or is_admin());
create policy lines_insert on cave_lines for insert with check (client_id = my_client_id() or is_admin());
create policy lines_update on cave_lines for update using (client_id = my_client_id() or is_admin()) with check (client_id = my_client_id() or is_admin());
create policy lines_delete on cave_lines for delete using (is_admin());

create policy movements_select on movements for select using (client_id = my_client_id() or is_admin());
create policy movements_insert on movements for insert with check (client_id = my_client_id() or is_admin());
create policy movements_update on movements for update using (client_id = my_client_id() or is_admin()) with check (client_id = my_client_id() or is_admin());
create policy movements_delete on movements for delete using (is_admin());

create policy tastings_select on tastings for select using (client_id = my_client_id() or is_admin());
create policy tastings_insert on tastings for insert with check (client_id = my_client_id() or is_admin());
create policy tastings_update on tastings for update
  using (is_admin() or (client_id = my_client_id() and auteur = auth.uid()))
  with check (is_admin() or (client_id = my_client_id() and auteur = auth.uid()));
create policy tastings_delete on tastings for delete using (is_admin());

create policy comments_select on comments for select using (client_id = my_client_id() or is_admin());
create policy comments_insert on comments for insert with check (client_id = my_client_id() or is_admin());
create policy comments_update on comments for update
  using (is_admin() or (client_id = my_client_id() and auteur = auth.uid()))
  with check (is_admin() or (client_id = my_client_id() and auteur = auth.uid()));
create policy comments_delete on comments for delete using (is_admin() or (client_id = my_client_id() and auteur = auth.uid()));

drop trigger if exists audit_tastings on tastings;
create trigger audit_tastings after insert or update or delete on tastings for each row execute function audit_trigger();
create trigger audit_comments after insert or update or delete on comments for each row execute function audit_trigger();

-- ───────── 10. Limites de taille (stockage et texte libre) ─────────
update storage.buckets
   set file_size_limit = 2 * 1024 * 1024, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'etiquettes';

alter table cave_lines add constraint cave_lines_text_len check (
  char_length(domaine) <= 200 and char_length(cuvee) <= 200 and coalesce(char_length(accords_libre), 0) <= 2000
  and coalesce(char_length(emplacement), 0) <= 200 and coalesce(char_length(appellation), 0) <= 200
) not valid;
alter table movements add constraint movements_text_len check (coalesce(char_length(motif), 0) <= 500) not valid;
alter table tastings add constraint tastings_text_len check (
  coalesce(char_length(commentaire), 0) <= 5000 and coalesce(char_length(plat), 0) <= 300
) not valid;
alter table comments add constraint comments_text_len check (char_length(texte) <= 5000) not valid;
alter table soiree_requests add constraint soiree_text_len check (
  coalesce(char_length(menu), 0) <= 5000 and coalesce(char_length(remarques), 0) <= 5000
  and coalesce(char_length(type_soiree), 0) <= 200 and coalesce(char_length(budget_vins), 0) <= 200
) not valid;
alter table contact_requests add constraint contact_text_len check (
  char_length(nom) <= 200 and char_length(email) <= 320 and coalesce(char_length(telephone), 0) <= 40
  and char_length(objet) <= 100 and char_length(message) <= 5000
) not valid;
