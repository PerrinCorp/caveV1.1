import type { PhotoKey } from './photos'
import type { CaveLine } from './types'

/**
 * Photo d'un vin (cartes et bandeau de la fiche) : son cru, sinon sa région, sinon un visuel neutre sans lieu identifiable.
 * La correspondance tolère majuscules, accents, tirets et variantes : « Vallée du Rhône », « Côtes du Rhône » et « Rhône » donnent la même image.
 * Fichiers : public/photos/region-{cle}-800.webp et -1600.webp ; crédits dans src/content/photos.ts.
 */
export type RegionKey =
  | 'alsace' | 'beaujolais' | 'bordeaux' | 'bourgogne' | 'champagne' | 'corse' | 'jura' | 'languedoc' | 'loire' | 'provence' | 'rhone' | 'savoie' | 'sudouest'
  | 'toscane' | 'piemont' | 'venetie' | 'sicile' | 'rioja' | 'ribera' | 'douro' | 'moselle' | 'rheingau' | 'wachau' | 'napa' | 'oregon'
  | 'mendoza' | 'maipo' | 'barossa' | 'marlborough' | 'stellenbosch'

export interface RegionDef { nom: string; alias: string[] }

/** Nom affiché et variantes reconnues (région, sous-région ou appellation), écrites sans accents ni tirets. */
export const REGIONS: Record<RegionKey, RegionDef> = {
  alsace: { nom: 'Alsace', alias: ['alsace', 'alsace grand cru', 'cremant d alsace'] },
  beaujolais: { nom: 'Beaujolais', alias: ['beaujolais', 'beaujolais villages', 'fleurie', 'morgon', 'moulin a vent', 'julienas', 'chenas', 'brouilly', 'cote de brouilly', 'chiroubles', 'saint amour', 'regnie'] },
  bordeaux: { nom: 'Bordeaux', alias: ['bordeaux', 'bordelais', 'medoc', 'haut medoc', 'pauillac', 'margaux', 'saint julien', 'saint estephe', 'saint emilion', 'pomerol', 'pessac leognan', 'graves', 'sauternes', 'barsac', 'entre deux mers', 'fronsac'] },
  bourgogne: { nom: 'Bourgogne', alias: ['bourgogne', 'burgundy', 'chablis', 'cote de nuits', 'cote de beaune', 'hautes cotes de nuits', 'hautes cotes de beaune', 'echezeaux', 'grands echezeaux', 'gevrey chambertin', 'chambertin', 'vosne romanee', 'romanee conti', 'nuits saint georges', 'chambolle musigny', 'clos de vougeot', 'corton', 'meursault', 'puligny montrachet', 'chassagne montrachet', 'pommard', 'volnay', 'beaune', 'macon', 'maconnais', 'pouilly fuisse', 'cote chalonnaise', 'mercurey', 'givry', 'rully'] },
  champagne: { nom: 'Champagne', alias: ['champagne', 'coteaux champenois'] },
  corse: { nom: 'Corse', alias: ['corse', 'corsica', 'patrimonio', 'ajaccio', 'vin de corse', 'calvi', 'sartene'] },
  jura: { nom: 'Jura', alias: ['jura', 'cotes du jura', 'arbois', 'chateau chalon', 'l etoile', 'cremant du jura'] },
  languedoc: { nom: 'Languedoc-Roussillon', alias: ['languedoc', 'roussillon', 'languedoc roussillon', 'minervois', 'corbieres', 'faugeres', 'pic saint loup', 'saint chinian', 'terrasses du larzac', 'fitou', 'collioure', 'banyuls', 'maury', 'cotes du roussillon', 'limoux', 'picpoul de pinet'] },
  loire: { nom: 'Loire', alias: ['loire', 'val de loire', 'vallee de la loire', 'sancerre', 'pouilly fume', 'menetou salon', 'quincy', 'reuilly', 'vouvray', 'montlouis', 'touraine', 'chinon', 'bourgueil', 'saint nicolas de bourgueil', 'saumur', 'saumur champigny', 'anjou', 'savennieres', 'coteaux du layon', 'quarts de chaume', 'bonnezeaux', 'muscadet', 'muscadet sevre et maine'] },
  provence: { nom: 'Provence', alias: ['provence', 'cotes de provence', 'bandol', 'cassis', 'palette', 'bellet', 'coteaux d aix en provence', 'les baux de provence', 'coteaux varois'] },
  rhone: { nom: 'Vallée du Rhône', alias: ['rhone', 'vallee du rhone', 'cotes du rhone', 'cotes du rhone villages', 'cote rotie', 'condrieu', 'saint joseph', 'hermitage', 'crozes hermitage', 'cornas', 'saint peray', 'chateauneuf du pape', 'gigondas', 'vacqueyras', 'rasteau', 'cairanne', 'lirac', 'tavel', 'ventoux', 'luberon'] },
  savoie: { nom: 'Savoie', alias: ['savoie', 'vin de savoie', 'apremont', 'chignin', 'chignin bergeron', 'abymes', 'roussette de savoie', 'jongieux', 'bugey'] },
  sudouest: { nom: 'Sud-Ouest', alias: ['sud ouest', 'south west', 'cahors', 'madiran', 'pacherenc', 'bergerac', 'monbazillac', 'pecharmant', 'gaillac', 'jurancon', 'irouleguy', 'marcillac', 'fronton', 'buzet', 'cotes de gascogne', 'saint mont'] },
  toscane: { nom: 'Toscane', alias: ['toscane', 'toscana', 'tuscany', 'chianti', 'chianti classico', 'bolgheri', 'bolgheri sassicaia', 'montalcino', 'brunello di montalcino', 'rosso di montalcino', 'montepulciano', 'vino nobile di montepulciano', 'maremma', 'supertoscan', 'super toscan', 'super tuscan', 'carmignano'] },
  piemont: { nom: 'Piémont', alias: ['piemont', 'piemonte', 'piedmont', 'langhe', 'barolo', 'barbaresco', 'roero', 'asti', 'moscato d asti', 'barbera d alba', 'barbera d asti', 'dolcetto d alba', 'gattinara', 'ghemme', 'gavi'] },
  venetie: { nom: 'Vénétie', alias: ['venetie', 'veneto', 'valpolicella', 'amarone', 'amarone della valpolicella', 'ripasso', 'soave', 'prosecco', 'bardolino', 'lugana', 'conegliano valdobbiadene'] },
  sicile: { nom: 'Sicile', alias: ['sicile', 'sicilia', 'sicily', 'etna', 'etna rosso', 'marsala', 'cerasuolo di vittoria', 'pantelleria', 'nero d avola'] },
  rioja: { nom: 'Rioja', alias: ['rioja', 'la rioja', 'rioja alta', 'rioja alavesa', 'rioja oriental'] },
  ribera: { nom: 'Ribera del Duero', alias: ['ribera del duero'] },
  douro: { nom: 'Douro', alias: ['douro', 'vallee du douro', 'porto', 'vinho do porto'] },
  moselle: { nom: 'Moselle', alias: ['moselle', 'mosel', 'mosel saar ruwer', 'saar', 'ruwer'] },
  rheingau: { nom: 'Rheingau', alias: ['rheingau'] },
  wachau: { nom: 'Wachau', alias: ['wachau', 'kamptal', 'kremstal', 'wagram', 'basse autriche', 'niederosterreich'] },
  napa: { nom: 'Napa', alias: ['napa', 'napa valley', 'sonoma', 'sonoma county', 'californie', 'california'] },
  oregon: { nom: 'Oregon', alias: ['oregon', 'willamette', 'willamette valley', 'dundee hills'] },
  mendoza: { nom: 'Mendoza', alias: ['mendoza', 'lujan de cuyo', 'valle de uco', 'uco'] },
  maipo: { nom: 'Maipo', alias: ['maipo', 'valle del maipo', 'maipo valley', 'vallee du maipo'] },
  barossa: { nom: 'Barossa', alias: ['barossa', 'barossa valley', 'eden valley'] },
  marlborough: { nom: 'Marlborough', alias: ['marlborough'] },
  stellenbosch: { nom: 'Stellenbosch', alias: ['stellenbosch', 'franschhoek', 'paarl'] },
}

/** « Côtes-du-Rhône » → « cotes du rhone ». */
export const normRegion = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const contient = (texte: string, alias: string) => ` ${texte} `.includes(` ${alias} `)

/** Région reconnue dans un texte libre ; l'alias le plus long l'emporte (« ribera del duero » avant « douro »). */
export function trouverRegion(texte: string | undefined): RegionKey | null {
  if (!texte) return null
  const t = normRegion(texte)
  if (!t) return null
  let best: { k: RegionKey; n: number } | null = null
  for (const [k, def] of Object.entries(REGIONS) as [RegionKey, RegionDef][]) {
    for (const a of def.alias) if (contient(t, a) && (!best || a.length > best.n)) best = { k, n: a.length }
  }
  return best?.k ?? null
}

/** Crus et appellations qui ont leur propre photo, plus précise que celle de la région. */
export type CruKey = 'cote-rotie' | 'echezeaux'
const CRUS: Record<CruKey, { nom: string; alias: string[] }> = {
  'cote-rotie': { nom: 'Côte-Rôtie', alias: ['cote rotie'] },
  echezeaux: { nom: 'Échezeaux', alias: ['echezeaux'] },
}

export interface PhotoVin { photo: PhotoKey; niveau: 'cru' | 'region' | 'neutre'; nom: string }

/**
 * Régions dont la photo est présente dans public/photos (licence vérifiée, crédits renseignés).
 * Une région reconnue sans photo affiche le visuel neutre : jamais la photo d'une autre région.
 */
export const PHOTOS_DISPONIBLES = new Set<RegionKey>([
  'alsace', 'beaujolais', 'bordeaux', 'bourgogne', 'champagne', 'jura', 'languedoc', 'loire', 'provence', 'rhone', 'savoie', 'sudouest', 'toscane', 'piemont', 'venetie', 'rioja', 'douro', 'moselle', 'wachau',
])

/**
 * Crus dont la photo est présente dans public/photos (cru-{cle}-800.webp et -1600.webp, crédits renseignés).
 * Vide pour l'instant : photos choisies, à télécharger et à valider (docs/A-VALIDER.md). En attendant, la région est affichée.
 */
export const CRUS_DISPONIBLES = new Set<CruKey>([])

/** Photo d'un vin, dans l'ordre : appellation ou cru, région, visuel neutre. (Aucune photo de domaine fournie à ce jour.) */
export function photoVin(l: Pick<CaveLine, 'region' | 'appellation' | 'pays'>): PhotoVin {
  const app = normRegion(l.appellation ?? '')
  for (const [k, c] of Object.entries(CRUS) as [CruKey, (typeof CRUS)[CruKey]][]) {
    if (CRUS_DISPONIBLES.has(k) && c.alias.includes(app)) return { photo: `cru-${k}`, niveau: 'cru', nom: c.nom }
  }
  for (const texte of [l.appellation, l.region]) {
    const r = trouverRegion(texte)
    if (r && PHOTOS_DISPONIBLES.has(r)) return { photo: `region-${r}`, niveau: 'region', nom: REGIONS[r].nom }
  }
  return { photo: 'vignes', niveau: 'neutre', nom: '' }
}
