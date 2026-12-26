-- PROPOSITION, NON EXÉCUTÉE. À valider, puis à déplacer dans supabase/migrations/.
-- Catégorie de service de chaque vin, pour la régler depuis le dashboard au lieu de la liste écrite dans src/content/service.ts.
alter table cave_lines add column categorie_service text check (categorie_service in (
  'effervescents', 'grandsChampagnes', 'blancsVifs', 'roses', 'moelleux', 'grandsBlancs',
  'rougesLegers', 'rougesIntermediaires', 'rougesPuissants'));
-- Après validation, il restera à lire ce champ dans src/data/supabase.ts et à ajouter sa saisie dans le formulaire d'un vin.
