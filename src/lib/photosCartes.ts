import type { PhotoKey } from './photos'
import type { CaveLine } from './types'

/**
 * Photos des cartes de vin : une bouteille ou un verre de la bonne couleur, jamais un lieu.
 * Pour en ajouter une : les deux tailles dans public/photos, le crédit dans src/content/photos.ts, la clé à la fin de sa série.
 */
const SERIES = {
  rouge: ['carte-rouge-bouteilles-1', 'carte-rouge-verre-1', 'carte-rouge-bouteilles-2', 'carte-rouge-verre-2', 'carte-rouge-bouteille-3', 'carte-rouge-verre-3', 'carte-rouge-bouteilles-4', 'carte-rouge-verre-4', 'carte-rouge-bouteilles-5', 'carte-rouge-verre-5', 'vin-rouge'],
  blanc: ['carte-blanc-verre-1', 'carte-blanc-bouteille-1', 'carte-blanc-verre-2', 'carte-blanc-bouteille-2', 'carte-blanc-verre-3', 'carte-blanc-verre-4', 'vin-blanc'],
  bulles: ['carte-bulles-bouteille-1', 'carte-bulles-verre-1', 'carte-bulles-verre-2', 'carte-bulles-verre-3'],
  rose: ['carte-rose-verre-1', 'carte-rose-verre-2', 'vin-rose'],
  orange: ['carte-orange-verre-1', 'vin-orange'],
} satisfies Record<string, PhotoKey[]>

type Vin = Pick<CaveLine, 'id' | 'couleur' | 'type' | 'creeLe'>
const serie = (l: Vin): PhotoKey[] => SERIES[l.type === 'effervescent' && l.couleur === 'blanc' ? 'bulles' : l.couleur]

/**
 * Photo de chaque vin d'une cave. Attribuée par ordre d'ajout : deux vins n'ont la même photo que si la série est épuisée,
 * et ajouter un vin ne change pas les photos des autres.
 */
export function photosCartes(lines: Vin[]): Map<string, PhotoKey> {
  const rang = new Map<PhotoKey[], number>()
  const res = new Map<string, PhotoKey>()
  for (const l of [...lines].sort((a, b) => a.creeLe.localeCompare(b.creeLe) || a.id.localeCompare(b.id))) {
    const s = serie(l), n = rang.get(s) ?? 0
    res.set(l.id, s[n % s.length]); rang.set(s, n + 1)
  }
  return res
}
/** Bouteille ou verre, pour le texte alternatif. */
export const altCarte = (k: PhotoKey) => (k.includes('-bouteille') ? 'Bouteilles de vin' : 'Verre de vin')
