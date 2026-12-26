/**
 * Ce que chaque abonnement débloque : source unique, à lire ici plutôt que de tester « digital » ou « sommelier » dans une page.
 */
export type Abonnement = 'digital' | 'sommelier'
export type Fonctionnalite = 'espace' | 'inventaire' | 'accords' | 'catalogue' | 'intervention'
/** « sur-demande » : possible, sans être automatique (conditions à préciser par le conseiller). */
export type Acces = 'oui' | 'non' | 'sur-demande'

export const FONCTIONNALITES: { cle: Fonctionnalite; label: string; acces: Record<Abonnement, Acces> }[] = [
  { cle: 'espace', label: 'Espace « Ma cave »', acces: { digital: 'oui', sommelier: 'oui' } },
  { cle: 'inventaire', label: 'Gestion et inventaire de la cave', acces: { digital: 'oui', sommelier: 'oui' } },
  { cle: 'accords', label: 'Accords mets et vins personnalisés', acces: { digital: 'non', sommelier: 'oui' } },
  { cle: 'catalogue', label: 'Catalogue de 3 000 références', acces: { digital: 'non', sommelier: 'oui' } },
  { cle: 'intervention', label: 'Intervention sur place pour l\'inventaire', acces: { digital: 'non', sommelier: 'sur-demande' } },
]
export const ACCES_LABEL: Record<Acces, string> = { oui: 'Oui', non: 'Non', 'sur-demande': 'Possible' }
