-- Abonnement de chaque client : 'digital' ou 'sommelier' (contenu des offres : src/content/abonnements.ts).
-- Vide pour les clients existants : à renseigner par le conseiller sur la fiche client, rien n'est supposé.
-- Le client peut lire cette valeur mais pas la modifier (la règle clients_self_update a été retirée en 0002).
-- Sans risque pour le site en ligne : peut être exécutée avant ou après la mise en ligne, et indépendamment de 0004.
alter table clients add column if not exists abonnement text
  constraint clients_abonnement_valide check (abonnement in ('digital', 'sommelier'));
