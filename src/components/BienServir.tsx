import { useState, type ReactNode } from 'react'
import { CONSEILS, DEFAUTS, ORDRE_TEMPERATURES, TEMPERATURES, VERRES, temperaturesPour, type Texte } from '../content/service'
import type { CaveLine } from '../lib/types'
import { Sheet } from './ui'

/** Contenu pas encore fourni : emplacement marqué, jamais un texte inventé. */
export function AFournir({ quoi }: { quoi: string }) {
  return <span className="todo" role="note">{quoi} : à fournir</span>
}
const Val = ({ v, quoi }: { v: Texte; quoi: string }) => (v ? <>{v}</> : <AFournir quoi={quoi} />)

/** Températures d'un vin précis (fiche vin). */
export function TemperatureVin({ line }: { line: Pick<CaveLine, 'couleur' | 'type'> }) {
  return (
    <dl className="serve-temps">
      {temperaturesPour(line).map((k) => (
        <div key={k}><dt>{TEMPERATURES[k].label}</dt><dd className="num"><Val v={TEMPERATURES[k].valeur} quoi="Température" /></dd></div>
      ))}
    </dl>
  )
}

/** Le contenu du panneau, identique en colonne et en tiroir. */
export function BienServirContenu() {
  return (
    <div className="serve">
      <section>
        <h3>Conseils de service</h3>
        {CONSEILS.map((c) => <p key={c.titre} className="small"><b>{c.titre} :</b> <Val v={c.texte} quoi="Conseil" /></p>)}
      </section>
      <section>
        <h3>Températures de service</h3>
        <dl className="serve-temps">
          {ORDRE_TEMPERATURES.map((k) => (
            <div key={k}><dt>{TEMPERATURES[k].label}</dt><dd className="num"><Val v={TEMPERATURES[k].valeur} quoi="Température" /></dd></div>
          ))}
        </dl>
      </section>
      <section>
        <h3>Verres à utiliser</h3>
        <p className="small"><Val v={VERRES} quoi="Résumé des verres par type de vin" /></p>
      </section>
      <section>
        <h3>Vin bouchonné ou vin passé</h3>
        <p className="small"><Val v={DEFAUTS} quoi="Comment les reconnaître" /></p>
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
