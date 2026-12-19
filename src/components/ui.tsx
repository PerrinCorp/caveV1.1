import { Children, cloneElement, isValidElement, useEffect, useId, useRef, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { CaveLine, Couleur } from '../lib/types'
import { Photo, winePhoto } from '../lib/photos'
import { COULEURS, STATUTS, currentYear, estJeune, fmtFormat, fmtMillesime, fmtNote, type Row, type StatutKey } from '../lib/wine'

export const colorCss = (c: Couleur) => COULEURS.find((x) => x.value === c)?.css ?? 'var(--vin-rouge)'

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
export const Icon = {
  home: <svg viewBox="0 0 24 24" {...P}><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>,
  cave: <svg viewBox="0 0 24 24" {...P}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 9h16M4 15h16M9 3v18M15 3v18" /></svg>,
  journal: <svg viewBox="0 0 24 24" {...P}><path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z" /><path d="M6 3v18M10 8h5M10 12h5" /></svg>,
  soiree: <svg viewBox="0 0 24 24" {...P}><path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v8M8 21h8" /></svg>,
  profil: <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>,
  bottle: <svg viewBox="0 0 24 24" {...P}><path d="M10 2h4v5c0 1.5 3 3 3 6v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-7c0-3 3-4.5 3-6z" /><path d="M7 14h10" /></svg>,
  plus: <svg viewBox="0 0 24 24" {...P}><path d="M12 5v14M5 12h14" /></svg>,
  minus: <svg viewBox="0 0 24 24" {...P}><path d="M5 12h14" /></svg>,
  search: <svg viewBox="0 0 24 24" {...P}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>,
  back: <svg viewBox="0 0 24 24" {...P}><path d="M15 5l-7 7 7 7" /></svg>,
  menu: <svg viewBox="0 0 24 24" {...P}><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  star: <svg viewBox="0 0 24 24" {...P}><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z" /></svg>,
  close: <svg viewBox="0 0 24 24" {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  edit: <svg viewBox="0 0 24 24" {...P}><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>,
}

/** Barème des notes sur 5 : la couleur double le chiffre, jamais seule (le libellé est lu et visible au survol). */
export const NOTE_BANDS = [
  { min: 4.5, label: 'Exceptionnel', css: 'var(--st-apogee)' },
  { min: 4, label: 'Très bon', css: 'var(--st-pret)' },
  { min: 3, label: 'Correct', css: 'var(--st-rapidement)' },
  { min: 0, label: 'Décevant', css: 'var(--st-urgence)' },
] as const
export const noteBand = (n: number) => NOTE_BANDS.find((b) => n >= b.min)!

export function NoteBadge({ note }: { note: number | null | undefined }) {
  if (note == null) return <span className="xs muted">Non noté</span>
  const b = noteBand(note)
  return <span className="note-badge num" style={{ ['--c' as string]: b.css }} title={b.label} aria-label={`Note ${fmtNote(note)} sur 5, ${b.label.toLowerCase()}`}>{fmtNote(note)}</span>
}

export function NoteLegend() {
  return (
    <div className="note-legend xs" aria-hidden="true">
      <span className="muted">Notes :</span>
      {[...NOTE_BANDS].reverse().map((b, i, all) => (
        <span key={b.label} className="note-badge" style={{ ['--c' as string]: b.css }}>
          {b.label} {b.min === 0 ? `< ${fmtNote(all[1].min)}` : `≥ ${fmtNote(b.min)}`}
        </span>
      ))}
    </div>
  )
}

export function StatusBadge({ st }: { st: StatutKey }) {
  const s = STATUTS[st]
  return <span className="badge" style={{ ['--c' as string]: s.css }}>{s.label}</span>
}

/** La frise : fenêtre de dégustation du vin, avec l'année en cours repérée. Objet signature de l'application. */
export function Frise({ line, big = false }: { line: Pick<CaveLine, 'debut' | 'fin' | 'apogeeDebut' | 'apogeeFin' | 'couleur'> & Partial<Pick<CaveLine, 'garde'>>; big?: boolean }) {
  const A = currentYear()
  if (line.debut == null) {
    return <div className="xs muted">Période idéale non renseignée</div>
  }
  if (estJeune(line) && line.fin != null) return <FriseJeune line={line} big={big} />
  const open = line.fin == null
  const lo = Math.min(line.debut, A) - 1
  const hi = Math.max(line.fin ?? line.debut + 9, A, line.apogeeFin ?? 0) + 2
  const pct = (y: number) => ((y - lo) / (hi - lo)) * 100
  const start = pct(line.debut)
  const end = open ? 100 : pct(line.fin! + 1)
  const label = `Période idéale de ${line.debut} à ${open ? 'sans limite connue' : line.fin}${line.apogeeDebut != null ? `, apogée de ${line.apogeeDebut} à ${line.apogeeFin}` : ''}. Année en cours : ${A}.`
  return (
    <div className={'frise' + (big ? ' big' : '')} role="img" aria-label={label} style={{ ['--c' as string]: colorCss(line.couleur) }}>
      <div className="frise-rail">
      <div className="frise-track">
        <div className={'frise-band' + (open ? ' open' : '')} style={{ left: `${start}%`, width: `${end - start}%` }} />
        {line.apogeeDebut != null && line.apogeeFin != null && (
          <div className="frise-peak" style={{ left: `${pct(line.apogeeDebut)}%`, width: `${pct(line.apogeeFin + 1) - pct(line.apogeeDebut)}%` }} />
        )}
      </div>
      <div className="frise-now" style={{ left: `calc(${pct(A + 0.5)}% - 1.5px)` }} />
      </div>
      <div className="frise-years num">
        <span>{line.debut}</span>
        {line.apogeeDebut != null && big && <span>Apogée {line.apogeeDebut} à {line.apogeeFin}</span>}
        <span>{open ? 'ouverte' : line.fin}</span>
      </div>
    </div>
  )
}

/** Vin à boire jeune : pas de zone d'apogée, une limite. */
function FriseJeune({ line, big }: { line: Pick<CaveLine, 'debut' | 'fin' | 'couleur'>; big: boolean }) {
  const A = currentYear()
  const debut = line.debut!, fin = line.fin!
  const lo = Math.min(debut, A) - 1
  const hi = Math.max(fin, A) + 2
  const pct = (y: number) => ((y - lo) / (hi - lo)) * 100
  const label = `À boire jeune, de ${debut} à ${fin}. À boire avant ${fin}. Année en cours : ${A}.`
  return (
    <div className={'frise jeune' + (big ? ' big' : '')} role="img" aria-label={label} style={{ ['--c' as string]: colorCss(line.couleur) }}>
      <div className="frise-rail">
        <div className="frise-track">
          <div className="frise-band" style={{ left: `${pct(debut)}%`, width: `${pct(fin + 1) - pct(debut)}%` }} />
        </div>
        <div className="frise-now" style={{ left: `calc(${pct(A + 0.5)}% - 1.5px)` }} />
      </div>
      <div className="frise-years num">
        <span>{debut}</span>
        <span>À boire avant {fin}</span>
      </div>
    </div>
  )
}

export function WineVisual({ line, sizes = '(min-width: 1000px) 20vw, 50vw' }: { line: Pick<CaveLine, 'id' | 'photo' | 'couleur' | 'cuvee'>; sizes?: string }) {
  return (
    <div className={'wine-visual' + (line.photo ? '' : ' default')} style={{ ['--c' as string]: colorCss(line.couleur) }}>
      {line.photo
        ? <img src={line.photo} alt={`Étiquette de ${line.cuvee}`} loading="lazy" />
        : <Photo k={winePhoto(line.couleur, line.id)} sizes={sizes} />}
    </div>
  )
}

export function WineCard({ row, to, onOpen }: { row: Row; to: string; onOpen: (r: Row) => void }) {
  const { line: l, qty, st, note } = row
  return (
    <article className={'wine' + (qty <= 0 ? ' out' : '')}>
      <Link to={to} className="wine-link" aria-label={`${l.cuvee}, ${l.domaine}, ${fmtMillesime(l.millesime)}`}>
        <div style={{ position: 'relative' }}>
          <WineVisual line={l} />
          <span className="wine-qty" aria-label={`${qty} bouteille${qty > 1 ? 's' : ''}`}>{qty}</span>
          {l.origine === 'conseiller' && <span className="wine-by">Conseiller</span>}
        </div>
        <div className="wine-body">
          <div className="wine-name">{l.cuvee}</div>
          <div className="wine-sub"><span className="dot" style={{ background: colorCss(l.couleur), marginRight: 6, verticalAlign: 'baseline' }} aria-hidden="true" />{l.domaine} · {fmtMillesime(l.millesime)}{l.formatCl !== 75 ? ` · ${fmtFormat(l.formatCl)}` : ''}</div>
          <div><StatusBadge st={st} /></div>
          <Frise line={l} />
          <div className="wine-sub">{note == null ? 'Pas encore noté' : `Note ${fmtNote(note)} sur 5`}</div>
        </div>
      </Link>
      <div className="wine-actions">
        <button className="btn btn-line wine-open" disabled={qty <= 0} onClick={() => onOpen(row)} aria-label={`J'ouvre une bouteille de ${l.cuvee}`}>
          {Icon.minus} J'ouvre
        </button>
      </div>
    </article>
  )
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div style={{ color: 'var(--text-2)', width: 40, height: 40 }}>{Icon.bottle}</div>
      <h2 style={{ marginBottom: 0 }}>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

let openSheets = 0

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    // À l'ouverture : focus dans la feuille, page derrière inactive. À la fermeture : focus rendu au déclencheur.
    const trigger = document.activeElement as HTMLElement | null
    const root = document.getElementById('root')
    openSheets++
    root?.setAttribute('inert', '')
    const first = ref.current?.querySelector<HTMLElement>('input, select, textarea, button:not([aria-label="Fermer"]), [href]')
    ;(first ?? ref.current)?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); closeRef.current() } }
    const el = ref.current
    el?.addEventListener('keydown', onKey)
    return () => {
      el?.removeEventListener('keydown', onKey)
      if (--openSheets === 0) root?.removeAttribute('inert')
      if (trigger && trigger.isConnected && !(trigger as HTMLButtonElement).disabled) trigger.focus()
      else document.getElementById('contenu')?.focus()
    }
  }, [])
  return createPortal(
    <div className="sheet-wrap" onClick={onClose}>
      <div ref={ref} tabIndex={-1} className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="row-between" style={{ marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button className="btn btn-quiet btn-icon" onClick={onClose} aria-label="Fermer">{Icon.close}</button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string | null; children: ReactNode }) {
  const id = useId()
  const kids = Children.toArray(children)
  const idx = kids.findIndex((k) => isValidElement(k) && typeof k.type === 'string' && ['input', 'select', 'textarea'].includes(k.type))
  const describedBy = [hint && !error ? id + '-h' : '', error ? id + '-e' : ''].filter(Boolean).join(' ') || undefined
  const content = kids.map((k, i) =>
    i === idx ? cloneElement(k as ReactElement<Record<string, unknown>>, { id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined }) : k)
  return (
    <div className="field">
      {idx >= 0 ? <label htmlFor={id}>{label}</label> : <span className="label">{label}</span>}
      {content}
      {hint && !error && <span className="hint" id={id + '-h'}>{hint}</span>}
      {error && <span className="err" id={id + '-e'} role="alert">{error}</span>}
    </div>
  )
}

export function Loading() {
  return <div className="stack" aria-busy="true" aria-label="Chargement"><div className="skeleton" /><div className="skeleton" /></div>
}
