import type { CaveLine, Couleur, TypeVin } from './types'

/** Référentiel de départ (autocomplétion). Les décalages sont des années après le millésime : début, apogée (début, fin), fin. */
export interface Ref {
  domaine: string; cuvee: string; appellation?: string; region?: string; pays?: string; couleur: Couleur; type?: TypeVin
  cepages: string[]; garde: [number, number | null, number | null, number | null]; accords: string[]
}

export const REFS: Ref[] = [
  { domaine: 'Domaine Bachelet-Monnot', cuvee: 'Bourgogne Hautes-Côtes de Nuits', appellation: 'Bourgogne', region: 'Bourgogne', pays: 'France', couleur: 'rouge', cepages: ['Pinot noir'], garde: [3, 5, 8, 11], accords: ['Volaille', 'Fromages à pâte molle'] },
  { domaine: 'Domaine Huet', cuvee: 'Le Haut-Lieu Sec', appellation: 'Vouvray', region: 'Loire', pays: 'France', couleur: 'blanc', cepages: ['Chenin'], garde: [4, 7, 11, 17], accords: ['Poissons', 'Fromages à pâte dure'] },
  { domaine: 'Château Pontet-Canet', cuvee: 'Pauillac', appellation: 'Pauillac', region: 'Bordeaux', pays: 'France', couleur: 'rouge', cepages: ['Cabernet sauvignon', 'Merlot'], garde: [9, 11, 18, 27], accords: ['Viandes rouges', 'Gibier'] },
  { domaine: 'Domaine Jamet', cuvee: 'Côte-Rôtie', appellation: 'Côte-Rôtie', region: 'Rhône', pays: 'France', couleur: 'rouge', cepages: ['Syrah'], garde: [8, 10, 13, 14], accords: ['Viandes rouges', 'Gibier'] },
  { domaine: 'Domaine Ostertag', cuvee: 'Muenchberg Riesling', appellation: 'Alsace Grand Cru', region: 'Alsace', pays: 'France', couleur: 'blanc', cepages: ['Riesling'], garde: [8, 11, 16, 24], accords: ['Poissons', 'Fruits de mer et crustacés'] },
  { domaine: 'Clos Rougeard', cuvee: 'Les Poyeux', appellation: 'Saumur-Champigny', region: 'Loire', pays: 'France', couleur: 'rouge', cepages: ['Cabernet franc'], garde: [6, 8, 13, 19], accords: ['Viandes blanches', 'Fromages à pâte dure'] },
  { domaine: 'Domaine Tempier', cuvee: 'Bandol rosé', appellation: 'Bandol', region: 'Provence', pays: 'France', couleur: 'rose', cepages: ['Mourvèdre', 'Grenache'], garde: [0, null, null, 2], accords: ['Apéritif', 'Cuisine épicée ou exotique'] },
  { domaine: 'Domaine Gramenon', cuvee: 'La Mémé', appellation: 'Côtes-du-Rhône', region: 'Rhône', pays: 'France', couleur: 'rouge', cepages: ['Grenache'], garde: [3, 5, 8, 11], accords: ['Plats végétariens', 'Viandes rouges'] },
  { domaine: 'Château Climens', cuvee: 'Barsac', appellation: 'Barsac', region: 'Bordeaux', pays: 'France', couleur: 'blanc', type: 'moelleux', cepages: ['Sémillon'], garde: [8, 11, 23, 36], accords: ['Fromages bleus', 'Desserts aux fruits'] },
  { domaine: 'Domaine Overnoy-Houillon', cuvee: 'Savagnin', appellation: 'Arbois', region: 'Jura', pays: 'France', couleur: 'orange', cepages: ['Savagnin'], garde: [5, null, null, 11], accords: ['Fromages à pâte dure', 'Volaille'] },
  { domaine: 'Tenuta San Guido', cuvee: 'Sassicaia', appellation: 'Bolgheri Sassicaia', region: 'Toscane', pays: 'Italie', couleur: 'rouge', cepages: ['Cabernet sauvignon', 'Cabernet franc'], garde: [7, 10, 18, 26], accords: ['Viandes rouges'] },
  { domaine: 'Champagne Egly-Ouriet', cuvee: 'Brut Tradition Grand Cru', appellation: 'Champagne', region: 'Champagne', pays: 'France', couleur: 'blanc', type: 'effervescent', cepages: ['Pinot noir', 'Chardonnay'], garde: [2, null, null, 7], accords: ['Apéritif', 'Fruits de mer et crustacés'] },
]

export const findRef = (domaine: string, cuvee: string) => {
  const n = (s: string) => s.trim().toLowerCase()
  return REFS.find((r) => n(r.domaine) === n(domaine) && n(r.cuvee) === n(cuvee))
}

export function prefillFromRef(r: Ref, millesime: number | null): Partial<CaveLine> {
  const m = millesime
  const [a, b, c, d] = r.garde
  return {
    appellation: r.appellation, region: r.region, pays: r.pays, couleur: r.couleur, type: r.type ?? 'tranquille', cepages: r.cepages, accords: r.accords,
    ...(m != null ? { debut: m + a, apogeeDebut: b != null ? m + b : undefined, apogeeFin: c != null ? m + c : undefined, fin: d != null ? m + d : undefined } : {}),
  }
}
