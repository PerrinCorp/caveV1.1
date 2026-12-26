import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { CaveLine, Movement, Tasting } from '../lib/types'
import type { CaveStore } from '../data/store'
import { MOTIFS_ENTREE, MOTIFS_SORTIE, OCCASIONS, RESSENTIS, fmtNote, today } from '../lib/wine'
import { useToast } from '../lib/toast'
import { Field, Sheet, noteBand } from './ui'

const CX = 130, R = 86
/** Point du cadran pour une note (0 et 5 en haut, sens des aiguilles d'une montre), à la distance r du centre. */
const surCadran = (n: number, r: number) => ({ x: CX + r * Math.sin((n / 5) * 2 * Math.PI), y: CX - r * Math.cos((n / 5) * 2 * Math.PI) })
const PERIMETRE = 2 * Math.PI * R

/** Note de 0 à 5 sur un anneau gradué : on tourne pour le remplir, la note s'affiche au centre. Saisie au clavier possible dessous. */
export function NoteInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const lue = value.trim() === '' ? NaN : Number(value.replace(',', '.'))
  const notee = Number.isFinite(lue) && lue >= 0 && lue <= 5
  const n = notee ? lue : 0
  const b = notee ? noteBand(n) : null
  const svg = useRef<SVGSVGElement>(null)
  const zone = useRef<SVGCircleElement>(null)
  const derniere = useRef<number | null>(null) // note pendant le geste, null hors geste
  // Au doigt, un geste commencé sur l'anneau ne doit pas faire défiler le tiroir (touch-action n'agit pas sur une forme SVG ;
  // React écoute touchstart en mode passif, d'où l'écouteur posé à la main).
  useEffect(() => {
    const el = zone.current!
    const bloquer = (e: TouchEvent) => { if (e.cancelable) e.preventDefault() }
    el.addEventListener('touchstart', bloquer, { passive: false })
    return () => el.removeEventListener('touchstart', bloquer)
  }, [])
  const choisir = (v: number) => onChange(fmtNote(Math.round(Math.min(5, Math.max(0, v)) * 10) / 10))

  const suivre = (e: PointerEvent) => {
    const box = svg.current!.getBoundingClientRect()
    const angle = Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY)
    let v = ((angle + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI) * 5
    // En passant par le haut, la note s'arrête à 5 (ou à 0) au lieu de sauter de l'un à l'autre.
    const avant = derniere.current
    if (avant != null && Math.abs(v - avant) > 2.5) v = avant > 2.5 ? 5 : 0
    derniere.current = v
    choisir(v)
  }
  const clavier = (e: KeyboardEvent) => {
    const pas: Record<string, number> = { ArrowRight: .1, ArrowUp: .1, ArrowLeft: -.1, ArrowDown: -.1, PageUp: .5, PageDown: -.5 }
    if (e.key in pas) choisir((notee ? n : 2.5) + pas[e.key])
    else if (e.key === 'Home') choisir(0)
    else if (e.key === 'End') choisir(5)
    else return
    e.preventDefault()
  }
  const poignee = surCadran(n, R)
  return (
    <div className="note-input" style={{ ['--c' as string]: b?.css ?? 'var(--text-2)' }}>
      <div className="note-anneau" role="slider" tabIndex={0} aria-label="Note de 0 à 5" aria-valuemin={0} aria-valuemax={5} aria-valuenow={notee ? n : undefined}
        aria-valuetext={b ? `${fmtNote(n)} sur 5, ${b.label.toLowerCase()}` : 'Pas encore noté'} onKeyDown={clavier}>
        <svg ref={svg} viewBox="0 0 260 260" width="100%" height="100%" aria-hidden="true">
          <circle className="piste" cx={CX} cy={CX} r={R} />
          {notee && <circle className="rempli" cx={CX} cy={CX} r={R} transform={`rotate(-90 ${CX} ${CX})`} strokeDasharray={`${(n / 5) * PERIMETRE} ${PERIMETRE}`} />}
          {Array.from({ length: 50 }, (_, i) => {
            const v = i / 10, a = surCadran(v, 103), z = surCadran(v, i % 10 === 0 ? 111 : i % 5 === 0 ? 108 : 105.5)
            return <line key={i} className={i % 10 === 0 ? 'fort' : undefined} x1={a.x} y1={a.y} x2={z.x} y2={z.y} />
          })}
          {[1, 2, 3, 4, 5].map((v) => { const c = surCadran(v, 121); return <text key={v} x={c.x} y={c.y}>{v}</text> })}
          <circle className="poignee" cx={poignee.x} cy={poignee.y} r={17} />
          {/* Zone sensible : l'anneau seulement, plus large que ce qu'on voit. Le reste laisse défiler la page. */}
          <circle ref={zone} className="zone" cx={CX} cy={CX} r={R}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); derniere.current = null; suivre(e) }}
            onPointerMove={(e) => { if (derniere.current != null) suivre(e) }}
            onPointerUp={() => { derniere.current = null }} onPointerCancel={() => { derniere.current = null }} />
        </svg>
        <div className="note-centre" aria-hidden="true">
          <span className="note-chiffre num">{notee ? fmtNote(n) : '?'}</span>
          <span className="small">{b ? b.label : 'Tournez l\'anneau'}</span>
        </div>
      </div>
      <input type="text" inputMode="decimal" value={value} placeholder="Ex. 4,3" aria-label="Note au clavier" onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

const parseNote = (v: string): { note?: number; error?: string } => {
  if (v.trim() === '') return {}
  const n = Math.round(Number(v.replace(',', '.')) * 10) / 10
  if (!Number.isFinite(n) || n < 0 || n > 5) return { error: 'La note va de 0,0 à 5,0.' }
  return { note: n }
}

/** Entrée, autre sortie ou correction d'inventaire (5.6). */
export function MovementSheet({ store, line, stock, onClose }: { store: CaveStore; line: CaveLine; stock: number; onClose: () => void }) {
  const toast = useToast()
  const [sens, setSens] = useState<Movement['sens']>('entree')
  const [type, setType] = useState('Achat')
  const [qty, setQty] = useState('1')
  const [date, setDate] = useState(today())
  const [motif, setMotif] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const types = sens === 'entree' ? MOTIFS_ENTREE : sens === 'sortie' ? MOTIFS_SORTIE : ['Correction d\'inventaire']
  const choose = (s: Movement['sens']) => { setSens(s); setType(s === 'entree' ? 'Achat' : s === 'sortie' ? 'Cadeau offert' : 'Correction d\'inventaire') }

  const go = () => {
    const q = Math.round(Number(qty))
    if (!Number.isFinite(q) || q === 0 || (sens !== 'correction' && q < 0)) { setErr('Indiquez un nombre de bouteilles valide.'); return }
    try {
      store.addMovement(line.id, { sens, type, qty: q, date, motif: motif.trim() || undefined })
      toast('Mouvement enregistré.')
      onClose()
    } catch (e) { setErr((e as Error).message) }
  }
  return (
    <Sheet title="Ajouter un mouvement" onClose={onClose}>
      <div className="form-grid">
        <p className="small muted" style={{ margin: 0 }}>{line.cuvee} · {stock} en stock</p>
        <div className="seg" role="radiogroup" aria-label="Sens du mouvement">
          {([['entree', 'Entrée'], ['sortie', 'Sortie'], ['correction', 'Correction']] as const).map(([v, l]) => (
            <button key={v} role="radio" aria-checked={sens === v} className={'chip' + (sens === v ? ' on' : '')} onClick={() => choose(v)}>{l}</button>
          ))}
        </div>
        <Field label="Type"><select value={type} onChange={(e) => setType(e.target.value)}>{types.map((t) => <option key={t}>{t}</option>)}</select></Field>
        <div className="form-grid two">
          <Field label={sens === 'correction' ? 'Écart (positif ou négatif)' : 'Nombre de bouteilles'}><input type="number" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
          <Field label="Date"><input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></Field>
        </div>
        {sens === 'correction' && <Field label="Motif (obligatoire)"><input type="text" value={motif} onChange={(e) => setMotif(e.target.value)} /></Field>}
        {err && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600, margin: 0 }}>{err}</p>}
        <button className="btn btn-primary" onClick={go}>Enregistrer</button>
      </div>
    </Sheet>
  )
}

/** Une dégustation à noter : déjà enregistrée, ou à créer pour une bouteille ouverte. */
export type DegustationANoter = Partial<Tasting> & Pick<Tasting, 'movementId' | 'lineId'>

export function TastingSheet({ store, tasting, onClose }: { store: CaveStore; tasting: DegustationANoter; onClose: () => void }) {
  const [note, setNote] = useState(tasting.note != null ? String(tasting.note).replace('.', ',') : '')
  const [comment, setComment] = useState(tasting.commentaire ?? '')
  const [plat, setPlat] = useState(tasting.plat ?? '')
  const [occasion, setOccasion] = useState(tasting.occasion ?? '')
  const [ressenti, setRessenti] = useState(tasting.ressenti ?? '')
  const [err, setErr] = useState<string | null>(null)
  const save = () => {
    const pn = parseNote(note)
    if (pn.error) { setErr(pn.error); return }
    store.saveTasting({
      ...tasting, note: pn.note, commentaire: comment.trim() || undefined, plat: plat.trim() || undefined,
      occasion: (occasion || undefined) as Tasting['occasion'], ressenti: (ressenti || undefined) as Tasting['ressenti'],
    })
    onClose()
  }
  return (
    <Sheet title="Noter la dégustation" onClose={onClose}>
      <div className="form-grid">
        <Field label="Note sur 5" error={err}><NoteInput value={note} onChange={setNote} /></Field>
        <Field label="Commentaire"><textarea value={comment} onChange={(e) => setComment(e.target.value)} /></Field>
        <Field label="Plat servi"><input type="text" value={plat} onChange={(e) => setPlat(e.target.value)} /></Field>
        <div className="form-grid two">
          <Field label="Occasion"><select value={occasion} onChange={(e) => setOccasion(e.target.value as Tasting['occasion'] & string)}><option value="">Non précisée</option>{OCCASIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
          <Field label="Ressenti sur la maturité"><select value={ressenti} onChange={(e) => setRessenti(e.target.value as Tasting['ressenti'] & string)}><option value="">Non précisé</option>{RESSENTIS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
        </div>
        <button className="btn btn-primary" onClick={save}>Enregistrer</button>
      </div>
    </Sheet>
  )
}
