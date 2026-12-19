import type { CaveData, CaveLine, Couleur, Garde, Movement, Tasting } from './types'

export const COULEURS: { value: Couleur; label: string; css: string }[] = [
  { value: 'rouge', label: 'Rouge', css: 'var(--vin-rouge)' },
  { value: 'blanc', label: 'Blanc', css: 'var(--vin-blanc)' },
  { value: 'rose', label: 'Rosé', css: 'var(--vin-rose)' },
  { value: 'orange', label: 'Orange', css: 'var(--vin-orange)' },
]
export const TYPES = [
  { value: 'tranquille', label: 'Tranquille' },
  { value: 'effervescent', label: 'Effervescent' },
  { value: 'moelleux', label: 'Moelleux ou liquoreux' },
  { value: 'mute', label: 'Muté' },
]
export const FORMATS = [
  { cl: 37.5, label: '37,5 cl, demi-bouteille' },
  { cl: 50, label: '50 cl' },
  { cl: 62, label: '62 cl, clavelin' },
  { cl: 75, label: '75 cl, bouteille' },
  { cl: 150, label: '150 cl, magnum' },
  { cl: 300, label: '300 cl, double magnum' },
  { cl: 600, label: '600 cl, impériale' },
]
export const ACCORDS = [
  'Apéritif', 'Entrées et charcuterie', 'Poissons', 'Fruits de mer et crustacés', 'Volaille',
  'Viandes blanches', 'Viandes rouges', 'Gibier', 'Plats végétariens', 'Cuisine épicée ou exotique',
  'Fromages à pâte molle', 'Fromages à pâte dure', 'Fromages bleus', 'Desserts aux fruits', 'Desserts au chocolat',
]
export const OCCASIONS = [
  { value: 'quotidien', label: 'Quotidien' },
  { value: 'amis', label: 'Repas entre amis' },
  { value: 'fete', label: 'Fête' },
  { value: 'autre', label: 'Autre' },
]
export const RESSENTIS = [
  { value: 'trop_tot', label: 'Trop tôt' },
  { value: 'parfait', label: 'Parfait' },
  { value: 'trop_tard', label: 'Trop tard' },
]
export const MOTIFS_ENTREE = ['Achat', 'Cadeau reçu', 'Import initial', 'Autre entrée']
export const MOTIFS_SORTIE = ['Consommation', 'Cadeau offert', 'Casse ou bouchonné', 'Autre sortie']

export type StatutKey =
  | 'epuisee' | 'non_renseigne' | 'en_garde' | 'urgence' | 'rapidement' | 'apogee' | 'pret'

export const STATUTS: Record<StatutKey, { label: string; rank: number; css: string }> = {
  urgence: { label: 'À boire d\'urgence', rank: 0, css: 'var(--st-urgence)' },
  rapidement: { label: 'À boire rapidement', rank: 1, css: 'var(--st-rapidement)' },
  apogee: { label: 'Apogée', rank: 2, css: 'var(--st-apogee)' },
  pret: { label: 'Prêt à boire', rank: 3, css: 'var(--st-pret)' },
  en_garde: { label: 'En garde', rank: 4, css: 'var(--st-garde)' },
  non_renseigne: { label: 'Non renseigné', rank: 5, css: 'var(--st-nr)' },
  epuisee: { label: 'Épuisée', rank: 6, css: 'var(--st-epuisee)' },
}

export const currentYear = () => new Date().getFullYear()

export const GARDES: { value: Garde; label: string }[] = [
  { value: 'garde', label: 'Vin de garde' },
  { value: 'jeune', label: 'À boire jeune' },
]
export const JEUNE_MIN = 1
export const JEUNE_MAX = 10
export const estJeune = (l: { garde?: Garde }) => l.garde === 'jeune'

/** Vin à boire jeune : année de départ = millésime, sinon année d'achat (premier mouvement d'entrée), sinon l'année en cours. */
export function anneeDepart(l: Pick<CaveLine, 'id' | 'millesime'>, movements: Movement[] = []): number {
  if (l.millesime != null) return l.millesime
  const entrees = movements.filter((m) => m.lineId === l.id && m.sens === 'entree' && !m.supprimeLe).map((m) => m.date).sort()
  return entrees.length ? Number(entrees[0].slice(0, 4)) : currentYear()
}
/** « À boire dans les N ans » : début = départ, fin = départ + N, pas d'apogée. */
export const periodeJeune = (depart: number, n: number) => ({ debut: depart, fin: depart + n, apogeeDebut: undefined, apogeeFin: undefined })
/** N d'un vin à boire jeune, lu sur la période stockée. */
export const ansJeune = (l: Pick<CaveLine, 'debut' | 'fin'>) => (l.debut != null && l.fin != null ? l.fin - l.debut : undefined)

/** RG-06 / annexe D : le premier statut dont la condition est vraie s'applique.
 *  Vin à boire jeune : « Prêt à boire » jusqu'à l'année limite, « À boire rapidement » l'année limite, « À boire d'urgence » après. */
export function statut(l: Pick<CaveLine, 'debut' | 'fin' | 'apogeeDebut' | 'apogeeFin'> & { garde?: Garde }, quantite: number, A = currentYear()): StatutKey {
  if (quantite <= 0) return 'epuisee'
  if (l.debut == null) return 'non_renseigne'
  if (estJeune(l)) {
    if (l.fin != null && A > l.fin) return 'urgence'
    if (l.fin != null && A === l.fin) return 'rapidement'
    return 'pret'
  }
  if (A < l.debut) return 'en_garde'
  if (l.fin != null && A > l.fin) return 'urgence'
  if (l.fin != null && A === l.fin) return 'rapidement'
  if (l.apogeeDebut != null && l.apogeeFin != null && A >= l.apogeeDebut && A <= l.apogeeFin) return 'apogee'
  return 'pret'
}

/** Stades d'évolution de la vue « Carré », dans l'ordre de lecture. */
export type Stade = 'jeunesse' | 'maturite' | 'declin' | 'non_renseigne'
export const STADES: { key: Stade; label: string }[] = [
  { key: 'jeunesse', label: 'Jeunesse' },
  { key: 'maturite', label: 'Maturité' },
  { key: 'declin', label: 'Déclin' },
  { key: 'non_renseigne', label: 'Non renseigné' },
]
/**
 * Correspondance statut → stade (validée par Benjamin) :
 * Jeunesse = En garde ; Maturité = Prêt à boire et Apogée ; Déclin = À boire rapidement et À boire d'urgence ;
 * Non renseigné à part. Un vin « À boire jeune » est Prêt à boire jusqu'à l'année limite (Maturité), puis Déclin :
 * c'est déjà ce que donne statut(). Une référence épuisée n'a pas de stade.
 */
export function stade(st: StatutKey): Stade | null {
  switch (st) {
    case 'en_garde': return 'jeunesse'
    case 'pret': case 'apogee': return 'maturite'
    case 'rapidement': case 'urgence': return 'declin'
    case 'non_renseigne': return 'non_renseigne'
    case 'epuisee': return null
  }
}

export const quantiteOf = (movements: Movement[], lineId: string) =>
  movements.filter((m) => m.lineId === lineId && !m.supprimeLe).reduce((s, m) => s + m.qty, 0)

/** RG-21 : moyenne des dégustations notées, au dixième. */
export function noteMoyenne(tastings: Tasting[], lineId: string): { moyenne: number | null; n: number } {
  const t = tastings.filter((x) => x.lineId === lineId && x.note != null)
  if (!t.length) return { moyenne: null, n: 0 }
  const m = t.reduce((s, x) => s + (x.note as number), 0) / t.length
  return { moyenne: Math.round(m * 10) / 10, n: t.length }
}

/** RG-05 : validation de la période idéale. Retourne un message ou null. */
export function validerPeriode(l: Pick<CaveLine, 'debut' | 'fin' | 'apogeeDebut' | 'apogeeFin' | 'millesime'> & { garde?: Garde }): string | null {
  if (estJeune(l)) {
    const n = ansJeune(l)
    if (n == null || !Number.isInteger(n) || n < JEUNE_MIN || n > JEUNE_MAX) return `Indiquez un nombre d'années entre ${JEUNE_MIN} et ${JEUNE_MAX}.`
    if (l.millesime != null && l.debut !== l.millesime) return 'Pour un vin à boire jeune, la période part du millésime.'
    if (l.apogeeDebut != null || l.apogeeFin != null) return 'Un vin à boire jeune n\'a pas d\'apogée.'
    return null
  }
  if (l.debut != null && l.fin != null && l.debut > l.fin) return 'L\'année de début doit précéder l\'année de fin.'
  if (l.debut != null && l.millesime != null && l.debut < l.millesime) return 'La période ne peut pas commencer avant le millésime.'
  if ((l.apogeeDebut != null) !== (l.apogeeFin != null)) return 'Indiquez les deux années de l\'apogée, ou aucune.'
  if (l.apogeeDebut != null && l.apogeeFin != null) {
    if (l.apogeeDebut > l.apogeeFin) return 'L\'apogée doit commencer avant de finir.'
    if (l.debut != null && l.apogeeDebut < l.debut) return 'L\'apogée doit rester dans la période.'
    if (l.fin != null && l.apogeeFin > l.fin) return 'L\'apogée doit rester dans la période.'
  }
  return null
}

export interface Row {
  line: CaveLine
  qty: number
  st: StatutKey
  note: number | null
  nNotes: number
  aVerifier: boolean
}

export function rows(d: CaveData, A = currentYear()): Row[] {
  return d.lines
    .filter((l) => !l.supprimeLe)
    .map((line) => {
      const qty = quantiteOf(d.movements, line.id)
      const { moyenne, n } = noteMoyenne(d.tastings, line.id)
      return { line, qty, st: statut(line, qty, A), note: moyenne, nNotes: n, aVerifier: d.movements.some((m) => m.lineId === line.id && m.aVerifier && !m.supprimeLe) || qty < 0 }
    })
}

export const fmtNote = (n: number | null | undefined) => (n == null ? 'Pas encore noté' : n.toFixed(1).replace('.', ','))
export const fmtEuro = (n: number) => new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(n)
export const fmtDate = (iso: string) => {
  const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso)
  return d.toLocaleDateString('fr-BE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Brussels' })
}
export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('fr-BE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' })
export const fmtFormat = (cl: number) => `${String(cl).replace('.', ',')} cl`
/** « 1 bouteille », « 3 bouteilles » ; pluriel irrégulier possible : plural(2, 'message non lu', 'messages non lus'). */
export const plural = (n: number, one: string, many = one + 's') => `${n} ${Math.abs(n) > 1 ? many : one}`
const MVT_VERBE: Record<string, [string, string]> = {
  Consommation: ['ouverte', 'ouvertes'], 'Cadeau offert': ['offerte', 'offertes'], 'Casse ou bouchonné': ['cassée ou bouchonnée', 'cassées ou bouchonnées'],
  Achat: ['achetée', 'achetées'], 'Cadeau reçu': ['reçue en cadeau', 'reçues en cadeau'], 'Import initial': ['importée', 'importées'],
}
/** Mouvement en clair : « 1 bouteille ouverte », « 6 bouteilles achetées », « 2 bouteilles sorties (Autre sortie) ». */
export function mvtLabel(type: string, qty: number): string {
  const n = Math.abs(qty)
  const v = MVT_VERBE[type]
  if (v) return `${plural(n, 'bouteille')} ${n > 1 ? v[1] : v[0]}`
  return `${plural(n, 'bouteille')} ${qty > 0 ? (n > 1 ? 'ajoutées' : 'ajoutée') : (n > 1 ? 'sorties' : 'sortie')} (${type})`
}
export const fmtMillesime =(m: number | null) => (m == null ? 'Non millésimé' : String(m))
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Brussels' })
export const uid = () => crypto.randomUUID()
export const couleurLabel = (c: Couleur) => COULEURS.find((x) => x.value === c)?.label ?? c

/** Synthèse de consommation sur 12 mois, base du profil client (6.7, version simplifiée). */
export function profil(d: CaveData, A = currentYear()) {
  const since = new Date(); since.setFullYear(since.getFullYear() - 1)
  const conso = d.movements.filter((m) => m.type === 'Consommation' && !m.supprimeLe && new Date(m.date) >= since)
  const bottles = conso.reduce((s, m) => s + Math.abs(m.qty), 0)
  const byColor: Record<string, number> = {}
  const byRegion: Record<string, number> = {}
  let dansPeriode = 0, tot = 0
  for (const m of conso) {
    const l = d.lines.find((x) => x.id === m.lineId)
    if (!l) continue
    const q = Math.abs(m.qty)
    byColor[l.couleur] = (byColor[l.couleur] ?? 0) + q
    if (l.region) byRegion[l.region] = (byRegion[l.region] ?? 0) + q
    if (l.debut != null) {
      const y = new Date(m.date).getFullYear()
      tot += q
      if (y >= l.debut && (l.fin == null || y <= l.fin)) dansPeriode += q
    }
  }
  const degust = d.tastings.filter((t) => conso.some((m) => m.id === t.movementId))
  return {
    bottles,
    parMois: Math.round((bottles / 12) * 10) / 10,
    byColor, byRegion,
    partDansPeriode: tot ? Math.round((dansPeriode / tot) * 100) : null,
    nDegustations: degust.length,
    seuilAtteint: degust.length >= 10,
    A,
  }
}
