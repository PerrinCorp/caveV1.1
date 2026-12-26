import { Children, cloneElement, isValidElement, useEffect, useId, useRef, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { CaveLine, Couleur } from '../lib/types'
import { COLOR_PHOTO, Photo } from '../lib/photos'
import { photoVin } from '../lib/regions'
import { COULEURS, STATUTS, couleurLabel, currentYear, estJeune, fmtFormat, fmtMillesime, fmtNote, type Row, type StatutKey } from '../lib/wine'

export const colorCss = (c: Couleur) => COULEURS.find((x) => x.value === c)?.css ?? 'var(--vin-rouge)'

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
export const Icon = {
  home: <svg viewBox="0 0 24 24" {...P}><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></svg>,
  cave: <svg viewBox="0 0 24 24" {...P}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 9h16M4 15h16M9 3v18M15 3v18" /></svg>,
  journal: <svg viewBox="0 0 24 24" {...P}><path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z" /><path d="M6 3v18M10 8h5M10 12h5" /></svg>,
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

export function StatusBadge({ st, label }: { st: StatutKey; label?: string }) {
  const s = STATUTS[st]
  return <span className="badge" style={{ ['--c' as string]: s.css }}>{label ?? s.label}</span>
}

/** Année inconnue, au même endroit et sur une seule ligne que les autres. */
const annee = (y: number | undefined) => y ?? 'À définir'

/**
 * La frise : fenêtre de dégustation du vin, avec l'année en cours repérée. Objet signature de l'application.
 * Même format pour tous les vins : année de début à gauche, année de fin à droite, sur une ligne.
 */
export function Frise({ line, big = false }: { line: Pick<CaveLine, 'debut' | 'fin' | 'apogeeDebut' | 'apogeeFin' | 'couleur'> & Partial<Pick<CaveLine, 'garde'>>; big?: boolean }) {
  const A = currentYear()
  const { debut, fin } = line
  const jeune = estJeune(line)
  const apogee = !jeune && line.apogeeDebut != null && line.apogeeFin != null ? { de: line.apogeeDebut, a: line.apogeeFin } : null
  const lo = Math.min(debut ?? A, A) - 1
  const hi = Math.max(fin ?? (debut ?? A) + 9, A, apogee?.a ?? 0) + 2
  const pct = (y: number) => ((y - lo) / (hi - lo)) * 100
  const label = debut == null
    ? `Période idéale non renseignée${fin != null ? `, à ouvrir avant ${fin}` : ''}. Année en cours : ${A}.`
    : `${jeune ? 'Vin à ouvrir jeune, période' : 'Période'} idéale de ${debut} à ${fin ?? 'sans limite connue'}${apogee ? `, apogée de ${apogee.de} à ${apogee.a}` : ''}. Année en cours : ${A}.`
  return (
    <div className={'frise' + (big ? ' big' : '')} role="img" aria-label={label} style={{ ['--c' as string]: colorCss(line.couleur) }}>
      <div className="frise-rail">
        <div className="frise-track">
          {debut != null && <div className={'frise-band' + (fin == null ? ' open' : '')} style={{ left: `${pct(debut)}%`, width: `${(fin == null ? 100 : pct(fin + 1)) - pct(debut)}%` }} />}
          {debut != null && apogee && <div className="frise-peak" style={{ left: `${pct(apogee.de)}%`, width: `${pct(apogee.a + 1) - pct(apogee.de)}%` }} />}
        </div>
        <div className="frise-now" style={{ left: `calc(${pct(A + 0.5)}% - 1.5px)` }} />
      </div>
      <div className="frise-years num">
        <span>{annee(debut)}</span>
        {apogee && big && <span>Apogée {apogee.de} à {apogee.a}</span>}
        <span>{annee(fin)}</span>
      </div>
    </div>
  )
}

/** Image d'un vin : son étiquette si elle existe, sinon la photo de son cru ou de sa région, sinon un verre de sa couleur. */
export function WineVisual({ line, sizes = '(min-width: 1000px) 20vw, 50vw', paysage = true }: { line: Pick<CaveLine, 'photo' | 'couleur' | 'cuvee' | 'region' | 'appellation' | 'pays'>; sizes?: string; paysage?: boolean }) {
  const p = photoVin(line)
  const lieu = paysage && p.niveau !== 'neutre'
  return (
    <div className={'wine-visual' + (line.photo ? '' : ' default')} style={{ ['--c' as string]: colorCss(line.couleur) }}>
      {line.photo
        ? <img src={line.photo} alt={`Étiquette de ${line.cuvee}`} loading="lazy" />
        : <Photo k={lieu ? p.photo : COLOR_PHOTO[line.couleur]} alt={lieu ? `Vignoble, ${p.nom}` : 'Verre de vin'} sizes={sizes} />}
    </div>
  )
}

/** Bouton « J'ouvre » : un clic, une bouteille. Reste focalisable pendant l'enregistrement. */
export function BoutonOuvrir({ row, onOpen, busy, className = 'btn btn-line', children = 'J\'ouvre' }: { row: Row; onOpen: (lineId: string) => void; busy: boolean; className?: string; children?: ReactNode }) {
  return (
    <button className={className} disabled={row.qty <= 0} aria-disabled={busy || undefined} aria-busy={busy || undefined}
      onClick={() => { if (!busy) onOpen(row.line.id) }} aria-label={`J'ouvre une bouteille de ${row.line.cuvee}`}>{children}</button>
  )
}

/**
 * Carte de vin, la seule de la grille. Chaque zone a une hauteur fixe (voir .wine-body) : photo, nom (2 lignes),
 * producteur et millésime (2 lignes), badge, frise et années, note, bouton. Un texte trop long est coupé par « … » ;
 * le texte complet reste dans le lien (lecteurs d'écran), au survol et sur la fiche.
 */
export function WineCard({ row, to, onOpen, busy }: { row: Row; to: string; onOpen: (lineId: string) => void; busy: boolean }) {
  const { line: l, qty, st, note } = row
  const format = l.formatCl !== 75 ? fmtFormat(l.formatCl) : ''
  const complet = [l.cuvee, l.domaine, fmtMillesime(l.millesime), format].filter(Boolean).join(', ')
  return (
    <article className={'wine' + (qty <= 0 ? ' out' : '')} style={{ ['--c' as string]: colorCss(l.couleur) }}>
      <Link to={to} className="wine-link" title={complet} aria-label={`${complet}. ${couleurLabel(l.couleur)}. ${STATUTS[st].label}. ${qty} bouteille${qty > 1 ? 's' : ''}. ${note == null ? 'Pas encore noté' : `Note ${fmtNote(note)} sur 5`}.`}>
        <div className="wine-top">
          <WineVisual line={l} />
          <span className="wine-qty">{qty}</span>
          {l.origine === 'conseiller' && <span className="wine-by">Conseiller</span>}
          <span className="wine-type"><span className="dot" style={{ background: colorCss(l.couleur) }} />{couleurLabel(l.couleur)}</span>
        </div>
        <div className="wine-body">
          <div className="wine-name">{l.cuvee}</div>
          <div className="wine-sub"><span>{l.domaine}</span><b className="num">{fmtMillesime(l.millesime)}{format && ` · ${format}`}</b></div>
          <div className="wine-badge"><StatusBadge st={st} /></div>
          <Frise line={l} />
          <div className="wine-note">{note == null ? 'Pas encore noté' : `Note ${fmtNote(note)} sur 5`}</div>
        </div>
      </Link>
      <div className="wine-actions"><BoutonOuvrir row={row} onOpen={onOpen} busy={busy} className="btn btn-line wine-open" /></div>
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
