import type { CaveLine, Couleur, Garde, TypeVin } from './types'
import { periodeJeune } from './wine'

/** Référentiel de départ (autocomplétion).
 *  Vin de garde : periode = décalages en années après le millésime (début, apogée début, apogée fin, fin).
 *  Vin à boire jeune (rosés de l'année, vins de soif) : garde 'jeune' et jeuneAns = N (« à boire dans les N ans »). */
export interface Ref {
  domaine: string; cuvee: string; appellation?: string; region?: string; pays?: string; couleur: Couleur; type?: TypeVin
  cepages: string[]; garde: Garde; periode?: [number, number | null, number | null, number | null]; jeuneAns?: number; accords: string[]
}

export const REFS: Ref[] = [
  { domaine: 'Domaine Bachelet-Monnot', cuvee: 'Bourgogne Hautes-Côtes de Nuits', appellation: 'Bourgogne', region: 'Bourgogne', pays: 'France', couleur: 'rouge', cepages: ['Pinot noir'], garde: 'garde', periode: [3, 5, 8, 11], accords: ['Volaille', 'Fromages à pâte molle'] },
  { domaine: 'Domaine Huet', cuvee: 'Le Haut-Lieu Sec', appellation: 'Vouvray', region: 'Loire', pays: 'France', couleur: 'blanc', cepages: ['Chenin'], garde: 'garde', periode: [4, 7, 11, 17], accords: ['Poissons', 'Fromages à pâte dure'] },
  { domaine: 'Château Pontet-Canet', cuvee: 'Pauillac', appellation: 'Pauillac', region: 'Bordeaux', pays: 'France', couleur: 'rouge', cepages: ['Cabernet sauvignon', 'Merlot'], garde: 'garde', periode: [9, 11, 18, 27], accords: ['Viandes rouges', 'Gibier'] },
  { domaine: 'Domaine Jamet', cuvee: 'Côte-Rôtie', appellation: 'Côte-Rôtie', region: 'Rhône', pays: 'France', couleur: 'rouge', cepages: ['Syrah'], garde: 'garde', periode: [8, 10, 13, 14], accords: ['Viandes rouges', 'Gibier'] },
  { domaine: 'Domaine Ostertag', cuvee: 'Muenchberg Riesling', appellation: 'Alsace Grand Cru', region: 'Alsace', pays: 'France', couleur: 'blanc', cepages: ['Riesling'], garde: 'garde', periode: [8, 11, 16, 24], accords: ['Poissons', 'Fruits de mer et crustacés'] },
  { domaine: 'Clos Rougeard', cuvee: 'Les Poyeux', appellation: 'Saumur-Champigny', region: 'Loire', pays: 'France', couleur: 'rouge', cepages: ['Cabernet franc'], garde: 'garde', periode: [6, 8, 13, 19], accords: ['Viandes blanches', 'Fromages à pâte dure'] },
  { domaine: 'Domaine Tempier', cuvee: 'Bandol rosé', appellation: 'Bandol', region: 'Provence', pays: 'France', couleur: 'rose', cepages: ['Mourvèdre', 'Grenache'], garde: 'jeune', jeuneAns: 2, accords: ['Apéritif', 'Cuisine épicée ou exotique'] },
  { domaine: 'Domaine Gramenon', cuvee: 'La Mémé', appellation: 'Côtes-du-Rhône', region: 'Rhône', pays: 'France', couleur: 'rouge', cepages: ['Grenache'], garde: 'garde', periode: [3, 5, 8, 11], accords: ['Plats végétariens', 'Viandes rouges'] },
  { domaine: 'Château Climens', cuvee: 'Barsac', appellation: 'Barsac', region: 'Bordeaux', pays: 'France', couleur: 'blanc', type: 'moelleux', cepages: ['Sémillon'], garde: 'garde', periode: [8, 11, 23, 36], accords: ['Fromages bleus', 'Desserts aux fruits'] },
  { domaine: 'Domaine Overnoy-Houillon', cuvee: 'Savagnin', appellation: 'Arbois', region: 'Jura', pays: 'France', couleur: 'orange', cepages: ['Savagnin'], garde: 'garde', periode: [5, null, null, 11], accords: ['Fromages à pâte dure', 'Volaille'] },
  { domaine: 'Tenuta San Guido', cuvee: 'Sassicaia', appellation: 'Bolgheri Sassicaia', region: 'Toscane', pays: 'Italie', couleur: 'rouge', cepages: ['Cabernet sauvignon', 'Cabernet franc'], garde: 'garde', periode: [7, 10, 18, 26], accords: ['Viandes rouges'] },
  { domaine: 'Champagne Egly-Ouriet', cuvee: 'Brut Tradition Grand Cru', appellation: 'Champagne', region: 'Champagne', pays: 'France', couleur: 'blanc', type: 'effervescent', cepages: ['Pinot noir', 'Chardonnay'], garde: 'garde', periode: [2, null, null, 7], accords: ['Apéritif', 'Fruits de mer et crustacés'] },
  { domaine: 'Domaine Lapierre', cuvee: 'Raisins Gaulois', appellation: 'Vin de France', region: 'Beaujolais', pays: 'France', couleur: 'rouge', cepages: ['Gamay'], garde: 'jeune', jeuneAns: 2, accords: ['Entrées et charcuterie', 'Apéritif'] },
  { domaine: 'Château Sainte-Marguerite', cuvee: 'Symphonie rosé', appellation: 'Côtes de Provence', region: 'Provence', pays: 'France', couleur: 'rose', cepages: ['Grenache', 'Cinsault'], garde: 'jeune', jeuneAns: 1, accords: ['Apéritif', 'Poissons'] },
  { domaine: 'Domaine de la Pépière', cuvee: 'Muscadet Sèvre et Maine', appellation: 'Muscadet Sèvre et Maine', region: 'Loire', pays: 'France', couleur: 'blanc', cepages: ['Melon de Bourgogne'], garde: 'jeune', jeuneAns: 3, accords: ['Fruits de mer et crustacés', 'Poissons'] },
]

export const findRef = (domaine: string, cuvee: string) => {
  const n = (s: string) => s.trim().toLowerCase()
  return REFS.find((r) => n(r.domaine) === n(domaine) && n(r.cuvee) === n(cuvee))
}

export function prefillFromRef(r: Ref, millesime: number | null): Partial<CaveLine> {
  const m = millesime
  const base = { appellation: r.appellation, region: r.region, pays: r.pays, couleur: r.couleur, type: r.type ?? 'tranquille', cepages: r.cepages, accords: r.accords, garde: r.garde }
  if (r.garde === 'jeune') return { ...base, ...(m != null && r.jeuneAns ? periodeJeune(m, r.jeuneAns) : {}) }
  const [a, b, c, d] = r.periode ?? [0, null, null, null]
  return {
    ...base,
    ...(m != null && r.periode ? { debut: m + a, apogeeDebut: b != null ? m + b : undefined, apogeeFin: c != null ? m + c : undefined, fin: d != null ? m + d : undefined } : {}),
  }
}
