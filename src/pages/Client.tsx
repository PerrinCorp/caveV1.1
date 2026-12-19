import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Empty, Field, Icon, Loading, NoteBadge, NoteLegend, Sheet, StatusBadge, colorCss, Frise } from '../components/ui'
import { OpenSheet, TastingSheet } from '../components/Sheets'
import { ThemeToggle } from '../lib/theme'
import { useAuth } from '../lib/auth'
import { useCaveCtx } from '../lib/cavectx'
import { useAsync } from '../lib/hooks'
import { useToast } from '../lib/toast'
import type { Tasting } from '../lib/types'
import { COULEURS, STATUTS, couleurLabel, fmtDate, fmtEuro, fmtMillesime, fmtNote, mvtLabel, profil, rows, today, type Row } from '../lib/wine'
import { remote, isDemo } from '../data'
import { Photo } from '../lib/photos'
import { clearLocalCache } from '../data/store'
import { resetDemo } from '../data/demo'
import { OBJET_ACCES, contactUrl, finAcces } from '../lib/acces'
import { CONSEIL_CARAFE } from '../content/service'
import { DemandeVinsButton, MesDemandesVins } from '../components/WineRequests'

export function Dashboard() {
  const { state, store } = useCaveCtx()
  const { session } = useAuth()
  const [opening, setOpening] = useState<Row | null>(null)
  const soirees = useAsync(() => remote.listSoirees(session!.clientId!), [session?.clientId])
  const fiche = useAsync(() => remote.getClient(session!.clientId!), [session?.clientId])
  const fin = finAcces(fiche.data?.finAcces)
  const all = useMemo(() => rows(state.data), [state.data])
  const A = new Date().getFullYear()
  const monthStart = new Date(); monthStart.setDate(1)
  const stock = all.filter((r) => r.qty > 0)
  const bottles = stock.reduce((s, r) => s + r.qty, 0)
  const bues = state.data.movements.filter((m) => m.type === 'Consommation' && !m.supprimeLe && new Date(m.date) >= monthStart).reduce((s, m) => s + Math.abs(m.qty), 0)
  const priced = stock.filter((r) => r.line.prix != null)
  const valeur = priced.reduce((s, r) => s + r.qty * (r.line.prix ?? 0), 0)
  const parCouleur = COULEURS.map((c) => ({ ...c, n: stock.filter((r) => r.line.couleur === c.value).reduce((s, r) => s + r.qty, 0) })).filter((c) => c.n > 0)
  const urgents = stock.filter((r) => ['urgence', 'rapidement', 'apogee'].includes(r.st)).sort((a, b) => STATUTS[a.st].rank - STATUTS[b.st].rank || (a.line.fin ?? 9999) - (b.line.fin ?? 9999)).slice(0, 5)
  const alertes = stock.filter((r) => r.line.fin != null && r.line.fin <= A)
  const recents = [...state.data.movements].filter((m) => !m.supprimeLe).sort((a, b) => b.creeLe.localeCompare(a.creeLe)).slice(0, 6)
  const next = (soirees.data ?? []).find((s) => s.statut === 'nouvelle' || s.statut === 'devis_envoye' || s.statut === 'confirmee')

  const tonight = urgents[0]
  if (state.loading && !all.length) return <Loading />
  return (
    <div className="stack-lg">
      <section className="dash-hero on-photo" aria-labelledby="dash-title">
        <div className="ph"><Photo k="cave-bouteilles" priority sizes="(min-width: 900px) 70vw, 100vw" /></div>
        <div className="dash-hero-inner">
          <div className="stack">
            <h1 id="dash-title">{new Date().getHours() >= 18 || new Date().getHours() < 5 ? 'Bonsoir' : 'Bonjour'} {session?.prenom}</h1>
            <p className="muted" style={{ margin: 0 }}>{bottles} bouteille{bottles > 1 ? 's' : ''} en cave{urgents.length ? `, dont ${urgents.length} à ouvrir bientôt` : ''}.</p>
          </div>
          {tonight ? (
            <div className="glass glass-card">
              <span className="tonight-label">Ce soir, ouvrez</span>
              <div className="row-between" style={{ alignItems: 'start' }}>
                <div style={{ minWidth: 0 }}>
                  <Link to={`/ma-cave/vin/${tonight.line.id}`} className="display" style={{ fontSize: 22, textDecoration: 'none' }}>{tonight.line.cuvee}</Link>
                  <div className="small muted">{tonight.line.domaine} · {fmtMillesime(tonight.line.millesime)} · {tonight.qty} en stock</div>
                </div>
                <StatusBadge st={tonight.st} />
              </div>
              <Frise line={tonight.line} />
              {tonight.line.carafer && <p className="tonight-tip">{CONSEIL_CARAFE}</p>}
              <div><button className="btn btn-light btn-sm" onClick={() => setOpening(tonight)}>J'ouvre cette bouteille</button></div>
            </div>
          ) : (
            <div className="glass glass-card">
              <span className="tonight-label">Ce soir</span>
              <p style={{ margin: 0 }}>Aucun vin ne presse. Renseignez la période idéale de vos vins pour recevoir des conseils.</p>
            </div>
          )}
        </div>
      </section>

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
                  <button className="btn btn-line btn-sm" onClick={() => setOpening(r)} aria-label={`J'ouvre une bouteille de ${r.line.cuvee}`}>J'ouvre</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="kpis compact">
        <div className="kpi"><b className="num">{bottles}</b><span>bouteilles</span></div>
        <div className="kpi"><b className="num">{stock.length}</b><span>références</span></div>
        <div className="kpi"><b className="num">{bues}</b><span>bues ce mois-ci</span></div>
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

      <section className="stack">
        <h2>Mes soirées</h2>
        {next ? (
          <div className="panel row-between">
            <div><b>{next.typeSoiree ?? 'Soirée'}</b><div className="small muted">{next.dateSouhaitee ? fmtDate(next.dateSouhaitee) : 'Date à fixer'} · {next.invites ?? '?'} invités</div></div>
            <span className="badge" style={{ ['--c' as string]: 'var(--st-garde)' }}>{STATUT_SOIREE[next.statut]}</span>
          </div>
        ) : <p className="muted small">Aucune soirée en cours. <Link to="/ma-cave/soirees?nouvelle=1">Demander une soirée</Link></p>}
      </section>

      {opening && <OpenSheet store={store} line={opening.line} stock={opening.qty} onClose={() => setOpening(null)} />}
    </div>
  )
}

export const STATUT_SOIREE: Record<string, string> = { nouvelle: 'Nouvelle', devis_envoye: 'Devis envoyé', confirmee: 'Confirmée', realisee: 'Réalisée', annulee: 'Annulée' }

export function Journal() {
  const { state, store } = useCaveCtx()
  const [tab, setTab] = useState<'mouvements' | 'degustations'>('mouvements')
  const [type, setType] = useState('')
  const [periode, setPeriode] = useState('')
  const [color, setColor] = useState('')
  const [editT, setEditT] = useState<Tasting | null>(null)
  const since = periode ? new Date(Date.now() - Number(periode) * 86400000) : null
  const d = state.data
  const name = (id: string) => d.lines.find((l) => l.id === id)

  const moves = d.movements.filter((m) => !m.supprimeLe && (!type || m.type === type) && (!since || new Date(m.date) >= since)).sort((a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe))
  const tasts = d.tastings.map((t) => ({ t, m: d.movements.find((x) => x.id === t.movementId), l: name(t.lineId) })).filter((x) => x.m && x.l && (!since || new Date(x.m.date) >= since) && (!color || x.l.couleur === color)).sort((a, b) => b.m!.date.localeCompare(a.m!.date))
  const types = [...new Set(d.movements.map((m) => m.type))]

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
              <div key={m.id} className="row-between">
                <span><Link to={`/ma-cave/vin/${m.lineId}`}>{name(m.lineId)?.cuvee ?? 'Vin supprimé'}</Link><br /><span className="muted xs">{fmtDate(m.date)} · {m.type}{m.aVerifier ? ' · à vérifier' : ''}</span></span>
                <span className="num" style={{ textAlign: 'right' }}><b>{m.qty > 0 ? '+' : ''}{m.qty}</b><br /><span className="muted xs">{m.auteurRole === 'admin' ? 'Conseiller' : 'Vous'}</span></span>
              </div>
            ))}
          </div>
        )
      ) : tasts.length === 0 ? <Empty title="Aucune dégustation">Chaque bouteille ouverte apparaît ici, avec sa note.</Empty> : (
        <div className="stack">
        <NoteLegend />
        <div className="list small">
          {tasts.map(({ t, m, l }) => (
            <div key={t.id} className="row-between" style={{ alignItems: 'start' }}>
              <div>
                <span className="dot" style={{ background: colorCss(l!.couleur), marginRight: 6 }} /><Link to={`/ma-cave/vin/${l!.id}`}>{l!.cuvee}</Link>
                <div className="muted xs">{fmtDate(m!.date)} · {Math.abs(m!.qty)} bouteille{Math.abs(m!.qty) > 1 ? 's' : ''} · {couleurLabel(l!.couleur)}</div>
                {t.commentaire && <div style={{ marginTop: 4 }}>{t.commentaire}</div>}
              </div>
              <div className="row" style={{ gap: 'var(--s2)', flexWrap: 'nowrap' }}>
                <NoteBadge note={t.note} />
                {(t.auteur === store.session.id || store.session.role === 'admin') && (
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
    </div>
  )
}

export function Soirees() {
  const { session } = useAuth()
  const [sp, setSp] = useSearchParams()
  const toast = useToast()
  const { data, loading, reload } = useAsync(() => remote.listSoirees(session!.clientId!), [session?.clientId])
  const [busy, setBusy] = useState(false)
  const show = sp.get('nouvelle') === '1'

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    try {
      await remote.createSoiree({
        clientId: session!.clientId!, dateSouhaitee: String(f.get('date') || '') || undefined, invites: Number(f.get('invites')) || undefined,
        typeSoiree: String(f.get('type')), menu: String(f.get('menu') || '') || undefined, budgetVins: String(f.get('budget') || '') || undefined,
        utiliserCave: f.get('cave') === 'on', remarques: String(f.get('remarques') || '') || undefined,
      })
      toast('Demande envoyée. Vous recevez un accusé de réception par e-mail.')
      setSp({}); reload()
    } catch (x) { toast((x as Error).message, { error: true }) } finally { setBusy(false) }
  }

  return (
    <div className="stack">
      <div className="row-between"><h1 style={{ margin: 0 }}>Mes soirées</h1><button className="btn btn-primary btn-sm" onClick={() => setSp({ nouvelle: '1' })}>Demander une soirée</button></div>
      {loading ? <Loading /> : (data ?? []).length === 0 ? (
        <Empty title="Aucune demande de soirée" action={<button className="btn btn-primary" onClick={() => setSp({ nouvelle: '1' })}>Demander une soirée</button>}>Un dîner, un anniversaire, une réception : je compose les accords avec votre menu.</Empty>
      ) : (
        <div className="stack">
          {data!.map((s) => (
            <div key={s.id} className="panel stack">
              <div className="row-between"><b>{s.typeSoiree ?? 'Soirée'}</b><span className="badge" style={{ ['--c' as string]: s.statut === 'annulee' ? 'var(--st-nr)' : 'var(--st-garde)' }}>{STATUT_SOIREE[s.statut]}</span></div>
              <div className="small muted">{s.dateSouhaitee ? fmtDate(s.dateSouhaitee) : 'Date à fixer'} · {s.invites ?? '?'} invités{s.referenceDevis ? ` · devis ${s.referenceDevis}` : ''}</div>
              {s.menu && <div className="small">Menu : {s.menu}</div>}
              {(s.statut === 'nouvelle' || s.statut === 'devis_envoye') && (
                <div><button className="btn btn-line btn-sm" onClick={async () => { await remote.updateSoiree(s.id, { statut: 'annulee' }); toast('Demande annulée.'); reload() }}>Annuler la demande</button></div>
              )}
              {s.statut === 'confirmee' && <p className="xs muted" style={{ margin: 0 }}>Une soirée confirmée s'annule en contactant directement votre conseiller.</p>}
            </div>
          ))}
        </div>
      )}
      {show && (
        <Sheet title="Demander une soirée" onClose={() => setSp({})}>
          <form className="form-grid" onSubmit={submit}>
            <p className="small muted" style={{ margin: 0 }}>Vos coordonnées sont reprises de votre compte : {session?.prenom} {session?.nom}, {session?.email}.</p>
            <div className="form-grid two">
              <Field label="Date souhaitée"><input name="date" type="date" min={today()} /></Field>
              <Field label="Nombre d'invités"><input name="invites" type="number" min={1} inputMode="numeric" /></Field>
            </div>
            <Field label="Type de soirée"><select name="type">{['Dîner privé', 'Anniversaire ou fête', 'Réception', 'Autre'].map((t) => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Menu prévu ou type de cuisine"><input name="menu" type="text" /></Field>
            <Field label="Budget indicatif pour les vins"><input name="budget" type="text" placeholder="Par exemple : 300 à 400 euros" /></Field>
            <label className="check"><input name="cave" type="checkbox" /> Je souhaite utiliser des vins de ma cave</label>
            <Field label="Remarques"><textarea name="remarques" /></Field>
            <label className="check"><input type="checkbox" required /> J'accepte que ces informations servent à traiter ma demande. Aucun paiement en ligne : la prestation est réglée sur devis.</label>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Envoi en cours' : 'Envoyer la demande'}</button>
          </form>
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
