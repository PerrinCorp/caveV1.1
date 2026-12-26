import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BoutonOuvrir, Empty, Frise, Icon, Loading, NoteBadge, NoteLegend, Sheet, StatusBadge, WineVisual, colorCss } from '../components/ui'
import { TastingSheet, type DegustationANoter } from '../components/Sheets'
import { ThemeToggle } from '../lib/theme'
import { useAuth } from '../lib/auth'
import { useCaveCtx } from '../lib/cavectx'
import { useAsync } from '../lib/hooks'
import { useToast } from '../lib/toast'
import { useOuvrir } from '../lib/ouvrir'
import { useMouvements } from '../lib/mouvements'
import type { Movement } from '../lib/types'
import { COULEURS, STATUTS, couleurLabel, fmtDate, fmtEuro, fmtMillesime, mvtLabel, profil, rows, type Row } from '../lib/wine'
import { remote, isDemo } from '../data'
import { clearLocalCache } from '../data/store'
import { resetDemo } from '../data/demo'
import { OBJET_ACCES, contactUrl, finAcces } from '../lib/acces'
import { offre } from '../content/offres'
import { CONSEIL_CARAFE } from '../content/service'
import { DemandeVinsButton, MesDemandesVins } from '../components/WineRequests'

/** Sélection de l'aperçu : favoris d'abord, en alternant les couleurs et les bulles pour montrer la variété de la cave. */
function selectionApercu(stock: Row[], max = 6): Row[] {
  const groupes = new Map<string, Row[]>()
  const tri = [...stock].sort((a, b) => Number(b.line.favori) - Number(a.line.favori) || a.line.cuvee.localeCompare(b.line.cuvee, 'fr'))
  for (const r of tri) {
    const k = r.line.type === 'effervescent' ? 'bulles' : r.line.couleur
    groupes.set(k, [...(groupes.get(k) ?? []), r])
  }
  const out: Row[] = []
  while (out.length < Math.min(max, stock.length)) for (const g of groupes.values()) { const r = g.shift(); if (r && out.length < max) out.push(r) }
  return out
}

/** Aperçu de la cave, en tête de l'accueil client. */
function Apercu({ prenom, abonnement, stock, bottles }: { prenom?: string; abonnement?: string; stock: Row[]; bottles: number }) {
  const h = new Date().getHours()
  const vins = useMemo(() => selectionApercu(stock), [stock])
  return (
    <section className="apercu" aria-labelledby="dash-title">
      <div className="apercu-tete">
        <div>
          <h1 id="dash-title">{h >= 18 || h < 5 ? 'Bonsoir' : 'Bonjour'} {prenom}</h1>
          {abonnement && <p className="apercu-abo small">Abonnement {abonnement}</p>}
        </div>
        {bottles > 0 && <p className="apercu-total"><b className="num">{bottles}</b><span>bouteille{bottles > 1 ? 's' : ''} en cave</span></p>}
      </div>
      {vins.length > 0 ? (
        <>
          <ul className="apercu-vins" role="list">
            {vins.map(({ line: l, qty }) => (
              <li key={l.id}>
                <Link to={`/ma-cave/vin/${l.id}`} title={`${l.cuvee}, ${l.domaine}`} aria-label={`${l.cuvee}, ${fmtMillesime(l.millesime)}, ${qty} bouteille${qty > 1 ? 's' : ''}`}>
                  <WineVisual line={l} sizes="(min-width: 900px) 180px, 88px" />
                  <span className="apercu-nom">{l.cuvee}</span>
                  <span className="apercu-infos num"><b>{fmtMillesime(l.millesime)}</b><span>{qty} bouteille{qty > 1 ? 's' : ''}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/ma-cave/catalogue" className="btn btn-light">Voir toute ma cave</Link>
        </>
      ) : (
        <div className="apercu-vide">
          <p>Votre cave est vide pour le moment. Ajoutez une première bouteille : elle apparaîtra ici.</p>
          <Link to="/ma-cave/ajouter" className="btn btn-light">Ajouter votre premier vin</Link>
        </div>
      )}
    </section>
  )
}

export function Dashboard() {
  const { state } = useCaveCtx()
  const { session } = useAuth()
  const { ouvrir, enCours } = useOuvrir()
  const fiche = useAsync(() => remote.getClient(session!.clientId!), [session?.clientId])
  const fin = finAcces(fiche.data?.finAcces)
  const all = useMemo(() => rows(state.data), [state.data])
  const A = new Date().getFullYear()
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)
  const stock = useMemo(() => all.filter((r) => r.qty > 0), [all])
  const bottles = stock.reduce((s, r) => s + r.qty, 0)
  const bues = state.data.movements.filter((m) => m.type === 'Consommation' && !m.supprimeLe && new Date(m.date) >= monthStart).reduce((s, m) => s + Math.abs(m.qty), 0)
  const priced = stock.filter((r) => r.line.prix != null)
  const valeur = priced.reduce((s, r) => s + r.qty * (r.line.prix ?? 0), 0)
  const parCouleur = COULEURS.map((c) => ({ ...c, n: stock.filter((r) => r.line.couleur === c.value).reduce((s, r) => s + r.qty, 0) })).filter((c) => c.n > 0)
  const urgents = stock.filter((r) => ['urgence', 'rapidement', 'apogee'].includes(r.st)).sort((a, b) => STATUTS[a.st].rank - STATUTS[b.st].rank || (a.line.fin ?? 9999) - (b.line.fin ?? 9999)).slice(0, 5)
  const alertes = stock.filter((r) => r.line.fin != null && r.line.fin <= A)
  const recents = [...state.data.movements].filter((m) => !m.supprimeLe).sort((a, b) => b.creeLe.localeCompare(a.creeLe)).slice(0, 6)

  const tonight = urgents[0]
  if (state.loading && !all.length) return <Loading />
  return (
    <div className="stack-lg">
      <Apercu prenom={session?.prenom} abonnement={offre(fiche.data?.abonnement)?.nom} stock={stock} bottles={bottles} />

      {fin?.bientot && (
        <div className="panel row-between" role="note">
          <span className="small">Votre abonnement se termine le <b>{fmtDate(fin.date)}</b>{fin.jours > 0 ? `, dans ${fin.jours} jour${fin.jours > 1 ? 's' : ''}` : ', aujourd\'hui'}. Après cette date, votre cave n'est plus accessible.</span>
          <Link to={contactUrl(OBJET_ACCES, 'Renouvellement de mon abonnement')} className="btn btn-line btn-sm">Renouveler</Link>
        </div>
      )}

      <div className="row">
        <Link to="/ma-cave/ajouter" className="btn btn-primary btn-sm">{Icon.plus} Ajouter un vin</Link>
        <DemandeVinsButton />
      </div>

      {stock.length > 0 && (
        <section className="ce-soir" aria-labelledby="ce-soir">
          <h2 id="ce-soir">{tonight ? 'Ce soir, ouvrez' : 'Ce soir'}</h2>
          {tonight ? (
            <div className="ce-soir-carte">
              <WineVisual line={tonight.line} sizes="(min-width: 900px) 360px, 100vw" />
              <div className="stack">
                <div className="row-between" style={{ alignItems: 'start' }}>
                  <div style={{ minWidth: 0 }}>
                    <Link to={`/ma-cave/vin/${tonight.line.id}`} className="ce-soir-nom">{tonight.line.cuvee}</Link>
                    <div className="small muted">{tonight.line.domaine} · {fmtMillesime(tonight.line.millesime)} · {tonight.qty} en stock</div>
                  </div>
                  <StatusBadge st={tonight.st} />
                </div>
                <Frise line={tonight.line} />
                {tonight.line.carafer && <p className="small" style={{ margin: '16px 0 0' }}>{CONSEIL_CARAFE}</p>}
                <div><BoutonOuvrir row={tonight} onOpen={ouvrir} busy={enCours.has(tonight.line.id)} className="btn btn-primary">J'ouvre cette bouteille</BoutonOuvrir></div>
              </div>
            </div>
          ) : <p className="muted" style={{ margin: 0 }}>Aucun vin ne presse. Renseignez la période idéale de vos vins pour recevoir des conseils.</p>}
        </section>
      )}

      {urgents.length > 1 && (
        <section className="stack">
          <h2>À boire ensuite</h2>
          <div className="panel" style={{ padding: '0 16px' }}>
            {urgents.slice(1).map((r) => (
              <div className="wine-row" key={r.line.id}>
                <div className="stack" style={{ minWidth: 0, gap: 6 }}>
                  <Link to={`/ma-cave/vin/${r.line.id}`} className="display" style={{ color: 'var(--text)', textDecoration: 'none', fontSize: 17 }}>{r.line.cuvee}</Link>
                  <div className="xs muted">{r.line.domaine} · {fmtMillesime(r.line.millesime)} · {r.qty} en stock</div>
                  <div style={{ maxWidth: 280 }}><Frise line={r.line} /></div>
                </div>
                <div className="wine-row-side">
                  <StatusBadge st={r.st} />
                  <BoutonOuvrir row={r} onOpen={ouvrir} busy={enCours.has(r.line.id)} className="btn btn-line btn-sm" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="kpis compact bande">
        <div className="kpi"><b className="num">{bottles}</b><span>bouteille{bottles > 1 ? 's' : ''}</span></div>
        <div className="kpi"><b className="num">{stock.length}</b><span>référence{stock.length > 1 ? 's' : ''}</span></div>
        <div className="kpi"><b className="num">{bues}</b><span>{bues > 1 ? 'ouvertes' : 'ouverte'} ce mois-ci</span></div>
        <div className="kpi"><b className="num">{priced.length ? fmtEuro(valeur) : 'Non calculée'}</b><span>valeur estimée{priced.length && priced.length < stock.length ? `, sans ${stock.length - priced.length} vin${stock.length - priced.length > 1 ? 's' : ''} au prix inconnu` : ''}</span></div>
      </div>

      {parCouleur.length > 0 && (
        <div className="panel">
          <h2>Par couleur</h2>
          <div className="stripe" role="img" aria-label={parCouleur.map((c) => `${c.label} ${c.n}`).join(', ')}>
            {parCouleur.map((c) => <i key={c.value} style={{ width: `${(c.n / bottles) * 100}%`, background: c.css }} />)}
          </div>
          <div className="legend">{parCouleur.map((c) => <span key={c.value}><span className="dot" style={{ background: c.css }} />{c.label} <b className="num">{c.n}</b></span>)}</div>
        </div>
      )}

      {alertes.length > 0 && (
        <div className="panel" role="note">
          <h2>Alertes</h2>
          <p className="small" style={{ margin: 0 }}>{alertes.length} vin{alertes.length > 1 ? 's' : ''} dont la période idéale se termine cette année ou est dépassée : {alertes.slice(0, 3).map((r) => r.line.cuvee).join(', ')}{alertes.length > 3 ? '…' : ''}.</p>
          <p style={{ margin: '8px 0 0' }}><Link to="/ma-cave/catalogue?statut=urgence%7Crapidement" className="small">Voir ces vins</Link></p>
        </div>
      )}

      <section className="stack">
        <h2>Activité récente</h2>
        <div className="list small">
          {recents.length === 0 && <p className="muted">Rien pour le moment.</p>}
          {recents.map((m) => {
            const l = state.data.lines.find((x) => x.id === m.lineId)
            return (
              <div key={m.id} className="row-between">
                <span>{l?.cuvee ?? 'Vin'}</span>
                <span className="num muted">{mvtLabel(m.type, m.qty)} · {m.auteurRole === 'admin' ? 'par votre conseiller' : 'par vous'} · {fmtDate(m.date)}</span>
              </div>
            )
          })}
        </div>
      </section>

    </div>
  )
}

export function Journal() {
  const { state, store } = useCaveCtx()
  const { annuler } = useMouvements()
  const [aConfirmer, setAConfirmer] = useState<Movement | null>(null)
  const [tab, setTab] = useState<'mouvements' | 'degustations'>('mouvements')
  const [type, setType] = useState('')
  const [periode, setPeriode] = useState('')
  const [color, setColor] = useState('')
  const [editT, setEditT] = useState<DegustationANoter | null>(null)
  const since = periode ? new Date(Date.now() - Number(periode) * 86400000) : null
  const d = state.data
  const name = (id: string) => d.lines.find((l) => l.id === id)

  const moves = d.movements.filter((m) => !m.supprimeLe && (!type || m.type === type) && (!since || new Date(m.date) >= since)).sort((a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe))
  // Chaque bouteille ouverte apparaît, notée ou non (« J'ouvre » ne demande pas de note).
  const ouvertes = d.movements.filter((m) => m.type === 'Consommation' && !m.supprimeLe && !d.tastings.some((t) => t.movementId === m.id))
  const degustations: (DegustationANoter & { note?: number; commentaire?: string; auteur?: string })[] = [...d.tastings, ...ouvertes.map((m) => ({ movementId: m.id, lineId: m.lineId }))]
  const tasts = degustations.map((t) => ({ t, m: d.movements.find((x) => x.id === t.movementId), l: name(t.lineId) })).filter((x) => x.m && x.l && (!since || new Date(x.m.date) >= since) && (!color || x.l.couleur === color)).sort((a, b) => b.m!.date.localeCompare(a.m!.date))
  const types = [...new Set(d.movements.filter((m) => !m.supprimeLe).map((m) => m.type))]
  // Une dégustation déjà notée disparaît avec l'ouverture annulée : on le dit avant.
  const demanderAnnulation = (m: Movement) => (d.tastings.some((t) => t.movementId === m.id) ? setAConfirmer(m) : annuler(m.id))

  return (
    <div className="stack">
      <h1>Journal de cave</h1>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'mouvements'} onClick={() => setTab('mouvements')}>Mouvements</button>
        <button role="tab" aria-selected={tab === 'degustations'} onClick={() => setTab('degustations')}>Dégustations</button>
      </div>
      <div className="row">
        <select aria-label="Période" value={periode} onChange={(e) => setPeriode(e.target.value)} style={{ width: 'auto' }}><option value="">Toute la période</option><option value="30">30 derniers jours</option><option value="365">12 derniers mois</option></select>
        {tab === 'mouvements'
          ? <select aria-label="Type de mouvement" value={type} onChange={(e) => setType(e.target.value)} style={{ width: 'auto' }}><option value="">Tous les types</option>{types.map((t) => <option key={t}>{t}</option>)}</select>
          : <select aria-label="Couleur" value={color} onChange={(e) => setColor(e.target.value)} style={{ width: 'auto' }}><option value="">Toutes les couleurs</option>{COULEURS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>}
      </div>
      {tab === 'mouvements' ? (
        moves.length === 0 ? <Empty title="Aucun mouvement">Ajoutez ou ouvrez une bouteille pour alimenter votre journal.</Empty> : (
          <div className="list small">
            {moves.map((m) => (
              <div key={m.id} className="mvt">
                <span><Link to={`/ma-cave/vin/${m.lineId}`}>{name(m.lineId)?.cuvee ?? 'Vin supprimé'}</Link><br /><span className="muted xs">{fmtDate(m.date)} · {m.type}{m.aVerifier ? ' · à vérifier' : ''}</span></span>
                <span className="num" style={{ textAlign: 'right' }}><b>{m.qty > 0 ? '+' : ''}{m.qty}</b><br /><span className="muted xs">{m.auteurRole === 'admin' ? 'Conseiller' : 'Vous'}</span></span>
                {name(m.lineId) && !name(m.lineId)!.supprimeLe
                  ? <button className="btn btn-line btn-sm" onClick={() => demanderAnnulation(m)} aria-label={`Annuler : ${m.type}, ${m.qty > 0 ? '+' : ''}${m.qty}, ${name(m.lineId)!.cuvee}, ${fmtDate(m.date)}`}>Annuler</button>
                  : <span />}
              </div>
            ))}
          </div>
        )
      ) : tasts.length === 0 ? <Empty title="Aucune dégustation">Chaque bouteille ouverte apparaît ici, avec sa note.</Empty> : (
        <div className="stack">
        <NoteLegend />
        <div className="list small">
          {tasts.map(({ t, m, l }) => (
            <div key={t.movementId} className="row-between" style={{ alignItems: 'start' }}>
              <div>
                <span className="dot" style={{ background: colorCss(l!.couleur), marginRight: 6 }} /><Link to={`/ma-cave/vin/${l!.id}`}>{l!.cuvee}</Link>
                <div className="muted xs">{fmtDate(m!.date)} · {Math.abs(m!.qty)} bouteille{Math.abs(m!.qty) > 1 ? 's' : ''} · {couleurLabel(l!.couleur)}</div>
                {t.commentaire && <div style={{ marginTop: 4 }}>{t.commentaire}</div>}
              </div>
              <div className="row" style={{ gap: 'var(--s2)', flexWrap: 'nowrap' }}>
                <NoteBadge note={t.note} />
                {(!t.auteur || t.auteur === store.session.id || store.session.role === 'admin') && (
                  <button className="btn btn-quiet btn-icon" onClick={() => setEditT(t)} title={t.note == null ? 'Noter' : 'Modifier'}
                    aria-label={`${t.note == null ? 'Noter' : 'Modifier'} la dégustation de ${l!.cuvee} du ${fmtDate(m!.date)}`}>{Icon.edit}</button>
                )}
              </div>
            </div>
          ))}
        </div>
        </div>
      )}
      {editT && <TastingSheet store={store} tasting={editT} onClose={() => setEditT(null)} />}
      {aConfirmer && (
        <Sheet title="Annuler cette ouverture ?" onClose={() => setAConfirmer(null)}>
          <div className="stack">
            <p>{Math.abs(aConfirmer.qty) > 1 ? 'Les bouteilles reviennent' : 'La bouteille revient'} en stock, et la dégustation que vous avez notée est retirée du journal.</p>
            <button className="btn btn-primary btn-block" onClick={() => { annuler(aConfirmer.id); setAConfirmer(null) }}>Annuler l'ouverture</button>
            <button className="btn btn-line btn-block" onClick={() => setAConfirmer(null)}>Ne rien changer</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}

export function Profil() {
  const { session, signOut } = useAuth()
  const { state } = useCaveCtx()
  const nav = useNavigate()
  const toast = useToast()
  const fiche = useAsync(() => remote.getClient(session!.clientId!), [session?.clientId])
  const abonnement = offre(fiche.data?.abonnement)
  const p = useMemo(() => profil(state.data), [state.data])
  const total = Object.values(p.byColor).reduce((s, n) => s + n, 0)

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ exporteLe: new Date().toISOString(), compte: { prenom: session?.prenom, nom: session?.nom, email: session?.email }, ...state.data }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ma-cave-export.json'; a.click(); URL.revokeObjectURL(a.href)
  }

  return (
    <div className="stack-lg">
      <h1>Mon profil</h1>
      <div className="panel stack">
        <div><b>{session?.prenom} {session?.nom}</b><div className="small muted">{session?.email}</div></div>
        {abonnement && <div className="small">Abonnement <b>{abonnement.nom}</b></div>}
      </div>

      <div className="panel stack">
        <h2>Mon profil de consommation</h2>
        {!p.seuilAtteint ? (
          <p className="small muted" style={{ margin: 0 }}>Votre profil s'affiche à partir de 10 dégustations enregistrées. Vous en avez {p.nDegustations} sur les 12 derniers mois.</p>
        ) : (
          <>
            <div className="kpis">
              <div className="kpi"><b className="num">{p.parMois}</b><span>bouteilles par mois</span></div>
              <div className="kpi"><b className="num">{p.partDansPeriode != null ? p.partDansPeriode + ' %' : 'Inconnu'}</b><span>bues dans leur période idéale</span></div>
            </div>
            {total > 0 && (
              <div>
                <div className="stripe" role="img" aria-label={Object.entries(p.byColor).map(([c, n]) => `${couleurLabel(c as never)} ${Math.round((n / total) * 100)} pour cent`).join(', ')}>
                  {COULEURS.filter((c) => p.byColor[c.value]).map((c) => <i key={c.value} style={{ width: `${(p.byColor[c.value] / total) * 100}%`, background: c.css }} />)}
                </div>
                <div className="legend">{COULEURS.filter((c) => p.byColor[c.value]).map((c) => <span key={c.value}><span className="dot" style={{ background: c.css }} />{c.label} {Math.round((p.byColor[c.value] / total) * 100)} %</span>)}</div>
              </div>
            )}
          </>
        )}
      </div>

      <MesDemandesVins />

      <div className="panel stack"><h2>Affichage</h2><ThemeToggle /></div>

      <div className="panel stack">
        <h2>Mes données</h2>
        <div className="row">
          <button className="btn btn-line" onClick={exportData}>Exporter mes données</button>
          <Link className="btn btn-line" to="/contact?objet=Autre&sujet=Suppression%20de%20mon%20compte">Demander la suppression du compte</Link>
        </div>
        <p className="xs muted" style={{ margin: 0 }}>Le partage de votre cave avec votre conseiller est une condition d'accès au service.</p>
      </div>

      <div className="row">
        <button className="btn btn-line" onClick={async () => { await signOut(); nav('/') }}>Se déconnecter</button>
        {isDemo && <button className="btn btn-quiet" onClick={async () => { resetDemo(); await clearLocalCache(); toast('Données de démonstration réinitialisées.'); setTimeout(() => location.assign(import.meta.env.BASE_URL), 600) }}>Réinitialiser la démo</button>}
      </div>
    </div>
  )
}
