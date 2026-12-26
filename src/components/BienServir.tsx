import { useId, useState, type ReactNode } from 'react'
import { CONSEILS, ORDRE_TEMPERATURES, TEMPERATURES, categorieService } from '../content/service'
import type { CaveLine } from '../lib/types'
import { Sheet } from './ui'

/** Contenu pas encore fourni : emplacement marqué, jamais un texte inventé. */
export function AFournir({ quoi }: { quoi: string }) {
  return <span className="todo" role="note">{quoi} : à fournir</span>
}

/** Carte liée à un vin : température de sa catégorie et un ou deux conseils utiles. */
export function BienServirVin({ line }: { line: CaveLine }) {
  const c = categorieService(line)
  const t = c && TEMPERATURES[c]
  return (
    <section className="panel stack serve-vin" aria-labelledby="serve-vin">
      <h2 id="serve-vin">Bien servir ce vin</h2>
      {t?.valeur
        ? <p className="serve-valeur"><b className="num">{t.valeur}</b><span className="small muted">{t.label}</span></p>
        : <p className="serve-valeur"><b>Température à confirmer</b><span className="small muted">{t ? `${t.label} : v` : 'V'}otre sommelier précisera la température de ce vin.</span></p>}
      {t && <ul className="small serve-points">{t.conseils.map((x) => <li key={x}>{x}</li>)}</ul>}
    </section>
  )
}

/** Carte générale, identique en colonne et en tiroir : températures par catégorie, puis rubriques dépliables. */
export function BienServirContenu() {
  const groupe = useId() // même nom = un seul conseil ouvert à la fois
  return (
    <div className="serve">
      <section>
        <h3>Températures de service</h3>
        <dl className="serve-temps">
          {ORDRE_TEMPERATURES.map((k) => {
            const t = TEMPERATURES[k]
            return <div key={k}><dt>{t.label}{t.exemples && <span className="xs">{t.exemples}</span>}</dt><dd className="num">{t.valeur}</dd></div>
          })}
        </dl>
      </section>
      <section>
        <h3>Conseils</h3>
        {CONSEILS.map((c) => (
          <details key={c.titre} name={groupe}>
            <summary>{c.titre}</summary>
            <ul className="small serve-points">{c.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </details>
        ))}
      </section>
    </div>
  )
}

/**
 * Page de l'espace cave avec le panneau « Bien servir » : colonne latérale sur ordinateur,
 * tiroir ouvert par un bouton sur téléphone et tablette.
 */
export function AvecBienServir({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="with-serve">
      <div className="with-serve-main">
        <div className="serve-btn-row"><button className="btn btn-line btn-sm" onClick={() => setOpen(true)} aria-haspopup="dialog">Bien servir</button></div>
        {children}
      </div>
      <aside className="serve-aside panel" aria-labelledby="serve-title">
        <h2 id="serve-title">Bien servir</h2>
        <BienServirContenu />
      </aside>
      {open && <Sheet title="Bien servir" onClose={() => setOpen(false)}><BienServirContenu /></Sheet>}
    </div>
  )
}
