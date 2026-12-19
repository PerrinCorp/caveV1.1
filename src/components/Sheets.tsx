import { useState } from 'react'
import type { CaveLine, Movement, Tasting } from '../lib/types'
import type { CaveStore } from '../data/store'
import { MOTIFS_ENTREE, MOTIFS_SORTIE, OCCASIONS, RESSENTIS, fmtMillesime, today } from '../lib/wine'
import { useToast } from '../lib/toast'
import { Field, Icon, Sheet } from './ui'

export function NoteInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const n = value === '' ? 3 : Number(value.replace(',', '.'))
  return (
    <div className="note-input">
      <input type="range" min={0} max={5} step={0.1} value={Number.isFinite(n) ? n : 3} onChange={(e) => onChange(e.target.value)} aria-label="Note de 0 à 5" />
      <input type="text" inputMode="decimal" value={value} placeholder="Ex. 4,3" aria-label="Note au clavier"
        onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

const parseNote = (v: string): { note?: number; error?: string } => {
  if (v.trim() === '') return {}
  const n = Math.round(Number(v.replace(',', '.')) * 10) / 10
  if (!Number.isFinite(n) || n < 0 || n > 5) return { error: 'La note va de 0,0 à 5,0.' }
  return { note: n }
}

/** "J'ouvre une bouteille" : validation en un geste, note et commentaire facultatifs. */
export function OpenSheet({ store, line, stock, onClose }: { store: CaveStore; line: CaveLine; stock: number; onClose: () => void }) {
  const toast = useToast()
  const [qty, setQty] = useState(1)
  const [date, setDate] = useState(today())
  const [noter, setNoter] = useState(false)
  const [note, setNote] = useState('')
  const [comment, setComment] = useState('')
  const [plat, setPlat] = useState('')
  const [occasion, setOccasion] = useState('')
  const [ressenti, setRessenti] = useState('')
  const [err, setErr] = useState<string | null>(null)

  const go = () => {
    const pn = parseNote(note)
    if (pn.error) { setErr(pn.error); setNoter(true); return }
    try {
      const r = store.openBottle(line.id, qty, date, {
        note: pn.note, commentaire: comment.trim() || undefined, plat: plat.trim() || undefined,
        occasion: (occasion || undefined) as Tasting['occasion'], ressenti: (ressenti || undefined) as Tasting['ressenti'],
      })
      onClose()
      toast(`${qty} bouteille${qty > 1 ? 's' : ''} ouverte${qty > 1 ? 's' : ''} : ${line.cuvee}.`, { action: { label: 'Annuler', run: () => store.undoMovement(r.movementId) } })
    } catch (e) { setErr((e as Error).message) }
  }

  return (
    <Sheet title="J'ouvre une bouteille" onClose={onClose}>
      <div className="stack">
        <div><div className="display" style={{ fontSize: 20 }}>{line.cuvee}</div><div className="small muted">{line.domaine} · {fmtMillesime(line.millesime)} · {stock} en stock</div></div>
        <div className="stepper">
          <button className="btn btn-line btn-icon" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Moins une bouteille">{Icon.minus}</button>
          <output aria-live="polite">{qty}</output>
          <button className="btn btn-line btn-icon" onClick={() => setQty(Math.min(Math.max(stock, 1), qty + 1))} aria-label="Plus une bouteille">{Icon.plus}</button>
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} aria-label="Date" style={{ marginLeft: 'auto', width: 'auto' }} />
        </div>
        {err && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600, margin: 0 }}>{err}</p>}
        <button className="btn btn-primary btn-block" onClick={go}>Valider l'ouverture</button>
        <button className="btn btn-line btn-block" aria-expanded={noter} onClick={() => setNoter(!noter)}>{noter ? 'Masquer la note' : 'Noter et commenter'}</button>
        {noter && (
          <div className="form-grid">
            <Field label="Note sur 5"><NoteInput value={note} onChange={setNote} /></Field>
            <Field label="Commentaire de dégustation"><textarea value={comment} onChange={(e) => setComment(e.target.value)} /></Field>
            <Field label="Plat servi"><input type="text" value={plat} onChange={(e) => setPlat(e.target.value)} /></Field>
            <div className="form-grid two">
              <Field label="Occasion"><select value={occasion} onChange={(e) => setOccasion(e.target.value)}><option value="">Non précisée</option>{OCCASIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
              <Field label="Ressenti sur la maturité"><select value={ressenti} onChange={(e) => setRessenti(e.target.value)}><option value="">Non précisé</option>{RESSENTIS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
            </div>
          </div>
        )}
      </div>
    </Sheet>
  )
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
  const types = sens === 'entree' ? MOTIFS_ENTREE : sens === 'sortie' ? MOTIFS_SORTIE.filter((m) => m !== 'Consommation') : ['Correction d\'inventaire']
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

export function TastingSheet({ store, tasting, onClose }: { store: CaveStore; tasting: Tasting; onClose: () => void }) {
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
