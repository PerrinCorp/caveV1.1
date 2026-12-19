-- Ma cave : schéma initial (tranche verticale du lot 1)
-- Règles clés : RG-01 quantité = somme des mouvements, RG-08 traçabilité,
-- confidentialité côté serveur (RLS) : un client ne voit que sa cave.

create extension if not exists "pgcrypto";

-- ───────── Profils et clients ─────────
create type app_role as enum ('client', 'admin');
create type account_status as enum ('invite', 'actif', 'desactive');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null default 'client',
  prenom text not null default '',
  nom text not null default '',
  telephone text,
  statut account_status not null default 'invite',
  derniere_connexion timestamptz,
  created_at timestamptz not null default now()
);

create table clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  email text not null unique,
  prenom text not null,
  nom text not null,
  telephone text,
  etiquettes text[] not null default '{}',
  preferences jsonb not null default '{}',
  fin_acces date,
  cgu_version text,
  cgu_accepte_le timestamptz,
  partage_cave_accepte_le timestamptz,
  age_legal_confirme_le timestamptz,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and statut <> 'desactive');
$$;

create or replace function my_client_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from clients where user_id = auth.uid();
$$;

-- ───────── Référentiel et cave ─────────
create table wine_refs (
  id uuid primary key default gen_random_uuid(),
  domaine text not null,
  cuvee text not null,
  appellation text,
  pays text,
  region text,
  couleur text not null check (couleur in ('rouge','blanc','rose','orange')),
  type text not null default 'tranquille',
  cepages text[] not null default '{}',
  degre numeric(3,1),
  debut int, apogee_debut int, apogee_fin int, fin int,
  accords text[] not null default '{}',
  statut text not null default 'a_valider' check (statut in ('validee','a_valider')),
  cree_par uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table cave_lines (
  id uuid primary key,
  client_id uuid not null references clients(id) on delete cascade,
  ref_id uuid references wine_refs(id),
  domaine text not null,
  cuvee text not null,
  millesime int check (millesime is null or millesime between 1900 and 2100),
  couleur text not null check (couleur in ('rouge','blanc','rose','orange')),
  type text not null default 'tranquille',
  appellation text, pays text, region text,
  cepages text[] not null default '{}',
  degre numeric(3,1),
  format_cl int not null default 75,
  debut int, apogee_debut int, apogee_fin int, fin int,
  accords text[] not null default '{}',
  accords_libre text,
  prix_unitaire numeric(10,2),
  emplacement text,
  photo_path text,
  favori boolean not null default false,
  origine text not null default 'client' check (origine in ('client','conseiller')),
  cree_par uuid references auth.users(id),
  modifie_par uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  -- RG-03 : une ligne par référence + format
  unique (client_id, domaine, cuvee, millesime, format_cl)
);
create index on cave_lines (client_id) where deleted_at is null;

create table movements (
  id uuid primary key,
  line_id uuid not null references cave_lines(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  sens text not null check (sens in ('entree','sortie','correction')),
  type text not null,
  qty int not null check (qty <> 0), -- signé : + entrée, - sortie
  date date not null default current_date,
  motif text,
  auteur uuid references auth.users(id),
  auteur_role app_role not null default 'client',
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  check ((sens = 'entree' and qty > 0) or (sens = 'sortie' and qty < 0) or sens = 'correction')
);
create index on movements (line_id);

create table tastings (
  id uuid primary key,
  movement_id uuid not null references movements(id) on delete cascade,
  line_id uuid not null references cave_lines(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  note numeric(2,1) check (note is null or (note >= 0 and note <= 5)),
  commentaire text,
  plat text,
  occasion text check (occasion is null or occasion in ('quotidien','amis','fete','autre')),
  ressenti text check (ressenti is null or ressenti in ('trop_tot','parfait','trop_tard')),
  auteur uuid references auth.users(id),
  note_le timestamptz not null default now()
);

create table comments (
  id uuid primary key,
  line_id uuid not null references cave_lines(id) on delete cascade,
  client_id uuid not null references clients(id) on delete cascade,
  auteur uuid references auth.users(id),
  role app_role not null,
  texte text not null,
  created_at timestamptz not null default now()
);

-- RG-01 : quantité calculée
create or replace view line_quantities as
select l.id as line_id, coalesce(sum(m.qty) filter (where m.deleted_at is null), 0)::int as quantite
from cave_lines l left join movements m on m.line_id = l.id
group by l.id;

-- RG-01 : refuser une quantité négative côté serveur (sauf signalement hors-ligne géré par l'application)
-- Note : RG-10 accepte une sortie hors-ligne qui rend le stock négatif, signalée "à vérifier".
-- La contrainte est donc volontairement une alerte (vue) et non un blocage.
create or replace view lines_to_check as
select line_id from line_quantities where quantite < 0;

-- ───────── Notes internes, soirées, contact ─────────
create table internal_notes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  auteur uuid references auth.users(id),
  texte text not null,
  relance date,
  created_at timestamptz not null default now()
);

create table soiree_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  date_souhaitee date,
  invites int,
  type_soiree text,
  menu text,
  budget_vins text,
  utiliser_cave boolean not null default false,
  remarques text,
  statut text not null default 'nouvelle' check (statut in ('nouvelle','devis_envoye','confirmee','realisee','annulee')),
  reference_devis text,
  notes_internes text,
  created_at timestamptz not null default now()
);

create table contact_requests (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  email text not null,
  telephone text,
  objet text not null,
  message text not null,
  consentement boolean not null check (consentement),
  statut text not null default 'nouveau' check (statut in ('nouveau','en_cours','traite')),
  client_id uuid references clients(id),
  created_at timestamptz not null default now()
);

-- ───────── Contenu du site ─────────
create table services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  titre text not null,
  resume text not null,
  description text not null default '',
  tarif text not null default 'Sur devis',
  ordre int not null default 0,
  mis_en_avant boolean not null default false,
  visible boolean not null default true
);

create table articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  titre text not null,
  extrait text not null default '',
  contenu text not null default '',
  categorie text not null,
  statut text not null default 'brouillon' check (statut in ('brouillon','programme','publie','archive')),
  publie_le timestamptz,
  seo_titre text, seo_description text
);

create table site_pages (
  slug text primary key,
  titre text not null,
  contenu text not null default ''
);

-- ───────── Journal d'audit (RG-08) ─────────
create table audit_log (
  id bigserial primary key,
  entite text not null,
  entite_id uuid not null,
  client_id uuid,
  action text not null,
  avant jsonb,
  apres jsonb,
  auteur uuid,
  auteur_role app_role,
  created_at timestamptz not null default now()
);

create or replace function audit_trigger() returns trigger
language plpgsql security definer set search_path = public as $$
declare r app_role;
begin
  select role into r from profiles where id = auth.uid();
  insert into audit_log (entite, entite_id, client_id, action, avant, apres, auteur, auteur_role)
  values (
    tg_table_name,
    coalesce((to_jsonb(new)->>'id')::uuid, (to_jsonb(old)->>'id')::uuid),
    coalesce((to_jsonb(new)->>'client_id')::uuid, (to_jsonb(old)->>'client_id')::uuid),
    tg_op,
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end,
    auth.uid(), r
  );
  return coalesce(new, old);
end $$;

create trigger audit_cave_lines after insert or update or delete on cave_lines for each row execute function audit_trigger();
create trigger audit_movements after insert or update or delete on movements for each row execute function audit_trigger();
create trigger audit_tastings after insert or update on tastings for each row execute function audit_trigger();

-- ───────── Sécurité par ligne (RLS) ─────────
alter table profiles enable row level security;
alter table clients enable row level security;
alter table wine_refs enable row level security;
alter table cave_lines enable row level security;
alter table movements enable row level security;
alter table tastings enable row level security;
alter table comments enable row level security;
alter table internal_notes enable row level security;
alter table soiree_requests enable row level security;
alter table contact_requests enable row level security;
alter table services enable row level security;
alter table articles enable row level security;
alter table site_pages enable row level security;
alter table audit_log enable row level security;

create policy profiles_self on profiles for select using (id = auth.uid() or is_admin());
create policy profiles_admin on profiles for all using (is_admin()) with check (is_admin());

create policy clients_read on clients for select using (user_id = auth.uid() or is_admin());
create policy clients_admin on clients for all using (is_admin()) with check (is_admin());
-- le client met à jour son propre profil et ses consentements
create policy clients_self_update on clients for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy refs_read on wine_refs for select using (statut = 'validee' or cree_par = auth.uid() or is_admin());
create policy refs_insert on wine_refs for insert with check (auth.uid() is not null and (statut = 'a_valider' or is_admin()));
create policy refs_admin on wine_refs for update using (is_admin()) with check (is_admin());

create policy lines_client on cave_lines for all
  using (client_id = my_client_id() or is_admin())
  with check (client_id = my_client_id() or is_admin());
create policy movements_client on movements for all
  using (client_id = my_client_id() or is_admin())
  with check (client_id = my_client_id() or is_admin());
create policy tastings_client on tastings for all
  using (client_id = my_client_id() or is_admin())
  with check (client_id = my_client_id() or is_admin());
create policy comments_client on comments for all
  using (client_id = my_client_id() or is_admin())
  with check (client_id = my_client_id() or is_admin());

create policy notes_admin on internal_notes for all using (is_admin()) with check (is_admin());

create policy soiree_client_read on soiree_requests for select using (client_id = my_client_id() or is_admin());
create policy soiree_client_insert on soiree_requests for insert with check (client_id = my_client_id() or is_admin());
-- RG-17 : le client annule tant que la demande n'est pas confirmée
create policy soiree_client_cancel on soiree_requests for update
  using (client_id = my_client_id() and statut in ('nouvelle','devis_envoye'))
  with check (client_id = my_client_id() and statut = 'annulee');
create policy soiree_admin on soiree_requests for all using (is_admin()) with check (is_admin());

-- formulaire de contact ouvert à tous, lecture réservée au conseiller
create policy contact_insert on contact_requests for insert with check (true);
create policy contact_admin on contact_requests for all using (is_admin()) with check (is_admin());

create policy services_public on services for select using (visible or is_admin());
create policy services_admin on services for all using (is_admin()) with check (is_admin());
create policy articles_public on articles for select using (statut = 'publie' or is_admin());
create policy articles_admin on articles for all using (is_admin()) with check (is_admin());
create policy pages_public on site_pages for select using (true);
create policy pages_admin on site_pages for all using (is_admin()) with check (is_admin());

create policy audit_admin on audit_log for select using (is_admin());
create policy audit_client on audit_log for select using (client_id = my_client_id());

-- ───────── Stockage des photos d'étiquette ─────────
insert into storage.buckets (id, name, public) values ('etiquettes', 'etiquettes', false) on conflict do nothing;
create policy etiquettes_rw on storage.objects for all
  using (bucket_id = 'etiquettes' and (is_admin() or (storage.foldername(name))[1] = my_client_id()::text))
  with check (bucket_id = 'etiquettes' and (is_admin() or (storage.foldername(name))[1] = my_client_id()::text));
