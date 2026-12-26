import { useMemo, useState, type FormEvent } from 'react'
import type { CaveLine, Couleur, Garde, TypeVin } from '../lib/types'
import { ACCORDS, COULEURS, FORMATS, GARDES, JEUNE_MAX, JEUNE_MIN, TYPES, ansJeune, currentYear, periodeJeune, validerPeriode } from '../lib/wine'
import { REFS, findRef, prefillFromRef } from '../lib/refs'
import { compressImage } from '../lib/image'
import { Field } from './ui'

export type LineInput = Omit<CaveLine, 'id' | 'clientId' | 'origine' | 'creePar' | 'creeLe' | 'modifieLe' | 'favori'>

const num = (v: string) => (v.trim() === '' ? undefined : Number(v.replace(',', '.')))

interface Props {
  initial?: Partial<CaveLine>
  withQuantity?: boolean
  submitLabel: string
  onSubmit: (l: LineInput, quantite: number) => void
  onCancel: () => void
  /** Année d'achat (premier mouvement d'entrée) : point de départ d'un vin à boire jeune non millésimé. */
  anneeAchat?: number
}

export function WineForm({ initial, withQuantity = true, submitLabel, onSubmit, onCancel, anneeAchat }: Props) {
  const [domaine, setDomaine] = useState(initial?.domaine ?? '')
  const [cuvee, setCuvee] = useState(initial?.cuvee ?? '')
  const [nv, setNv] = useState(initial ? initial.millesime == null : false)
  const [millesime, setMillesime] = useState(initial?.millesime != null ? String(initial.millesime) : '')
  const [couleur, setCouleur] = useState<Couleur>(initial?.couleur ?? 'rouge')
  const [quantite, setQuantite] = useState('1')
  const [more, setMore] = useState(Boolean(initial?.id))
  const [type, setType] = useState<TypeVin>(initial?.type ?? 'tranquille')
  const [appellation, setAppellation] = useState(initial?.appellation ?? '')
  const [pays, setPays] = useState(initial?.pays ?? '')
  const [region, setRegion] = useState(initial?.region ?? '')
  const [cepages, setCepages] = useState((initial?.cepages ?? []).join(', '))
  const [formatCl, setFormatCl] = useState(String(initial?.formatCl ?? 75))
  const [degre, setDegre] = useState(initial?.degre != null ? String(initial.degre) : '')
  const [prix, setPrix] = useState(initial?.prix != null ? String(initial.prix) : '')
  const [emplacement, setEmplacement] = useState(initial?.emplacement ?? '')
  const [debut, setDebut] = useState(initial?.debut != null ? String(initial.debut) : '')
  const [apD, setApD] = useState(initial?.apogeeDebut != null ? String(initial.apogeeDebut) : '')
  const [apF, setApF] = useState(initial?.apogeeFin != null ? String(initial.apogeeFin) : '')
  const [fin, setFin] = useState(initial?.fin != null ? String(initial.fin) : '')
  const [garde, setGarde] = useState<Garde>(initial?.garde ?? 'garde')
  const [ans, setAns] = useState(initial?.garde === 'jeune' && initial.debut != null && initial.fin != null ? String(ansJeune(initial as CaveLine)) : '')
  const [accords, setAccords] = useState<string[]>(initial?.accords ?? [])
  const [accordsLibre, setAccordsLibre] = useState(initial?.accordsLibre ?? '')
  const [photo, setPhoto] = useState<string | undefined>(initial?.photo)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [suggested, setSuggested] = useState(false)

  const cuvees = useMemo(() => REFS.filter((r) => !domaine || r.domaine.toLowerCase() === domaine.trim().toLowerCase()).map((r) => r.cuvee), [domaine])
  const millesimeNum = nv ? null : num(millesime) ?? null
  const depart = millesimeNum ?? anneeAchat ?? currentYear()

  const tryPrefill = (d: string, c: string, m: number | null) => {
    const r = findRef(d, c)
    if (!r) return
    const p = prefillFromRef(r, m)
    setCouleur(p.couleur as Couleur); setType((p.type as TypeVin) ?? 'tranquille'); setAppellation(p.appellation ?? ''); setRegion(p.region ?? ''); setPays(p.pays ?? '')
    setCepages((p.cepages ?? []).join(', ')); setAccords(p.accords ?? [])
    setGarde(p.garde ?? 'garde'); if (r.jeuneAns) setAns(String(r.jeuneAns))
    if (m != null) { setDebut(String(p.debut ?? '')); setApD(String(p.apogeeDebut ?? '')); setApF(String(p.apogeeFin ?? '')); setFin(String(p.fin ?? '')) }
    setSuggested(true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (!domaine.trim()) err.domaine = 'Indiquez le domaine.'
    if (!cuvee.trim()) err.cuvee = 'Indiquez le nom du vin.'
    if (!nv) {
      const m = Number(millesime)
      if (!Number.isInteger(m) || m < 1900 || m > currentYear()) err.millesime = `Indiquez une année entre 1900 et ${currentYear()}, ou cochez "Non millésimé".`
    }
    const q = Number(quantite)
    if (withQuantity && (!Number.isInteger(q) || q < 1)) err.quantite = 'Indiquez au moins 1 bouteille.'
    const line: LineInput = {
      domaine: domaine.trim(), cuvee: cuvee.trim(), millesime: millesimeNum, couleur, type, appellation: appellation.trim() || undefined,
      pays: pays.trim() || undefined, region: region.trim() || undefined, cepages: cepages.split(',').map((x) => x.trim()).filter(Boolean),
      degre: num(degre), formatCl: Number(formatCl), debut: num(debut), apogeeDebut: num(apD), apogeeFin: num(apF), fin: num(fin), garde,
      ...(garde === 'jeune' ? periodeJeune(depart, Number(ans.trim() || NaN)) : {}),
      accords, accordsLibre: accordsLibre.trim() || undefined, prix: num(prix), emplacement: emplacement.trim() || undefined, photo,
    }
    const p = validerPeriode(line)
    if (p) err.periode = p
    if (line.prix != null && (line.prix < 0 || !Number.isFinite(line.prix))) err.prix = 'Indiquez un prix valide en euros.'
    if (line.degre != null && (line.degre < 0 || line.degre > 25)) err.degre = 'Indiquez un degré entre 0 et 25 % vol.'
    setErrors(err)
    if (Object.keys(err).length) { if (err.periode || err.prix || err.degre) setMore(true); return }
    onSubmit(line, q)
  }

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      <Field label="Domaine" error={errors.domaine}>
        <input type="text" value={domaine} list="refs-domaines" maxLength={120} required autoComplete="off"
          onChange={(e) => { setDomaine(e.target.value); setSuggested(false) }}
          onBlur={() => tryPrefill(domaine, cuvee, millesimeNum)} />
        <datalist id="refs-domaines">{[...new Set(REFS.map((r) => r.domaine))].map((d) => <option key={d} value={d} />)}</datalist>
      </Field>
      <Field label="Nom du vin (cuvée)" error={errors.cuvee} hint={suggested ? 'Fiche pré-remplie depuis le référentiel. Vous pouvez tout ajuster.' : undefined}>
        <input type="text" value={cuvee} list="refs-cuvees" maxLength={120} required autoComplete="off"
          onChange={(e) => { setCuvee(e.target.value); setSuggested(false) }}
          onBlur={() => tryPrefill(domaine, cuvee, millesimeNum)} />
        <datalist id="refs-cuvees">{cuvees.map((c) => <option key={c} value={c} />)}</datalist>
      </Field>
      <div className="form-grid two">
        <Field label="Millésime" error={errors.millesime}>
          <input type="number" inputMode="numeric" value={millesime} disabled={nv} min={1900} max={currentYear()} onChange={(e) => setMillesime(e.target.value)}
            onBlur={() => tryPrefill(domaine, cuvee, millesimeNum)} />
        </Field>
        <div className="field" style={{ alignContent: 'end' }}>
          <label className="check"><input type="checkbox" checked={nv} onChange={(e) => { setNv(e.target.checked); if (e.target.checked) setMillesime('') }} /> Non millésimé</label>
        </div>
      </div>
      <Field label="Couleur">
        <div className="seg" role="radiogroup" aria-label="Couleur">
          {COULEURS.map((c) => (
            <button type="button" key={c.value} role="radio" aria-checked={couleur === c.value} className={'chip' + (couleur === c.value ? ' on' : '')} onClick={() => setCouleur(c.value)}>
              <span className="dot" style={{ background: c.css }} />{c.label}
            </button>
          ))}
        </div>
      </Field>
      {withQuantity && (
        <Field label="Quantité" error={errors.quantite}>
          <input type="number" inputMode="numeric" min={1} value={quantite} onChange={(e) => setQuantite(e.target.value)} />
        </Field>
      )}

      <button type="button" className="btn btn-line" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Masquer les détails' : 'Ajouter les détails'}</button>

      {more && (
        <div className="form-grid">
          <Field label="Photo de l'étiquette" hint="Prenez une photo ou choisissez-en une. Elle est réduite avant l'envoi.">
            <input type="file" accept="image/*" capture="environment" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await compressImage(f)) }} />
            {photo && <img src={photo} alt="Aperçu de l'étiquette" style={{ maxHeight: 140, borderRadius: 8, marginTop: 8 }} />}
          </Field>
          <div className="form-grid two">
            <Field label="Format">
              <select value={formatCl} onChange={(e) => setFormatCl(e.target.value)}>{FORMATS.map((f) => <option key={f.cl} value={f.cl}>{f.label}</option>)}</select>
            </Field>
            <Field label="Type"><select value={type} onChange={(e) => setType(e.target.value as TypeVin)}>{TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></Field>
          </div>
          <div className="form-grid two">
            <Field label="Appellation"><input type="text" value={appellation} onChange={(e) => setAppellation(e.target.value)} /></Field>
            <Field label="Cépages" hint="Séparés par des virgules"><input type="text" value={cepages} onChange={(e) => setCepages(e.target.value)} /></Field>
            <Field label="Pays"><input type="text" value={pays} onChange={(e) => setPays(e.target.value)} /></Field>
            <Field label="Région"><input type="text" value={region} onChange={(e) => setRegion(e.target.value)} /></Field>
          </div>
          <div className="form-grid two">
            <Field label="Prix d'achat unitaire (euros TTC)" error={errors.prix}><input type="text" inputMode="decimal" value={prix} onChange={(e) => setPrix(e.target.value)} /></Field>
            <Field label="Degré d'alcool (% vol.)" error={errors.degre}><input type="text" inputMode="decimal" value={degre} onChange={(e) => setDegre(e.target.value)} /></Field>
          </div>
          <Field label="Emplacement" hint="Par exemple : Cave, casier B3"><input type="text" value={emplacement} onChange={(e) => setEmplacement(e.target.value)} /></Field>
          <Field label="Potentiel de garde">
            <div className="seg" role="radiogroup" aria-label="Potentiel de garde">
              {GARDES.map((g) => (
                <button type="button" key={g.value} role="radio" aria-checked={garde === g.value} className={'chip' + (garde === g.value ? ' on' : '')} onClick={() => setGarde(g.value)}>{g.label}</button>
              ))}
            </div>
          </Field>
          {garde === 'jeune' ? (
            <div>
              <Field label="À boire dans les N ans" error={errors.periode}
                hint={`De ${JEUNE_MIN} à ${JEUNE_MAX} ans, à partir ${millesimeNum != null ? `du millésime ${millesimeNum}` : `de l'année d'achat, ${depart}`}.${num(ans) ? ` À boire avant ${depart + Number(ans)}.` : ''}`}>
                <input type="number" inputMode="numeric" min={JEUNE_MIN} max={JEUNE_MAX} step={1} value={ans} onChange={(e) => setAns(e.target.value)} />
              </Field>
            </div>
          ) : (
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="label" style={{ marginBottom: 8 }}>Période idéale de dégustation (années)</legend>
            <div className="form-grid two">
              <Field label="À boire à partir de"><input type="number" inputMode="numeric" value={debut} onChange={(e) => setDebut(e.target.value)} /></Field>
              <Field label="À boire jusqu'à"><input type="number" inputMode="numeric" value={fin} onChange={(e) => setFin(e.target.value)} /></Field>
              <Field label="Début de l'apogée"><input type="number" inputMode="numeric" value={apD} onChange={(e) => setApD(e.target.value)} /></Field>
              <Field label="Fin de l'apogée"><input type="number" inputMode="numeric" value={apF} onChange={(e) => setApF(e.target.value)} /></Field>
            </div>
            {errors.periode && <p className="err" role="alert" style={{ color: 'var(--danger)', fontWeight: 600, fontSize: 13 }}>{errors.periode}</p>}
          </fieldset>
          )}
          <Field label="Accords mets et vins">
            <div className="seg">
              {ACCORDS.map((a) => (
                <button type="button" key={a} className={'chip' + (accords.includes(a) ? ' on' : '')} aria-pressed={accords.includes(a)}
                  onClick={() => setAccords(accords.includes(a) ? accords.filter((x) => x !== a) : [...accords, a])}>{a}</button>
              ))}
            </div>
          </Field>
          <Field label="Accords, précisions"><input type="text" value={accordsLibre} onChange={(e) => setAccordsLibre(e.target.value)} /></Field>
        </div>
      )}

      <div className="row">
        <button className="btn btn-primary" type="submit">{submitLabel}</button>
        <button className="btn btn-quiet" type="button" onClick={onCancel}>Annuler</button>
      </div>
    </form>
  )
}
