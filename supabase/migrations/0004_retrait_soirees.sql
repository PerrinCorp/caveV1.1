-- Retrait des soirées : supprime DÉFINITIVEMENT les demandes de soirée et leurs notes internes.
-- Avant d'exécuter : vérifier s'il existe de vraies demandes, et les exporter si besoin.
--   select count(*) from soiree_requests;
-- À exécuter après la mise en ligne de la version du site sans soirées : l'ancienne version lit encore ces tables.

begin;
drop table if exists soiree_internal_notes;
drop table if exists soiree_requests;            -- emporte ses règles d'accès et son déclencheur
drop function if exists soiree_client_guard();
commit;
