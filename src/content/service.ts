/**
 * Panneau « Bien servir » de l'espace client.
 * Tout le contenu est ici, pour que Benjamin puisse le relire et le compléter.
 *
 * Règle : un contenu pas encore fourni vaut A_FOURNIR (null). Le site affiche alors un emplacement marqué
 * « à fournir », jamais un texte inventé. Pour compléter, remplacez A_FOURNIR par le texte entre apostrophes.
 */
import type { CaveLine } from '../lib/types'

export const A_FOURNIR = null
export type Texte = string | null

/** Conseils de service. */
export const CONSEILS: { titre: string; texte: Texte }[] = [
  { titre: 'Grands vins', texte: 'Ouvrir et/ou carafer environ 2 h avant.' },
]

/** Conseil affiché sur la fiche vin et dans « Ce soir, ouvrez » quand la case est cochée. */
export const CONSEIL_CARAFE = 'Ouvrir ou carafer environ 2 h avant.'
export const CASE_CARAFE = 'Ouvrir ou carafer environ 2 h avant'

/** Températures de service, valeurs de Benjamin reprises telles quelles. */
export const TEMPERATURES = {
  rougesPuissants: { label: 'Rouges puissants', valeur: '16 à 18 °C' as Texte },
  rougesLegers: { label: 'Rouges moins puissants', valeur: 'Un peu plus frais' as Texte },
  blancs: { label: 'Blancs', valeur: '8 à 10 °C' as Texte },
  liquoreux: { label: 'Blancs liquoreux', valeur: 'Jusqu\'à 6 °C' as Texte },
  petillants: { label: 'Pétillants', valeur: '8 à 10 °C' as Texte },
  roses: { label: 'Rosés', valeur: A_FOURNIR as Texte },
  orange: { label: 'Vins orange', valeur: A_FOURNIR as Texte },
  mutes: { label: 'Vins mutés', valeur: A_FOURNIR as Texte },
}
export type CleTemperature = keyof typeof TEMPERATURES

/** Ordre d'affichage dans le panneau. Les vins mutés ne s'affichent que sur leur fiche. */
export const ORDRE_TEMPERATURES: CleTemperature[] = ['rougesPuissants', 'rougesLegers', 'blancs', 'liquoreux', 'petillants', 'roses', 'orange']

/** Ligne(s) de température d'un vin, selon sa couleur et son type. Un rouge montre les deux cas. */
export function temperaturesPour(l: Pick<CaveLine, 'couleur' | 'type'>): CleTemperature[] {
  if (l.type === 'effervescent') return ['petillants']
  if (l.type === 'mute') return ['mutes']
  if (l.type === 'moelleux' && l.couleur === 'blanc') return ['liquoreux']
  switch (l.couleur) {
    case 'rouge': return ['rougesPuissants', 'rougesLegers']
    case 'blanc': return ['blancs']
    case 'rose': return ['roses']
    case 'orange': return ['orange']
  }
}

/** Verres à utiliser : petit résumé par type de vin. */
export const VERRES: Texte = A_FOURNIR

/** Vin bouchonné ou vin passé : les reconnaître. */
export const DEFAUTS: Texte = A_FOURNIR
