-- PROPOSITION, NON EXÉCUTÉE. À valider, puis à déplacer dans supabase/migrations/.

-- 1. Abonnement de chaque client.
--    Vide pour les clients existants : à renseigner un par un par le conseiller, rien n'est supposé.
--    Le client peut lire cette valeur mais pas la modifier (la règle clients_self_update a été retirée en 0002).
alter table clients add column abonnement text check (abonnement in ('digital', 'sommelier'));

-- 2. Facultatif : catégorie de service de chaque vin, pour la régler depuis le dashboard
--    au lieu de la liste écrite dans src/content/service.ts.
-- alter table cave_lines add column categorie_service text check (categorie_service in (
--   'effervescents', 'grandsChampagnes', 'blancsVifs', 'roses', 'moelleux', 'grandsBlancs',
--   'rougesLegers', 'rougesIntermediaires', 'rougesPuissants'));

-- Après validation, il restera à lire ces champs dans src/data/supabase.ts et à ajouter leur saisie dans le dashboard.
