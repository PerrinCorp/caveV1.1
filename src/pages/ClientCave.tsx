import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BoutonOuvrir, Empty, Field, Frise, Icon, Loading, NoteBadge, NoteLegend, Sheet, StatusBadge, WineCard, WineVisual, colorCss } from '../components/ui'
import { MovementSheet, TastingSheet, type DegustationANoter } from '../components/Sheets'
import { WineForm } from '../components/WineForm'
import { AvecBienServir, BienServirVin } from '../components/BienServir'
import { CASE_CARAFE } from '../content/service'
import { DemandeVinsButton } from '../components/WineRequests'
import { Photo } from '../lib/photos'
import { photoVin } from '../lib/regions'
import { useOuvrir } from '../lib/ouvrir'
import { useCaveCtx } from '../lib/cavectx'
import { useToast } from '../lib/toast'
import type { CaveLine } from '../lib/types'
import {
  ACCORDS, COULEURS, FORMATS, STADES, STATUTS, TYPES, anneeDepart, plural, stade, ansJeune, couleurLabel, estJeune, fmtDate, fmtEuro, fmtFormat, fmtMillesime, fmtNote, periodeJeune, rows,
  type Row, type StatutKey,
} from '../lib/wine'

type Tri = 'nom' | 'domaine' | 'millesime' | 'quantite' | 'ajout' | 'urgence' | 'prix' | 'note'
const TRIS: [Tri, string][] = [['urgence', 'Urgence'], ['nom', 'Nom'], ['domaine', 'Domaine'], ['millesime', 'Millésime'], ['quantite', 'Quantité'], ['ajout', 'Date d\'ajout'], ['prix', 'Prix'], ['note', 'Note']]

interface Filters {
  q: string; couleur: string[]; type: string[]; region: string[]; appellation: string[]; cepage: string[]; statut: string[]; accord: string[]
  emplacement: string[]; format: string[]; mMin: string; mMax: string; prixMax: string; noteMin: string; favoris: boolean; origine: string; epuises: boolean
}
const multi = (sp: URLSearchParams, k: string) => sp.get(k)?.split('|').filter(Boolean) ?? []
const readFilters = (sp: URLSearchParams): Filters => ({
  q: sp.get('q') ?? '', couleur: multi(sp, 'couleur'), type: multi(sp, 'type'), region: multi(sp, 'region'), appellation: multi(sp, 'appellation'),
  cepage: multi(sp, 'cepage'), statut: multi(sp, 'statut'), accord: multi(sp, 'accord'), emplacement: multi(sp, 'emplacement'), format: multi(sp, 'format'),
  mMin: sp.get('mMin') ?? '', mMax: sp.get('mMax') ?? '', prixMax: sp.get('prixMax') ?? '', noteMin: sp.get('noteMin') ?? '',
  favoris: sp.get('favoris') === '1', origine: sp.get('origine') ?? '', epuises: sp.get('epuises') === '1',
})

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

function applyFilters(all: Row[], f: Filters, comments: { lineId: string; texte: string }[]) {
  const q = norm(f.q.trim())
  return all.filter(({ line: l, qty, st, note }) => {
    if (!f.epuises && qty <= 0) return false
    if (q) {
      const hay = norm([l.cuvee, l.domaine, l.appellation, l.region, l.cepages.join(' '), comments.filter((c) => c.lineId === l.id).map((c) => c.texte).join(' ')].join(' '))
      if (!hay.includes(q)) return false
    }
    if (f.couleur.length && !f.couleur.includes(l.couleur)) return false
    if (f.type.length && !f.type.includes(l.type)) return false
    if (f.region.length && !f.region.includes(l.region ?? '')) return false
    if (f.appellation.length && !f.appellation.includes(l.appellation ?? '')) return false
    if (f.cepage.length && !l.cepages.some((c) => f.cepage.includes(c))) return false
    if (f.statut.length && !f.statut.includes(st)) return false
    if (f.accord.length && !l.accords.some((a) => f.accord.includes(a))) return false
    if (f.emplacement.length && !f.emplacement.includes(l.emplacement ?? '')) return false
    if (f.format.length && !f.format.includes(String(l.formatCl))) return false
    if (f.mMin && (l.millesime ?? 0) < Number(f.mMin)) return false
    if (f.mMax && (l.millesime ?? 9999) > Number(f.mMax)) return false
    if (f.prixMax && (l.prix ?? Infinity) > Number(f.prixMax.replace(',', '.'))) return false
    if (f.noteMin && (note ?? -1) < Number(f.noteMin.replace(',', '.'))) return false
    if (f.favoris && !l.favori) return false
    if (f.origine && l.origine !== f.origine) return false
    return true
  })
}

const sorters: Record<Tri, (a: Row, b: Row) => number> = {
  urgence: (a, b) => STATUTS[a.st].rank - STATUTS[b.st].rank || (a.line.fin ?? 9999) - (b.line.fin ?? 9999),
  nom: (a, b) => a.line.cuvee.localeCompare(b.line.cuvee, 'fr'),
  domaine: (a, b) => a.line.domaine.localeCompare(b.line.domaine, 'fr'),
  millesime: (a, b) => (a.line.millesime ?? 0) - (b.line.millesime ?? 0),
  quantite: (a, b) => b.qty - a.qty,
  ajout: (a, b) => b.line.creeLe.localeCompare(a.line.creeLe),
  prix: (a, b) => (b.line.prix ?? -1) - (a.line.prix ?? -1),
  note: (a, b) => (b.note ?? -1) - (a.note ?? -1),
}

function OptionGroup({ label, name, options, value, onChange }: { label: string; name: string; options: { value: string; label: string }[]; value: string[]; onChange: (v: string[]) => void }) {
  if (!options.length) return null
  return (
    <div className="field">
      <span className="label" id={`og-${name}`}>{label}</span>
      <div className="seg" role="group" aria-labelledby={`og-${name}`}>
        {options.map((o) => {
          const on = value.includes(o.value)
          return <button key={o.value} className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o.value) : [...value, o.value])}>{o.label}</button>
        })}
      </div>
    </div>
  )
}

/** Info-bulle d'un carré : statut et fenêtre de dégustation. */
function bulle(r: Row) {
  const l = r.line
  const periode = l.debut == null ? 'période idéale non renseignée'
    : estJeune(l) && l.fin != null ? `à boire avant ${l.fin}`
    : `période idéale de ${l.debut} à ${l.fin ?? 'sans limite connue'}${l.apogeeDebut != null ? `, apogée de ${l.apogeeDebut} à ${l.apogeeFin}` : ''}`
  return `${l.cuvee}, ${l.domaine}, ${fmtMillesime(l.millesime)} : ${STATUTS[r.st].label}, ${periode}`
}

/**
 * Vue « Carré » : la cave vue de face, un carré par bouteille, rangée par stade d'évolution.
 * Sur téléphone, les carrés d'une même référence sont regroupés en un seul carré avec un nombre (cible de 48 px).
 */
function VueCarre({ list, base }: { list: Row[]; base: string }) {
  const blocs = STADES.map((s) => ({ ...s, rows: list.filter((r) => r.qty > 0 && stade(r.st) === s.key) }))
    .filter((b) => b.rows.length > 0)
  if (!blocs.length) return <Empty title="Aucune bouteille en cave">Les vins épuisés n'apparaissent pas dans la vue Carré.</Empty>
  return (
    <div className="carre stack-lg">
      {blocs.map((b) => {
        const n = b.rows.reduce((s, r) => s + r.qty, 0)
        return (
          <section key={b.key} className={'carre-bloc stade-' + b.key} aria-labelledby={'st-' + b.key}>
            <div className="row-between">
              <h2 id={'st-' + b.key} style={{ margin: 0 }}>{b.label} <span className="muted small num">{plural(n, 'bouteille')}</span></h2>
              {b.key === 'non_renseigne' && <Link to={`${base}/vin/${b.rows[0].line.id}?modifier=1`} className="small">Compléter la période idéale</Link>}
            </div>
            {b.key === 'non_renseigne' && <p className="xs muted" style={{ margin: 0 }}>Touchez un carré pour ouvrir la fiche, puis Modifier pour renseigner la période idéale.</p>}
            <ul className="casier" role="list">
              {b.rows.map((r) => (
                <li key={r.line.id}>
                  <Link to={`${base}/vin/${r.line.id}${b.key === 'non_renseigne' ? '?modifier=1' : ''}`} className="casier-ref" title={bulle(r)}
                    aria-label={`${r.line.cuvee}, ${r.line.domaine}, ${fmtMillesime(r.line.millesime)}, ${plural(r.qty, 'bouteille')}. Stade : ${b.label}, ${STATUTS[r.st].label}.`}
                    style={{ ['--c' as string]: colorCss(r.line.couleur) }}>
                    <span className="casier-unites" aria-hidden="true">{Array.from({ length: r.qty }, (_, i) => <i key={i} className={'sq ' + r.line.couleur} />)}</span>
                    <span className={'sq groupe ' + r.line.couleur} aria-hidden="true"><b className="num">{r.qty}</b></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <div className="legend" aria-hidden="true">{COULEURS.map((c) => <span key={c.value}><i className={'sq mini ' + c.value} style={{ ['--c' as string]: c.css }} />{c.label}</span>)}</div>
    </div>
  )
}

export function Catalogue({ base, title = 'Ma cave' }: { base: string; title?: string }) {
  const { state } = useCaveCtx()
  const { ouvrir, enCours } = useOuvrir()
  const [sp, setSp] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const f = readFilters(sp)
  const tri = (sp.get('tri') as Tri) || 'urgence'
  const vue = sp.get('vue') === 'carre' ? 'carre' : 'liste'
  const keep = { ...(tri !== 'urgence' ? { tri } : {}), ...(vue === 'carre' ? { vue } : {}) }
  const all = useMemo(() => rows(state.data), [state.data])

  const set = (patch: Record<string, string | string[] | boolean | null>) => {
    const n = new URLSearchParams(sp)
    for (const [k, v] of Object.entries(patch)) {
      const s = Array.isArray(v) ? v.join('|') : v === true ? '1' : v === false || v == null ? '' : v
      if (s) n.set(k, s); else n.delete(k)
    }
    setSp(n, { replace: true })
  }

  // Retour au catalogue : la position de défilement est conservée avec la recherche, les filtres et le tri
  const key = 'scroll:' + base + sp.toString()
  const restored = useRef(false)
  useEffect(() => {
    if (!state.loading && !restored.current) {
      restored.current = true
      const y = Number(sessionStorage.getItem('scroll-last:' + base) || 0)
      if (y) requestAnimationFrame(() => window.scrollTo(0, y))
    }
  }, [state.loading, base])
  useEffect(() => {
    const h = () => sessionStorage.setItem('scroll-last:' + base, String(window.scrollY))
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [base, key])

  const list = useMemo(() => applyFilters(all, f, state.data.comments).sort(sorters[tri]), [all, sp.toString(), state.data.comments, tri]) // eslint-disable-line react-hooks/exhaustive-deps
  const nb = list.reduce((s, r) => s + Math.max(0, r.qty), 0)

  const uniq = (get: (r: Row) => string | undefined | null) => [...new Set(all.map(get).filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, 'fr')).map((v) => ({ value: v, label: v }))
  const cepages = [...new Set(all.flatMap((r) => r.line.cepages))].sort().map((v) => ({ value: v, label: v }))

  const chips: { label: string; clear: () => void }[] = []
  f.couleur.forEach((v) => chips.push({ label: couleurLabel(v as never), clear: () => set({ couleur: f.couleur.filter((x) => x !== v) }) }))
  f.statut.forEach((v) => chips.push({ label: STATUTS[v as StatutKey].label, clear: () => set({ statut: f.statut.filter((x) => x !== v) }) }))
  ;(['type', 'region', 'appellation', 'cepage', 'accord', 'emplacement'] as const).forEach((k) => f[k].forEach((v) => chips.push({ label: v, clear: () => set({ [k]: f[k].filter((x) => x !== v) }) })))
  f.format.forEach((v) => chips.push({ label: fmtFormat(Number(v)), clear: () => set({ format: f.format.filter((x) => x !== v) }) }))
  if (f.mMin) chips.push({ label: `Dès ${f.mMin}`, clear: () => set({ mMin: null }) })
  if (f.mMax) chips.push({ label: `Jusqu'à ${f.mMax}`, clear: () => set({ mMax: null }) })
  if (f.prixMax) chips.push({ label: `Moins de ${f.prixMax} euros`, clear: () => set({ prixMax: null }) })
  if (f.noteMin) chips.push({ label: `Note ${f.noteMin} ou plus`, clear: () => set({ noteMin: null }) })
  if (f.favoris) chips.push({ label: 'Favoris', clear: () => set({ favoris: false }) })
  if (f.origine) chips.push({ label: f.origine === 'conseiller' ? 'Saisis par le conseiller' : 'Saisis par moi', clear: () => set({ origine: null }) })
  if (f.epuises) chips.push({ label: 'Épuisés inclus', clear: () => set({ epuises: false }) })

  if (state.loading && !all.length) return <Loading />

  return (
    <AvecBienServir>
    <div className="stack">
      <div className="row-between">
        <h1 style={{ margin: 0 }}>{title}</h1>
        <div className="row"><DemandeVinsButton /><Link to={`${base}/ajouter`} className="btn btn-primary btn-sm">{Icon.plus} Ajouter un vin</Link></div>
      </div>
      <div className="searchbar">
        <input type="search" value={f.q} placeholder="Rechercher un vin" aria-label="Rechercher dans la cave (nom, domaine, appellation, cépage, commentaire)" title="Nom, domaine, appellation, cépage ou commentaire" onChange={(e) => set({ q: e.target.value })} />
        <button className="btn btn-line" onClick={() => setShowFilters(true)}>Filtres{chips.length ? ` (${chips.length})` : ''}</button>
      </div>
      <div className="row-between">
        <span className="small muted num" aria-live="polite">{nb} bouteille{nb > 1 ? 's' : ''} · {list.length} référence{list.length > 1 ? 's' : ''}</span>
        <div className="seg vue-toggle" role="group" aria-label="Affichage">
          <button className={'chip' + (vue === 'liste' ? ' on' : '')} aria-pressed={vue === 'liste'} onClick={() => set({ vue: null })}>Liste</button>
          <button className={'chip' + (vue === 'carre' ? ' on' : '')} aria-pressed={vue === 'carre'} onClick={() => set({ vue: 'carre' })}>Carré</button>
        </div>
        <label className="row small" style={{ gap: 6 }}>Trier par
          <select value={tri} onChange={(e) => set({ tri: e.target.value })} style={{ width: 'auto', minHeight: 40 }}>{TRIS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
      </div>
      {chips.length > 0 && (
        <div className="chips">
          {chips.map((c, i) => <button key={i} className="chip on" onClick={c.clear} aria-label={`Retirer le filtre ${c.label}`}>{c.label} <span className="x" aria-hidden="true">×</span></button>)}
          <button className="btn btn-quiet btn-sm" onClick={() => setSp(keep, { replace: true })}>Réinitialiser</button>
        </div>
      )}
      {list.length === 0 ? (
        all.length === 0
          ? <Empty title="Votre cave est vide" action={<Link to={`${base}/ajouter`} className="btn btn-primary">Ajouter votre premier vin</Link>}>Ajoutez une bouteille pour suivre sa période idéale et la noter quand vous l'ouvrez.</Empty>
          : <Empty title="Aucun vin ne correspond" action={<button className="btn btn-line" onClick={() => setSp(keep, { replace: true })}>Réinitialiser les filtres</button>}>Essayez de retirer un filtre.</Empty>
      ) : vue === 'carre' ? <VueCarre list={list} base={base} /> : (
        <div className="cave-grid">
          {list.map((r) => <WineCard key={r.line.id} row={r} to={`${base}/vin/${r.line.id}`} onOpen={ouvrir} busy={enCours.has(r.line.id)} />)}
        </div>
      )}

      {showFilters && (
        <Sheet title="Filtres" onClose={() => setShowFilters(false)}>
          <div className="filters">
            <OptionGroup label="Couleur" name="couleur" options={COULEURS.map((c) => ({ value: c.value, label: c.label }))} value={f.couleur} onChange={(v) => set({ couleur: v })} />
            <OptionGroup label="Statut de dégustation" name="statut" options={(Object.keys(STATUTS) as StatutKey[]).filter((k) => k !== 'epuisee').map((k) => ({ value: k, label: STATUTS[k].label }))} value={f.statut} onChange={(v) => set({ statut: v })} />
            <OptionGroup label="Type" name="type" options={TYPES} value={f.type} onChange={(v) => set({ type: v })} />
            <OptionGroup label="Région" name="region" options={uniq((r) => r.line.region)} value={f.region} onChange={(v) => set({ region: v })} />
            <OptionGroup label="Appellation" name="appellation" options={uniq((r) => r.line.appellation)} value={f.appellation} onChange={(v) => set({ appellation: v })} />
            <OptionGroup label="Cépage" name="cepage" options={cepages} value={f.cepage} onChange={(v) => set({ cepage: v })} />
            <OptionGroup label="Accord" name="accord" options={ACCORDS.map((a) => ({ value: a, label: a }))} value={f.accord} onChange={(v) => set({ accord: v })} />
            <OptionGroup label="Emplacement" name="emplacement" options={uniq((r) => r.line.emplacement)} value={f.emplacement} onChange={(v) => set({ emplacement: v })} />
            <OptionGroup label="Format" name="format" options={FORMATS.map((x) => ({ value: String(x.cl), label: fmtFormat(x.cl) }))} value={f.format} onChange={(v) => set({ format: v })} />
            <div className="form-grid two">
              <Field label="Millésime à partir de"><input type="number" inputMode="numeric" value={f.mMin} onChange={(e) => set({ mMin: e.target.value })} /></Field>
              <Field label="Millésime jusqu'à"><input type="number" inputMode="numeric" value={f.mMax} onChange={(e) => set({ mMax: e.target.value })} /></Field>
              <Field label="Prix maximum (euros)"><input type="text" inputMode="decimal" value={f.prixMax} onChange={(e) => set({ prixMax: e.target.value })} /></Field>
              <Field label="Note minimale"><input type="text" inputMode="decimal" value={f.noteMin} onChange={(e) => set({ noteMin: e.target.value })} /></Field>
            </div>
            <Field label="Origine de la saisie">
              <select value={f.origine} onChange={(e) => set({ origine: e.target.value })}><option value="">Toutes</option><option value="client">Saisis par le client</option><option value="conseiller">Saisis par le conseiller</option></select>
            </Field>
            <label className="check"><input type="checkbox" checked={f.favoris} onChange={(e) => set({ favoris: e.target.checked })} /> Favoris seulement</label>
            <label className="check"><input type="checkbox" checked={f.epuises} onChange={(e) => set({ epuises: e.target.checked })} /> Afficher aussi les vins épuisés</label>
            <button className="btn btn-primary" onClick={() => setShowFilters(false)}>Voir {list.length} référence{list.length > 1 ? 's' : ''}</button>
          </div>
        </Sheet>
      )}
    </div>
    </AvecBienServir>
  )
}

export function AddWine({ base }: { base: string }) {
  const { store } = useCaveCtx()
  const nav = useNavigate()
  const toast = useToast()
  const [dup, setDup] = useState<{ line: CaveLine; input: Parameters<typeof store.addLine>[0]; q: number } | null>(null)

  return (
    <div className="stack">
      <Link to={`${base}/catalogue`} className="row small">{Icon.back} Retour à la cave</Link>
      <h1>Ajouter un vin</h1>
      <p className="muted small">Cinq champs suffisent : domaine, nom, millésime, couleur, quantité. Le reste peut venir plus tard.</p>
      <WineForm submitLabel="Ajouter à ma cave" onCancel={() => nav(`${base}/catalogue`)}
        onSubmit={(input, q) => {
          const existing = store.findDuplicate(input)
          if (existing) { setDup({ line: existing, input, q }); return }
          store.addLine(input, q)
          toast('Vin ajouté à la cave.')
          nav(`${base}/catalogue`)
        }} />
      {dup && (
        <Sheet title="Ce vin est déjà dans la cave" onClose={() => setDup(null)}>
          <div className="stack">
            <p>{dup.line.cuvee}, {fmtMillesime(dup.line.millesime)}, {fmtFormat(dup.line.formatCl)} existe déjà. Ajouter {dup.q} bouteille{dup.q > 1 ? 's' : ''} à cette fiche ?</p>
            <button className="btn btn-primary btn-block" onClick={() => { store.addMovement(dup.line.id, { sens: 'entree', type: 'Achat', qty: dup.q }); toast('Bouteilles ajoutées à la fiche existante.'); nav(`${base}/vin/${dup.line.id}`) }}>Ajouter à la fiche existante</button>
            <button className="btn btn-line btn-block" onClick={() => setDup(null)}>Modifier ma saisie</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

export function WineDetail({ base }: { base: string }) {
  const { lineId } = useParams()
  const { store, state } = useCaveCtx()
  const nav = useNavigate()
  const toast = useToast()
  const [sp, setSp] = useSearchParams()
  const [mode, setModeRaw] = useState<null | 'move' | 'edit' | 'dup' | 'del'>(sp.get('modifier') === '1' ? 'edit' : null)
  const setMode = (m: typeof mode) => { setModeRaw(m); if (!m && sp.has('modifier')) setSp({}, { replace: true }) }
  const [editT, setEditT] = useState<DegustationANoter | null>(null)
  const { ouvrir, enCours } = useOuvrir()
  const [comment, setComment] = useState('')
  const row = useMemo(() => rows(state.data).find((r) => r.line.id === lineId), [state.data, lineId])

  if (state.loading && !row) return <Loading />
  if (!row) return <Empty title="Ce vin est introuvable" action={<Link to={`${base}/catalogue`} className="btn btn-primary">Retour à la cave</Link>} />
  const { line: l, qty, st, note, nNotes } = row
  const d = state.data
  const tastings = d.tastings.filter((t) => t.lineId === l.id).sort((a, b) => b.notedAt.localeCompare(a.notedAt))
  const moves = d.movements.filter((m) => m.lineId === l.id && !m.supprimeLe).sort((a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe))
  const comments = d.comments.filter((c) => c.lineId === l.id).sort((a, b) => a.date.localeCompare(b.date))
  const mine = (auteur: string) => auteur === store.session.id
  const pr = photoVin(l)
  // Bouteilles ouvertes pas encore notées : « J'ouvre » se fait en un clic, la note vient quand on veut.
  const aNoter = moves.filter((m) => m.type === 'Consommation' && !tastings.some((t) => t.movementId === m.id))

  return (
    <AvecBienServir>
    <div className="stack-lg">
      <div className="stack">
        <Link to={`${base}/catalogue`} className="row small">{Icon.back} Retour à la cave</Link>
        <section className="wine-hero on-photo" aria-labelledby="wine-title">
          <div className="ph"><Photo k={pr.photo} alt={pr.nom ? `Vignoble, ${pr.nom}` : ''} priority sizes="(min-width: 1200px) 900px, 100vw" /></div>
          <div className="wine-hero-inner">
            <div className="wine-detail-visual"><WineVisual line={l} paysage={false} sizes="(min-width: 900px) 320px, 100vw" /></div>
            <div className="stack" style={{ minWidth: 0 }}>
              <div>
                <h1 id="wine-title" style={{ marginBottom: 4 }}>{l.cuvee}</h1>
                <p className="muted" style={{ margin: 0 }}>{l.domaine} · {fmtMillesime(l.millesime)} · {fmtFormat(l.formatCl)}</p>
              </div>
              <div className="row">
                <span className="dot" style={{ background: colorCss(l.couleur) }} aria-hidden="true" /> <span className="small">{couleurLabel(l.couleur)}</span>
                <StatusBadge st={st} />
                {l.origine === 'conseiller' && <span className="badge" style={{ ['--c' as string]: 'var(--creme)' }}>Ajouté par le conseiller</span>}
                {row.aVerifier && <span className="badge" style={{ ['--c' as string]: 'var(--st-rapidement)' }}>Stock à vérifier</span>}
              </div>
              <div className="small">{note == null ? 'Pas encore noté' : <>Note moyenne <b className="num">{fmtNote(note)}</b> sur 5 · {nNotes} dégustation{nNotes > 1 ? 's' : ''} notée{nNotes > 1 ? 's' : ''}</>}</div>
              <p className="xs muted" style={{ margin: 0 }}>Photo : {pr.nom ? `vignoble, ${pr.nom}` : 'vignes, sans lieu précis'}</p>
            </div>
          </div>
        </section>
        <div className="cards two" style={{ alignItems: 'start' }}>
            <div className="panel stack">
              <div className="row-between"><h3 style={{ margin: 0 }}>Fenêtre de dégustation</h3></div>
              <Frise big line={l} />
              <p className="small muted" style={{ margin: 0 }}>{estJeune(l) ? `Vin à boire jeune, dans les ${ansJeune(l)} ans. ` : ''}Le trait noir marque l'année en cours.</p>
            </div>
            <div className="panel">
              <div className="row-between">
                <div><div className="muted xs">En stock</div><div className="display num" style={{ fontSize: 40, lineHeight: 1 }}>{qty}</div></div>
                <div className="row">
                  <button className="btn btn-line btn-icon" aria-label="Moins une bouteille" disabled={qty <= 0} onClick={() => { try { store.addMovement(l.id, { sens: 'sortie', type: 'Autre sortie', qty: 1 }); toast('1 bouteille retirée du stock.') } catch (e) { toast((e as Error).message, { error: true }) } }}>{Icon.minus}</button>
                  <button className="btn btn-line btn-icon" aria-label="Plus une bouteille" onClick={() => { store.addMovement(l.id, { sens: 'entree', type: 'Autre entrée', qty: 1 }); toast('1 bouteille ajoutée au stock.') }}>{Icon.plus}</button>
                </div>
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <BoutonOuvrir row={row} onOpen={ouvrir} busy={enCours.has(l.id)} className="btn btn-primary grow">J'ouvre une bouteille</BoutonOuvrir>
                <button className="btn btn-line" onClick={() => setMode('move')}>Autre mouvement</button>
              </div>
            </div>
        </div>
      </div>

      <div className="two-col with-aside" style={{ alignItems: 'start' }}>
        <div className="panel">
          <h2>Informations</h2>
          <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 16px', margin: 0 }} className="small">
            {([['Appellation', l.appellation], ['Pays', l.pays], ['Région', l.region], ['Cépages', l.cepages.join(', ')], ['Type', TYPES.find((t) => t.value === l.type)?.label],
              ['Degré', l.degre != null ? `${String(l.degre).replace('.', ',')} % vol.` : ''], ['Prix d\'achat', l.prix != null ? `${fmtEuro(l.prix)} l'unité` : ''], ['Emplacement', l.emplacement]] as [string, string | undefined][])
              .filter(([, v]) => v).map(([k, v]) => <Fragment key={k}><dt className="muted">{k}</dt><dd style={{ margin: 0 }}>{v}</dd></Fragment>)}
          </dl>
          <label className="check" style={{ marginTop: 16 }}><input type="checkbox" checked={!!l.carafer} onChange={(e) => { store.updateLine({ ...l, carafer: e.target.checked }); toast(e.target.checked ? 'Rappel ajouté.' : 'Rappel retiré.') }} /> {CASE_CARAFE}</label>
        </div>
        <div className="panel">
          <h2>Accords</h2>
          {l.accords.length || l.accordsLibre ? (
            <div className="stack"><div className="seg">{l.accords.map((a) => <span key={a} className="chip" style={{ cursor: 'default' }}>{a}</span>)}</div>{l.accordsLibre && <p className="small" style={{ margin: 0 }}>{l.accordsLibre}</p>}</div>
          ) : <p className="muted small" style={{ margin: 0 }}>Aucun accord renseigné. Ajoutez-en depuis Modifier.</p>}
        </div>
      </div>

      <BienServirVin line={l} />

      <section className="stack">
        <h2>Dégustations</h2>
        {tastings.length === 0 && aNoter.length === 0 ? <p className="muted small">Aucune dégustation pour l'instant. Ouvrez une bouteille pour en enregistrer une.</p> : (
          <div className="stack">
          <NoteLegend />
          <div className="list">
            {aNoter.map((m) => (
              <div key={m.id} className="row-between">
                <div><div className="xs muted num">{fmtDate(m.date)}</div><span className="small">{plural(Math.abs(m.qty), 'bouteille ouverte', 'bouteilles ouvertes')}, pas encore notée{Math.abs(m.qty) > 1 ? 's' : ''}</span></div>
                <button className="btn btn-line btn-sm" onClick={() => setEditT({ movementId: m.id, lineId: l.id })} aria-label={`Noter la dégustation du ${fmtDate(m.date)}`}>Noter</button>
              </div>
            ))}
            {tastings.map((t) => {
              const m = d.movements.find((x) => x.id === t.movementId)
              const date = m ? fmtDate(m.date) : fmtDate(t.notedAt)
              return (
                <div key={t.id} className="row-between" style={{ alignItems: 'start' }}>
                  <div>
                    <div className="xs muted num">{date}</div>
                    {t.commentaire && <p className="small" style={{ margin: '4px 0 0' }}>{t.commentaire}</p>}
                    <span className="xs muted">{[t.plat, OCCASION[t.occasion ?? ''], RESS[t.ressenti ?? '']].filter(Boolean).join(' · ')}</span>
                  </div>
                  <div className="row" style={{ gap: 'var(--s2)', flexWrap: 'nowrap' }}>
                    <NoteBadge note={t.note} />
                    {(mine(t.auteur) || store.session.role === 'admin') && (
                      <button className="btn btn-quiet btn-icon" onClick={() => setEditT(t)} title={t.note == null ? 'Noter' : 'Modifier'}
                        aria-label={`${t.note == null ? 'Noter' : 'Modifier'} la dégustation du ${date}`}>{Icon.edit}</button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          </div>
        )}
      </section>

      <section className="stack">
        <h2>Commentaires</h2>
        <div className="timeline">
          {comments.map((c) => (
            <div key={c.id}>
              <span className={'avatar' + (c.role === 'admin' ? ' admin' : '')} aria-hidden="true">{c.auteur.slice(0, 1)}</span>
              <div><div className="small"><b>{c.auteur}</b> · {c.role === 'admin' ? 'Conseiller' : 'Client'}</div><p className="small" style={{ margin: 0 }}>{c.texte}</p></div>
              <span className="xs muted">{fmtDate(c.date)}</span>
            </div>
          ))}
        </div>
        <form className="row" style={{ alignItems: 'end' }} onSubmit={(e) => { e.preventDefault(); if (comment.trim()) { store.addComment(l.id, comment); setComment('') } }}>
          <div className="field grow"><label htmlFor="cm">Ajouter un commentaire</label><input id="cm" type="text" value={comment} onChange={(e) => setComment(e.target.value)} /></div>
          <button className="btn btn-line" disabled={!comment.trim()}>Publier</button>
        </form>
        <p className="xs muted">Les commentaires sont visibles par vous et par votre conseiller.</p>
      </section>

      <section className="stack">
        <h2>Historique des mouvements</h2>
        <div className="list small">
          {moves.map((m) => (
            <div key={m.id} className="row-between">
              <span>{fmtDate(m.date)} · {m.type}{m.motif ? ` (${m.motif})` : ''}{m.aVerifier ? ' · à vérifier' : ''}</span>
              <span className="num" style={{ textAlign: 'right' }}><b>{m.qty > 0 ? '+' : ''}{m.qty}</b><br /><span className="muted xs">{m.auteurRole === 'admin' ? 'Conseiller' : 'Client'}</span></span>
            </div>
          ))}
        </div>
      </section>

      <div className="row">
        <button className="btn btn-line" onClick={() => store.toggleFavori(l.id)} aria-pressed={l.favori}>{Icon.star} {l.favori ? 'Retirer des favoris' : 'Ajouter aux favoris'}</button>
        <button className="btn btn-line" onClick={() => setMode('edit')}>Modifier</button>
        <button className="btn btn-line" onClick={() => setMode('dup')}>Dupliquer pour un autre millésime</button>
        <button className="btn btn-danger" onClick={() => setMode('del')}>Supprimer</button>
      </div>

      {mode === 'move' && <MovementSheet store={store} line={l} stock={qty} onClose={() => setMode(null)} />}
      {editT && <TastingSheet store={store} tasting={editT} onClose={() => setEditT(null)} />}
      {mode === 'edit' && (
        <Sheet title="Modifier le vin" onClose={() => setMode(null)}>
          <WineForm initial={l} withQuantity={false} submitLabel="Enregistrer" onCancel={() => setMode(null)} anneeAchat={anneeDepart({ id: l.id, millesime: null }, d.movements)}
            onSubmit={(input) => { store.updateLine({ ...l, ...input }); setMode(null); toast('Fiche enregistrée.') }} />
        </Sheet>
      )}
      {mode === 'dup' && <DuplicateSheet line={l} onClose={() => setMode(null)} onDone={(id) => { setMode(null); nav(`${base}/vin/${id}`) }} />}
      {mode === 'del' && (
        <Sheet title="Supprimer ce vin ?" onClose={() => setMode(null)}>
          <div className="stack">
            <p>La fiche disparaît de la cave. Ses mouvements restent dans les statistiques et vous pouvez la restaurer pendant 30 jours en contactant votre conseiller.</p>
            <button className="btn btn-danger btn-block" onClick={() => { store.deleteLine(l.id); toast('Vin supprimé.'); nav(`${base}/catalogue`) }}>Supprimer la fiche</button>
            <button className="btn btn-line btn-block" onClick={() => setMode(null)}>Garder le vin</button>
          </div>
        </Sheet>
      )}
    </div>
    </AvecBienServir>
  )
}

const OCCASION: Record<string, string> = { quotidien: 'Quotidien', amis: 'Repas entre amis', fete: 'Fête', autre: 'Autre', '': '' }
const RESS: Record<string, string> = { trop_tot: 'Ressenti : trop tôt', parfait: 'Ressenti : parfait', trop_tard: 'Ressenti : trop tard', '': '' }

function DuplicateSheet({ line, onClose, onDone }: { line: CaveLine; onClose: () => void; onDone: (id: string) => void }) {
  const { store } = useCaveCtx()
  const [m, setM] = useState('')
  const [q, setQ] = useState('1')
  const [err, setErr] = useState<string | null>(null)
  const go = () => {
    const mil = Number(m), qty = Number(q)
    if (!Number.isInteger(mil) || mil < 1900 || mil > new Date().getFullYear()) { setErr('Indiquez un millésime valide.'); return }
    if (!Number.isInteger(qty) || qty < 1) { setErr('Indiquez au moins 1 bouteille.'); return }
    const { id: _i, clientId: _c, origine: _o, creePar: _p, creeLe: _l, modifieLe: _m, favori: _f, ...rest } = line
    const shift = mil - (line.millesime ?? mil)
    const input = { ...rest, millesime: mil, photo: undefined, debut: line.debut != null ? line.debut + shift : undefined, fin: line.fin != null ? line.fin + shift : undefined,
      apogeeDebut: line.apogeeDebut != null ? line.apogeeDebut + shift : undefined, apogeeFin: line.apogeeFin != null ? line.apogeeFin + shift : undefined,
      // Vin à boire jeune : même type de garde et même N, à partir du nouveau millésime
      ...(estJeune(line) && ansJeune(line) != null ? periodeJeune(mil, ansJeune(line)!) : {}) }
    const dup = store.findDuplicate(input)
    if (dup) { setErr('Ce millésime existe déjà dans la cave. Ajoutez-y des bouteilles depuis sa fiche.'); return }
    onDone(store.addLine(input, qty))
  }
  return (
    <Sheet title="Dupliquer pour un autre millésime" onClose={onClose}>
      <div className="form-grid">
        <p className="small muted" style={{ margin: 0 }}>{line.cuvee}, {line.domaine}. {estJeune(line) ? `Vin à boire jeune : à boire dans les ${ansJeune(line) ?? 'N'} ans à partir du nouveau millésime.` : 'La période idéale est décalée de la même différence d\'années.'}</p>
        <div className="form-grid two">
          <Field label="Nouveau millésime"><input type="number" inputMode="numeric" value={m} onChange={(e) => setM(e.target.value)} /></Field>
          <Field label="Quantité"><input type="number" inputMode="numeric" value={q} onChange={(e) => setQ(e.target.value)} /></Field>
        </div>
        {err && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600, margin: 0 }}>{err}</p>}
        <button className="btn btn-primary" onClick={go}>Créer la fiche</button>
      </div>
    </Sheet>
  )
}

