/**
 * Ce que chaque abonnement débloque : source unique, à lire ici plutôt que de tester « digital » ou « sommelier » dans une page.
 */
export type Abonnement = 'digital' | 'sommelier'
export type Fonctionnalite = 'espace' | 'inventaire' | 'accords' | 'catalogue' | 'intervention'
/** « sur-demande » : possible, sans être automatique. */
export type Acces = 'oui' | 'non' | 'sur-demande'

/** Conditions de l'intervention sur place : zone et prix. Affichées partout où elle est citée. */
export const CONDITIONS_INTERVENTION = 'Dans un rayon de 25 km autour de Liège, sur devis.'

/** `niveau` remplace « Oui » dans le comparatif quand les deux offres ont la fonctionnalité, mais pas au même degré. */
export const FONCTIONNALITES: { cle: Fonctionnalite; label: string; detail?: string; acces: Record<Abonnement, Acces>; niveau?: Record<Abonnement, string> }[] = [
  { cle: 'espace', label: 'Espace « Ma cave »', acces: { digital: 'oui', sommelier: 'oui' } },
  { cle: 'inventaire', label: 'Gestion et inventaire de la cave', acces: { digital: 'oui', sommelier: 'oui' } },
  { cle: 'accords', label: 'Accords mets et vins', acces: { digital: 'oui', sommelier: 'oui' }, niveau: { digital: 'Classiques', sommelier: 'Personnalisés' } },
  { cle: 'catalogue', label: 'Catalogue de 3 000 références', acces: { digital: 'non', sommelier: 'oui' } },
  { cle: 'intervention', label: 'Intervention sur place pour l\'inventaire', detail: CONDITIONS_INTERVENTION, acces: { digital: 'non', sommelier: 'sur-demande' } },
]
export const ACCES_LABEL: Record<Acces, string> = { oui: 'Oui', non: 'Non', 'sur-demande': 'Possible' }
