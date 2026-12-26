import { openDB, type IDBPDatabase } from 'idb'
import { useEffect, useSyncExternalStore } from 'react'
import type { CaveData, CaveLine, Comment, Movement, Op, Session, Tasting } from '../lib/types'
import { quantiteOf, today, uid } from '../lib/wine'
import { remote } from './index'
import { applyOps } from './apply'

const empty = (): CaveData => ({ lines: [], movements: [], tastings: [], comments: [] })

let dbp: Promise<IDBPDatabase> | null = null
const kv = () => (dbp ??= openDB('cave-pwa', 1, { upgrade(d) { d.createObjectStore('kv') } }))
const kvGet = async <T,>(k: string): Promise<T | undefined> => { try { return await (await kv()).get('kv', k) } catch { return undefined } }
const kvSet = async (k: string, v: unknown) => { try { await (await kv()).put('kv', v, k) } catch { /* stockage indisponible */ } }
export async function clearLocalCache() {
  try { await (await kv()).clear('kv') } catch { /* ignore */ }
}

export interface CaveState {
  data: CaveData
  loading: boolean
  offline: boolean
  pending: number
  lastSync: string | null
  error: string | null
}

type Listener = () => void
/** Au-delà, un nouveau clic sur + ou − crée une nouvelle ligne dans le journal. */
const DELAI_SERIE = 5 * 60 * 1000

/** Les dégustations d'un mouvement annulé ne comptent plus. */
const live = (d: CaveData): CaveData => ({
  ...d,
  tastings: d.tastings.filter((t) => {
    const m = d.movements.find((x) => x.id === t.movementId)
    return !(m && m.supprimeLe)
  }),
})

export class CaveStore {
  private listeners = new Set<Listener>()
  private raw: CaveData = empty()
  private outbox: Op[] = []
  private running: Promise<void> | null = null
  private again = false
  private snap: CaveState = { data: empty(), loading: true, offline: !navigator.onLine, pending: 0, lastSync: null, error: null }
  private started = false
  /** Mouvements faits avec + ou −, et heure du dernier clic : le clic suivant peut les compléter. */
  private ajustes = new Map<string, number>()

  constructor(public clientId: string, public session: Session) {}

  subscribe = (l: Listener) => { this.listeners.add(l); return () => { this.listeners.delete(l) } }
  getSnapshot = () => this.snap

  private set(p: Partial<CaveState>) {
    this.snap = { ...this.snap, ...p }
    this.listeners.forEach((l) => l())
  }
  private publish() {
    this.set({ data: live(this.raw), pending: this.outbox.length })
  }
  private async persist() {
    await kvSet(`cave:${this.clientId}`, { data: this.raw, lastSync: this.snap.lastSync })
    await kvSet(`outbox:${this.clientId}`, this.outbox)
  }

  async start() {
    if (this.started) return
    this.started = true
    // 1. Affichage immédiat depuis l'appareil (PWA-03, PWA-04)
    const cached = await kvGet<{ data: CaveData; lastSync: string | null }>(`cave:${this.clientId}`)
    this.outbox = (await kvGet<Op[]>(`outbox:${this.clientId}`)) ?? []
    if (cached) {
      this.raw = applyOps(cached.data, this.outbox)
      this.set({ lastSync: cached.lastSync })
      this.publish()
      this.set({ loading: false })
    }
    window.addEventListener('online', this.onOnline)
    window.addEventListener('offline', this.onOffline)
    await this.sync()
    this.set({ loading: false })
  }
  stop() {
    window.removeEventListener('online', this.onOnline)
    window.removeEventListener('offline', this.onOffline)
    this.started = false
  }
  private onOnline = () => { this.set({ offline: false }); void this.sync() }
  private onOffline = () => this.set({ offline: true })

  /**
   * PWA-06 : envoi des modifications en attente, puis rechargement depuis le serveur (source de vérité).
   * Une seule synchronisation à la fois : une demande reçue pendant ce temps relance un tour, et toutes attendent la fin.
   */
  sync(): Promise<void> {
    this.again = true
    this.running ??= (async () => {
      try { while (this.again) { this.again = false; await this.syncOnce() } } finally { this.running = null }
    })()
    return this.running
  }
  private async syncOnce() {
    if (!navigator.onLine) { this.set({ offline: true }); return }
    try {
      await this.flush()
      const fresh = await remote.fetchCave(this.clientId)
      this.raw = applyOps(fresh, this.outbox) // d'éventuelles opérations restantes restent visibles
      this.set({ lastSync: new Date().toISOString(), offline: false, error: null })
      this.publish()
      await this.persist()
    } catch (e) {
      this.set({ offline: !navigator.onLine, error: navigator.onLine ? (e as Error).message : null })
    }
  }

  private async flush() {
    if (!this.outbox.length) return
    const batch = [...this.outbox]
    await remote.push(this.clientId, batch, this.session)
    this.outbox = this.outbox.filter((o) => !batch.some((b) => b.id === o.id))
    this.publish()
    await this.persist()
  }

  private dispatch(op: Op) {
    this.raw = applyOps(this.raw, [op])
    this.outbox.push(op)
    this.publish()
    void this.persist()
    if (navigator.onLine) void this.sync()
  }

  qty(lineId: string) { return quantiteOf(this.raw.movements, lineId) }

  // ───────── Actions ─────────
  findDuplicate(l: Pick<CaveLine, 'domaine' | 'cuvee' | 'millesime' | 'formatCl'>) {
    const n = (s: string) => s.trim().toLowerCase()
    return this.raw.lines.find((x) => !x.supprimeLe && n(x.domaine) === n(l.domaine) && n(x.cuvee) === n(l.cuvee) && x.millesime === l.millesime && x.formatCl === l.formatCl)
  }

  addLine(input: Omit<CaveLine, 'id' | 'clientId' | 'origine' | 'creePar' | 'creeLe' | 'modifieLe' | 'favori'> & { favori?: boolean }, quantite: number, type = 'Achat'): string {
    const now = new Date().toISOString()
    const line: CaveLine = {
      favori: false, ...input, id: uid(), clientId: this.clientId,
      origine: this.session.role === 'admin' ? 'conseiller' : 'client', creePar: this.session.id, creeLe: now, modifieLe: now,
    }
    this.dispatch({ id: uid(), kind: 'line.upsert', line, at: now })
    if (quantite > 0) this.addMovement(line.id, { sens: 'entree', type, qty: quantite })
    return line.id
  }

  updateLine(line: CaveLine) {
    const now = new Date().toISOString()
    this.dispatch({ id: uid(), kind: 'line.upsert', line: { ...line, modifieLe: now }, at: now })
  }

  toggleFavori(lineId: string) {
    const l = this.raw.lines.find((x) => x.id === lineId)
    if (l) this.updateLine({ ...l, favori: !l.favori })
  }

  deleteLine(lineId: string) {
    const now = new Date().toISOString()
    this.dispatch({ id: uid(), kind: 'line.delete', lineId, at: now })
  }

  /** RG-01 : une sortie supérieure au stock est refusée. RG-10 : hors-ligne, elle est acceptée et signalée. */
  addMovement(lineId: string, m: { sens: Movement['sens']; type: string; qty: number; date?: string; motif?: string }): Movement {
    const signed = m.sens === 'sortie' ? -Math.abs(m.qty) : m.sens === 'entree' ? Math.abs(m.qty) : m.qty
    let aVerifier = false
    if (m.sens !== 'entree') {
      const q = this.qty(lineId)
      if (q + signed < 0) {
        if (navigator.onLine) throw new Error(q === 0 ? 'Il n\'y a plus de bouteille en stock pour ce vin.' : `Il ne reste que ${q} bouteille${q > 1 ? 's' : ''} pour ce vin.`)
        aVerifier = true
      }
    }
    if (m.sens === 'correction' && !m.motif?.trim()) throw new Error('Indiquez le motif de la correction.')
    const now = new Date().toISOString()
    const movement: Movement = {
      id: uid(), lineId, clientId: this.clientId, sens: m.sens, type: m.type, qty: signed, date: m.date ?? today(), motif: m.motif,
      auteur: this.session.id, auteurRole: this.session.role, creeLe: now, aVerifier: aVerifier || undefined,
    }
    this.dispatch({ id: uid(), kind: 'movement.add', movement, at: now })
    return movement
  }

  /**
   * « J'ouvre » : retire une bouteille tout de suite, puis attend l'enregistrement.
   * Refus du serveur : la bouteille est remise en stock et l'erreur est transmise. Hors ligne : la sortie reste en attente d'envoi.
   */
  openOne(lineId: string): { movementId: string; saved: Promise<void> } {
    if (this.qty(lineId) <= 0) throw new Error('Il n\'y a plus de bouteille en stock pour ce vin.')
    const { id } = this.addMovement(lineId, { sens: 'sortie', type: 'Consommation', qty: 1 })
    const concerne = (o: Op) => o.kind === 'movement.add' && o.movement.id === id
    const saved = (async () => {
      if (!navigator.onLine) return
      await this.sync()
      if (!navigator.onLine || !this.outbox.some(concerne)) return
      this.outbox = this.outbox.filter((o) => !concerne(o))
      this.raw = { ...this.raw, movements: this.raw.movements.filter((m) => m.id !== id) }
      this.publish()
      await this.persist()
      throw new Error('L\'ouverture n\'a pas pu être enregistrée. La bouteille est remise en stock.')
    })()
    return { movementId: id, saved }
  }

  saveTasting(t: Partial<Tasting> & { movementId: string; lineId: string }): Tasting {
    const now = new Date().toISOString()
    const prev = t.id ? this.raw.tastings.find((x) => x.id === t.id) : this.raw.tastings.find((x) => x.movementId === t.movementId)
    const tasting: Tasting = {
      ...(prev ?? {}), ...t, id: prev?.id ?? t.id ?? uid(), clientId: this.clientId,
      auteur: prev?.auteur ?? this.session.id, notedAt: now,
    } as Tasting
    this.dispatch({ id: uid(), kind: 'tasting.upsert', tasting, at: now })
    return tasting
  }

  /**
   * Boutons + et − : une bouteille de plus ou de moins. Des clics rapprochés dans le même sens, sur le même vin,
   * complètent le même mouvement : une seule ligne dans le journal.
   */
  adjust(lineId: string, pas: 1 | -1): Movement {
    // Dernier mouvement encore valable sur ce vin : si « J'ouvre » est passé entre-temps, c'est une nouvelle ligne.
    const prev = this.raw.movements.filter((m) => m.lineId === lineId && !m.supprimeLe)
      .reduce<Movement | undefined>((a, m) => (!a || m.creeLe >= a.creeLe ? m : a), undefined)
    const suite = prev && Date.now() - (this.ajustes.get(prev.id) ?? 0) < DELAI_SERIE && Math.sign(prev.qty) === pas && prev.date === today()
    let m: Movement
    if (suite) {
      if (pas < 0 && this.qty(lineId) <= 0) throw new Error('Il n\'y a plus de bouteille en stock pour ce vin.')
      m = { ...prev, qty: prev.qty + pas }
      this.dispatch({ id: uid(), kind: 'movement.add', movement: m, at: new Date().toISOString() })
    } else {
      m = this.addMovement(lineId, pas > 0 ? { sens: 'entree', type: 'Autre entrée', qty: 1 } : { sens: 'sortie', type: 'Autre sortie', qty: 1 })
    }
    this.ajustes.set(m.id, Date.now())
    return m
  }

  /** Annuler un mouvement : suppression logique (RG-07). Refusé si les bouteilles entrées sont déjà ressorties. */
  undoMovement(movementId: string) {
    const m = this.raw.movements.find((x) => x.id === movementId)
    if (!m || m.supprimeLe) return
    if (m.qty > 0 && this.qty(m.lineId) - m.qty < 0) throw new Error('Impossible d\'annuler cet ajout : une partie des bouteilles est déjà sortie du stock.')
    const now = new Date().toISOString()
    this.dispatch({ id: uid(), kind: 'movement.add', movement: { ...m, supprimeLe: now }, at: now })
  }
  /** Rétablir un mouvement annulé par erreur. Sa dégustation, conservée, réapparaît avec lui. */
  restoreMovement(movementId: string) {
    const m = this.raw.movements.find((x) => x.id === movementId)
    if (!m || !m.supprimeLe) return
    if (m.qty < 0 && this.qty(m.lineId) + m.qty < 0) throw new Error('Il n\'y a plus assez de bouteilles en stock pour rétablir cette sortie.')
    this.dispatch({ id: uid(), kind: 'movement.add', movement: { ...m, supprimeLe: undefined }, at: new Date().toISOString() })
  }

  addComment(lineId: string, texte: string) {
    const now = new Date().toISOString()
    const comment: Comment = {
      id: uid(), lineId, clientId: this.clientId, auteur: this.session.prenom, role: this.session.role, texte: texte.trim(), date: now,
    }
    this.dispatch({ id: uid(), kind: 'comment.add', comment, at: now })
  }
}

const FALLBACK: CaveState = { data: empty(), loading: false, offline: false, pending: 0, lastSync: null, error: null }
const stores = new Map<string, CaveStore>()
export function getStore(clientId: string, session: Session) {
  const k = `${clientId}:${session.id}`
  let s = stores.get(k)
  if (!s) { s = new CaveStore(clientId, session); stores.set(k, s) }
  return s
}
export function dropStores() { stores.forEach((s) => s.stop()); stores.clear() }

export function useCave(clientId: string | null, session: Session | null) {
  const store = clientId && session ? getStore(clientId, session) : null
  useEffect(() => {
    void store?.start()
    const onVis = () => { if (document.visibilityState === 'visible') void store?.sync() } // sync à chaque ouverture
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [store])
  const state = useSyncExternalStore(
    store ? store.subscribe : (() => () => {}),
    store ? store.getSnapshot : () => FALLBACK,
  )
  return { store, state }
}
