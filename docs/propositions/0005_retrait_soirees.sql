-- PROPOSITION, NON EXÉCUTÉE. À valider, puis à déplacer dans supabase/migrations/.
-- Supprime DÉFINITIVEMENT les demandes de soirée et leurs notes internes.
-- Avant d'exécuter : vérifier s'il existe de vraies demandes, et les exporter si besoin.
--   select count(*) from soiree_requests;

begin;
drop table soiree_internal_notes;
drop table soiree_requests;            -- emporte ses règles d'accès et son déclencheur
drop function soiree_client_guard();
commit;

-- Variante sans perte de données : garder les tables et empêcher seulement les nouvelles demandes des clients.
-- drop policy soiree_client_insert on soiree_requests;
