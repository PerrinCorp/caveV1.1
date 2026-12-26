/**
 * Conseils de service : référence unique de tout le site (« Ma cave », fiches de vin, articles).
 * Températures, conseils et catégorie de chaque vin se modifient ici, nulle part ailleurs.
 */
import type { CaveLine } from '../lib/types'

export type CategorieService =
  | 'effervescents' | 'grandsChampagnes' | 'blancsVifs' | 'roses' | 'moelleux' | 'grandsBlancs' | 'rougesLegers' | 'rougesPuissants'
  | 'rougesIntermediaires'

export interface Temperature {
  label: string
  /** null = pas encore validée : le site affiche « à confirmer », jamais une valeur inventée. */
  valeur: string | null
  exemples?: string
  /** Un ou deux conseils utiles, repris sur la fiche des vins de cette catégorie. */
  conseils: string[]
}

const VERRE_LARGE = 'Un verre large aère mieux le vin et libère davantage ses arômes qu\'un petit verre étroit.'
const CAVE_JUSQU_AU_SERVICE = 'Laissez-le en cave jusqu\'au service.'
const FRIGO_BLANCS = 'Au moins 2 h au réfrigérateur, ou 30 min dans un seau avec de la glace.'
const GAIN_VERRE = 'Dans le verre, le vin gagne généralement 2 à 3 °C : tenez-en compte.'

export const TEMPERATURES: Record<CategorieService, Temperature> = {
  effervescents: { label: 'Effervescents', valeur: '6 à 8 °C', exemples: 'Crémants, majorité des champagnes', conseils: [GAIN_VERRE] },
  grandsChampagnes: { label: 'Grands champagnes', valeur: '8 à 9 °C', conseils: [GAIN_VERRE, VERRE_LARGE] },
  blancsVifs: { label: 'Blancs secs, vifs et légers, sans élevage en fût', valeur: '7 à 8 °C', conseils: [FRIGO_BLANCS, GAIN_VERRE] },
  roses: { label: 'Rosés (la plupart)', valeur: '7 à 8 °C', conseils: [FRIGO_BLANCS, GAIN_VERRE] },
  moelleux: { label: 'Blancs moelleux', valeur: '6 à 8 °C', conseils: [GAIN_VERRE] },
  grandsBlancs: { label: 'Grands blancs', valeur: '10 à 12 °C', exemples: 'Meursault, Condrieu, Pessac-Léognan', conseils: ['Trop froid, un grand blanc perd ses arômes.', VERRE_LARGE] },
  rougesLegers: { label: 'Rouges légers et fruités', valeur: 'environ 12 °C', exemples: 'Gamay de Loire ou du Beaujolais, certains pinots noirs (Sancerre)', conseils: [CAVE_JUSQU_AU_SERVICE, GAIN_VERRE] },
  rougesPuissants: { label: 'Rouges puissants et structurés', valeur: '16 à 18 °C, jamais plus', conseils: ['« Chambrer » ne veut pas dire servir à 20 °C : laissez-le en cave jusqu\'au service.', VERRE_LARGE] },
  // En attente de validation (entre 12 et 16 °C, par exemple l'Échezeaux) : n'apparaît pas dans le tableau général.
  rougesIntermediaires: { label: 'Rouges intermédiaires', valeur: null, conseils: [CAVE_JUSQU_AU_SERVICE, VERRE_LARGE] },
}
export const ORDRE_TEMPERATURES: CategorieService[] = [
  'effervescents', 'grandsChampagnes', 'blancsVifs', 'roses', 'moelleux', 'grandsBlancs', 'rougesLegers', 'rougesPuissants',
]

/** Rubriques dépliables de la carte générale. */
export const CONSEILS: { titre: string; points: string[] }[] = [
  { titre: 'Mettre à température', points: [
    'Blancs légers et rosés : au moins 2 h au réfrigérateur, ou 30 min dans un seau avec de la glace.',
    'Rouges : les laisser en cave jusqu\'au service.',
    'Éviter les écarts brutaux de température.',
    'Dans le verre, le vin gagne généralement 2 à 3 °C : en tenir compte.',
  ] },
  { titre: 'Pièges à éviter', points: [
    'Un grand blanc trop froid perd ses arômes : un Meursault s\'exprime à 11 °C, pas à 7 °C.',
    '« Chambrer » ne veut pas dire servir à 20 °C : les pièces étaient autrefois moins chauffées.',
    'Ne pas stocker ses vins dans une pièce chauffée. Préférer une cave ou un sous-sol frais.',
  ] },
  { titre: 'En été', points: [
    'Bulles, blancs et rosés : au réfrigérateur la veille, ou le matin pour le soir.',
    'En urgence : seau avec glace, eau et sel. Pour maintenir au frais à table : glaçons sans sel.',
    'Rouges : privilégier les vins légers en alcool, fruités ou plus acides.',
    'Un rouge tannique, comme un bordeaux jeune, convient aussi à une viande rouge grillée.',
  ] },
  { titre: 'Le verre', points: [VERRE_LARGE] },
]

/** Conseil affiché dans « Ce soir, ouvrez » quand la case est cochée sur la fiche du vin. */
export const CONSEIL_CARAFE = 'Ouvrir ou carafer environ 2 h avant.'
export const CASE_CARAFE = 'Ouvrir ou carafer environ 2 h avant'

/**
 * Catégorie de service de chaque vin, attribuée vin par vin (jamais déduite de la couleur ou du cépage seuls).
 * PROPOSITIONS À VALIDER par le sommelier : voir docs/A-VALIDER.md.
 * Un vin absent de cette liste, ou sans catégorie, affiche « Température à confirmer par votre sommelier ».
 */
export const CATEGORIES_VINS: { domaine: string; cuvee: string; categorie: CategorieService | null }[] = [
  { domaine: 'Château Pontet-Canet', cuvee: 'Pauillac', categorie: 'rougesPuissants' },
  { domaine: 'Domaine Jamet', cuvee: 'Côte-Rôtie', categorie: 'rougesPuissants' },
  { domaine: 'Tenuta San Guido', cuvee: 'Sassicaia', categorie: 'rougesPuissants' },
  { domaine: 'Domaine de la Romanée-Conti', cuvee: 'Échezeaux', categorie: 'rougesIntermediaires' },
  { domaine: 'Domaine Bachelet-Monnot', cuvee: 'Bourgogne Hautes-Côtes de Nuits', categorie: 'rougesIntermediaires' },
  { domaine: 'Clos Rougeard', cuvee: 'Les Poyeux', categorie: 'rougesIntermediaires' },
  { domaine: 'Domaine Gramenon', cuvee: 'La Mémé', categorie: 'rougesIntermediaires' },
  { domaine: 'Bodega Chacra', cuvee: 'Barda', categorie: 'rougesIntermediaires' },
  { domaine: 'Domaine Lapierre', cuvee: 'Raisins Gaulois', categorie: 'rougesLegers' },
  { domaine: 'Domaine Huet', cuvee: 'Le Haut-Lieu Sec', categorie: 'grandsBlancs' },
  { domaine: 'Domaine Ostertag', cuvee: 'Muenchberg Riesling', categorie: 'grandsBlancs' },
  { domaine: 'Domaine de la Pépière', cuvee: 'Muscadet Sèvre et Maine', categorie: 'blancsVifs' },
  { domaine: 'Champagne Egly-Ouriet', cuvee: 'Brut Tradition Grand Cru', categorie: 'grandsChampagnes' },
  { domaine: 'Château Climens', cuvee: 'Barsac', categorie: 'moelleux' },
  { domaine: 'Domaine Tempier', cuvee: 'Bandol rosé', categorie: 'roses' },
  { domaine: 'Château Sainte-Marguerite', cuvee: 'Symphonie rosé', categorie: 'roses' },
  { domaine: 'Domaine Overnoy-Houillon', cuvee: 'Savagnin', categorie: null }, // vin orange : catégorie absente de la référence
]

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
export function categorieService(l: Pick<CaveLine, 'domaine' | 'cuvee'>): CategorieService | null {
  return CATEGORIES_VINS.find((v) => norm(v.domaine) === norm(l.domaine) && norm(v.cuvee) === norm(l.cuvee))?.categorie ?? null
}
