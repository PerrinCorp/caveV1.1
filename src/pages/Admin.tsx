import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom'
import { Empty, Field, Icon, Loading, NoteBadge, Sheet, StatusBadge } from '../components/ui'
import { TastingSheet } from '../components/Sheets'
import { CaveProvider, useCaveCtx } from '../lib/cavectx'
import { useAsync } from '../lib/hooks'
import { useToast } from '../lib/toast'
import type { Article, ContactRequest, Service, SoireeRequest, Tasting, WineRequest } from '../lib/types'
import { AucuneDemande, STATUT_DEMANDE_VIN, ZONE_LIVRAISON } from '../components/WineRequests'
import { COULEURS, STATUTS, couleurLabel, fmtDate, fmtDateTime, fmtEuro, fmtNote, plural, profil, rows } from '../lib/wine'
import { remote } from '../data'
import type { ClientRow } from '../data/remote'
import { STATUT_SOIREE } from './Client'
import { finAcces, finAccesLabel } from '../lib/acces'

/** Repère de fin d'abonnement : visible dans les 30 jours et après la fin. */
function FinAccesBadge({ date }: { date?: string }) {
  const f = finAcces(date)
  if (!f || !(f.bientot || f.termine)) return null
  return <span className="badge" style={{ ['--c' as string]: f.termine ? 'var(--st-urgence)' : 'var(--st-rapidement)' }}>{finAccesLabel(f)}</span>
}

const STATUT_COMPTE = { invite: 'Invité', actif: 'Actif', desactive: 'Désactivé' } as const
const compteColor = { invite: 'var(--st-garde)', actif: 'var(--st-pret)', desactive: 'var(--st-nr)' } as const

export function AdminDashboard() {
  const clients = useAsync(() => remote.listClients(), [])
  const soirees = useAsync(() => remote.listSoirees(), [])
  const contacts = useAsync(() => remote.listContacts(), [])
  const demandes = useAsync(() => remote.listWineRequests(), [])
  const caves = useAsync(async () => {
    const list = await remote.listClients()
    return Promise.all(list.map(async (c) => ({ c, data: await remote.fetchCave(c.id) })))
  }, [])

  const c = clients.data ?? []
  const actifs = c.filter((x) => x.statut === 'actif')
  const bouteilles = c.reduce((s, x) => s + x.bouteilles, 0)
  const nouvelles = (soirees.data ?? []).filter((s) => s.statut === 'nouvelle')
  const msgs = (contacts.data ?? []).filter((m) => m.statut === 'nouveau')
  const vins = (demandes.data ?? []).filter((d) => d.statut === 'nouvelle')
  const opportunites = (caves.data ?? []).map(({ c, data }) => {
    const r = rows(data)
    return { c, urgents: r.filter((x) => x.qty > 0 && x.st === 'urgence' || x.qty > 0 && x.st === 'rapidement').length }
  }).filter((x) => x.urgents > 0)
  const inactifs = c.filter((x) => x.statut === 'actif' && x.derniereActivite && Date.now() - new Date(x.derniereActivite).getTime() > 60 * 86400000)

  if (clients.loading) return <Loading />
  return (
    <div className="stack-lg">
      <h1>Tableau de bord</h1>
      <div className="kpis" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
        <Link to="/admin/clients" className="kpi" style={{ textDecoration: 'none', color: 'inherit' }}><b className="num">{actifs.length} / {c.length}</b><span>{actifs.length > 1 ? 'clients actifs' : 'client actif'}, {plural(c.filter((x) => x.statut === 'invite').length, 'invitation')} en attente</span></Link>
        <div className="kpi"><b className="num">{bouteilles}</b><span>bouteilles gérées, toutes caves</span></div>
        <Link to="/admin/soirees" className="kpi" style={{ textDecoration: 'none', color: 'inherit' }}><b className="num">{nouvelles.length}</b><span>{nouvelles.length > 1 ? 'demandes' : 'demande'} de soirée à traiter</span></Link>
        <Link to="/admin/vins" className="kpi" style={{ textDecoration: 'none', color: 'inherit' }}><b className="num">{vins.length}</b><span>{vins.length > 1 ? 'demandes' : 'demande'} de vins à traiter</span></Link>
        <Link to="/admin/contacts" className="kpi" style={{ textDecoration: 'none', color: 'inherit' }}><b className="num">{msgs.length}</b><span>{msgs.length > 1 ? 'messages non lus' : 'message non lu'}</span></Link>
      </div>

      <div className="two-col">
        <div className="panel stack">
          <h2>Opportunités</h2>
          {opportunites.length === 0 && inactifs.length === 0 && <p className="muted small" style={{ margin: 0 }}>Rien à signaler.</p>}
          {opportunites.map(({ c, urgents }) => (
            <div key={c.id} className="row-between"><Link to={`/admin/clients/${c.id}/catalogue?statut=urgence%7Crapidement`}>{c.prenom} {c.nom}</Link><span className="small">{urgents} vin{urgents > 1 ? 's' : ''} à boire vite</span></div>
          ))}
          {inactifs.map((x) => <div key={x.id} className="row-between"><Link to={`/admin/clients/${x.id}`}>{x.prenom} {x.nom}</Link><span className="small muted">Inactif depuis plus de 60 jours</span></div>)}
        </div>
        <div className="panel stack">
          <h2>À traiter</h2>
          {nouvelles.map((s) => <div key={s.id} className="row-between"><Link to="/admin/soirees">{s.clientNom} : {s.typeSoiree}</Link><span className="small muted">{s.dateSouhaitee ? fmtDate(s.dateSouhaitee) : 'Date à fixer'}</span></div>)}
          {vins.map((d) => <div key={d.id} className="row-between"><Link to="/admin/vins">{d.clientNom ?? 'Client'} : demande de vins</Link><span className="small muted">{fmtDate(d.creeLe)}</span></div>)}
          {msgs.map((m) => <div key={m.id} className="row-between"><Link to="/admin/contacts">{m.nom} : {m.objet}</Link><span className="small muted">{fmtDate(m.creeLe)}</span></div>)}
          {!nouvelles.length && !msgs.length && !vins.length && <p className="muted small" style={{ margin: 0 }}>Rien en attente.</p>}
        </div>
      </div>
    </div>
  )
}

export function Clients() {
  const nav = useNavigate()
  const toast = useToast()
  const { data, loading, reload } = useAsync(() => remote.listClients(), [])
  const [q, setQ] = useState('')
  const [statut, setStatut] = useState('')
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const list = (data ?? []).filter((c) => (!statut || c.statut === statut) && `${c.prenom} ${c.nom} ${c.email}`.toLowerCase().includes(q.toLowerCase()))

  const create = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setBusy(true)
    try {
      const c = await remote.createClient({ prenom: String(f.get('prenom')), nom: String(f.get('nom')), email: String(f.get('email')).trim().toLowerCase(), telephone: String(f.get('tel') || '') || undefined })
      if (f.get('invite') === 'on') { await remote.invite(c.id); toast(`Invitation envoyée à ${c.email}.`) } else toast('Fiche client créée.')
      setCreating(false); reload()
    } catch (x) { toast((x as Error).message, { error: true }) } finally { setBusy(false) }
  }

  const toCsv = (rows_: ClientRow[]) => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
    const csv = ['Nom;Prénom;E-mail;Statut;Bouteilles;Fin d\'abonnement', ...rows_.map((c) => [c.nom, c.prenom, c.email, STATUT_COMPTE[c.statut], c.bouteilles, c.finAcces ? fmtDate(c.finAcces) : ''].map((x) => esc(String(x))).join(';'))].join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = 'clients.csv'; a.click(); URL.revokeObjectURL(a.href)
  }

  return (
    <div className="stack">
      <div className="row-between"><h1 style={{ margin: 0 }}>Clients</h1>
        <div className="row"><button className="btn btn-line btn-sm" onClick={() => toCsv(list)}>Exporter en CSV</button><button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>Inviter un client</button></div>
      </div>
      <div className="row">
        <input type="search" placeholder="Rechercher un nom ou un e-mail" aria-label="Rechercher un client" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 360 }} />
        <select aria-label="Statut" value={statut} onChange={(e) => setStatut(e.target.value)} style={{ width: 'auto' }}><option value="">Tous les statuts</option><option value="actif">Actif</option><option value="invite">Invité</option><option value="desactive">Désactivé</option></select>
      </div>
      {loading ? <Loading /> : list.length === 0 ? <Empty title="Aucun client" action={<button className="btn btn-primary" onClick={() => setCreating(true)}>Inviter un client</button>}>Créez une fiche client, puis envoyez l'invitation : c'est le seul moyen d'obtenir un compte.</Empty> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Client</th><th>Statut</th><th>Fin d'abonnement</th><th className="num">Bouteilles</th><th>Dernière activité</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="click" onClick={() => nav(`/admin/clients/${c.id}`)}>
                  <td><Link to={`/admin/clients/${c.id}`} onClick={(e) => e.stopPropagation()}><b>{c.prenom} {c.nom}</b></Link><div className="xs muted">{c.email}</div></td>
                  <td><span className="badge" style={{ ['--c' as string]: compteColor[c.statut] }}>{STATUT_COMPTE[c.statut]}</span></td>
                  <td><div className="stack" style={{ gap: 4 }}><span className="num">{c.finAcces ? fmtDate(c.finAcces) : <span className="muted">Non renseignée</span>}</span><FinAccesBadge date={c.finAcces} /></div></td>
                  <td className="num">{c.bouteilles}</td>
                  <td>{c.derniereActivite ? fmtDate(c.derniereActivite) : 'Aucune'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {creating && (
        <Sheet title="Inviter un client" onClose={() => setCreating(false)}>
          <form className="form-grid" onSubmit={create}>
            <div className="form-grid two"><Field label="Prénom"><input name="prenom" type="text" required /></Field><Field label="Nom"><input name="nom" type="text" required /></Field></div>
            <Field label="Adresse e-mail"><input name="email" type="email" required /></Field>
            <Field label="Téléphone (facultatif)"><input name="tel" type="tel" /></Field>
            <label className="check"><input name="invite" type="checkbox" defaultChecked /> Envoyer l'invitation maintenant (lien valable 7 jours)</label>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Création en cours' : 'Créer la fiche'}</button>
          </form>
        </Sheet>
      )}
    </div>
  )
}

/** Fiche client 360° : le conseiller travaille dans la cave du client avec tous les droits d'édition. */
export function Client360Layout() {
  const { clientId } = useParams()
  const { data: client, loading, reload } = useAsync(() => remote.getClient(clientId!), [clientId])
  const toast = useToast()
  if (loading) return <Loading />
  if (!client) return <Empty title="Client introuvable" action={<Link to="/admin/clients" className="btn btn-primary">Retour aux clients</Link>} />
  const tabs = [['', 'Synthèse'], ['catalogue', 'Cave'], ['consommation', 'Consommation'], ['vins', 'Demandes de vins'], ['soirees', 'Soirées'], ['notes', 'Notes internes'], ['journal', 'Journal']]
  return (
    <CaveProvider clientId={client.id}>
      <div className="stack">
        <Link to="/admin/clients" className="small">Tous les clients</Link>
        <div className="row-between">
          <div><h1 style={{ marginBottom: 4 }}>{client.prenom} {client.nom}</h1><div className="small muted">{client.email}{client.telephone ? ` · ${client.telephone}` : ''}</div></div>
          <div className="row">
            <span className="badge" style={{ ['--c' as string]: compteColor[client.statut] }}>{STATUT_COMPTE[client.statut]}</span>
            {client.statut === 'invite' && <button className="btn btn-line btn-sm" onClick={async () => { await remote.invite(client.id); toast('Invitation renvoyée.') }}>Renvoyer l'invitation</button>}
            {client.statut === 'actif' && <button className="btn btn-line btn-sm" onClick={async () => { await remote.setClientStatus(client.id, 'desactive'); toast('Accès désactivé.'); reload() }}>Désactiver l'accès</button>}
            {client.statut === 'desactive' && <button className="btn btn-line btn-sm" onClick={async () => { await remote.setClientStatus(client.id, 'actif'); toast('Accès réactivé.'); reload() }}>Réactiver l'accès</button>}
          </div>
        </div>
        <FinAccesPanel id={client.id} date={client.finAcces} onSaved={reload} />
        <nav className="tabs" aria-label="Fiche client">
          {tabs.map(([to, l]) => <NavLink key={to} to={to ? `/admin/clients/${client.id}/${to}` : `/admin/clients/${client.id}`} end={!to} style={{ textDecoration: 'none' }}>
            {({ isActive }) => <button role="tab" aria-selected={isActive} tabIndex={-1}>{l}</button>}
          </NavLink>)}
        </nav>
        <Outlet context={{ client }} />
      </div>
    </CaveProvider>
  )
}

/** Fin d'abonnement saisie par le conseiller (clients.fin_acces). Après cette date, l'accès est coupé côté serveur. */
function FinAccesPanel({ id, date, onSaved }: { id: string; date?: string; onSaved: () => void }) {
  const toast = useToast()
  const [v, setV] = useState(date ?? '')
  const [busy, setBusy] = useState(false)
  useEffect(() => setV(date ?? ''), [date])
  return (
    <form className="panel row" style={{ alignItems: 'end' }} onSubmit={async (e) => {
      e.preventDefault(); setBusy(true)
      try { await remote.setFinAcces(id, v || null); toast(v ? `Fin d'abonnement fixée au ${fmtDate(v)}.` : 'Fin d\'abonnement retirée.'); onSaved() }
      catch (x) { toast((x as Error).message, { error: true }) } finally { setBusy(false) }
    }}>
      <div className="field"><label htmlFor="fin-acces">Fin d'abonnement</label><input id="fin-acces" type="date" value={v} onChange={(e) => setV(e.target.value)} style={{ width: 'auto' }} /></div>
      <button className="btn btn-line btn-sm" disabled={busy || v === (date ?? '')}>Enregistrer</button>
      <div className="stack" style={{ gap: 4 }}>
        <FinAccesBadge date={date} />
        <span className="xs muted">{date ? `Accès jusqu'au ${fmtDate(date)} inclus, coupé ensuite.` : 'Sans date, l\'accès reste ouvert.'}</span>
      </div>
    </form>
  )
}

export function ClientSummary() {
  const { state } = useCaveCtx()
  const all = useMemo(() => rows(state.data), [state.data])
  const stock = all.filter((r) => r.qty > 0)
  const p = useMemo(() => profil(state.data), [state.data])
  const bouteilles = stock.reduce((s, r) => s + r.qty, 0)
  const priced = stock.filter((r) => r.line.prix != null)
  const valeur = priced.reduce((s, r) => s + r.qty * r.line.prix!, 0)
  const urgents = stock.filter((r) => r.st === 'urgence' || r.st === 'rapidement')
  return (
    <div className="stack-lg">
      <div className="kpis">
        <div className="kpi"><b className="num">{bouteilles}</b><span>bouteilles, {stock.length} références</span></div>
        <div className="kpi"><b className="num">{priced.length ? fmtEuro(valeur) : 'Non calculée'}</b><span>valeur à l'achat</span></div>
        <div className="kpi"><b className="num">{p.parMois}</b><span>bouteilles bues par mois (12 mois)</span></div>
        <div className="kpi"><b className="num">{p.partDansPeriode != null ? p.partDansPeriode + ' %' : 'Inconnu'}</b><span>bues dans leur période idéale</span></div>
      </div>
      <div className="two-col">
        <div className="panel stack">
          <h2>Alertes</h2>
          {urgents.length === 0 ? <p className="small muted" style={{ margin: 0 }}>Aucun vin à boire en urgence.</p> : urgents.map((r) => (
            <div key={r.line.id} className="row-between"><Link to={`/admin/clients/${r.line.clientId}/vin/${r.line.id}`}>{r.line.cuvee}</Link><StatusBadge st={r.st} /></div>
          ))}
        </div>
        <div className="panel stack">
          <h2>Profil de consommation</h2>
          {!p.seuilAtteint ? <p className="small muted" style={{ margin: 0 }}>Affiché à partir de 10 dégustations : {p.nDegustations} sur 12 mois.</p> : (
            <div className="legend">{COULEURS.filter((c) => p.byColor[c.value]).map((c) => <span key={c.value}><span className="dot" style={{ background: c.css }} />{c.label} {p.byColor[c.value]}</span>)}</div>
          )}
          {Object.keys(p.byRegion).length > 0 && <p className="small" style={{ margin: 0 }}>Régions principales : {Object.entries(p.byRegion).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([r]) => r).join(', ')}</p>}
        </div>
      </div>
    </div>
  )
}

export function ClientConsumption() {
  const { state, store } = useCaveCtx()
  const [editT, setEditT] = useState<Tasting | null>(null)
  const d = state.data
  const items = d.tastings.map((t) => ({ t, m: d.movements.find((x) => x.id === t.movementId), l: d.lines.find((x) => x.id === t.lineId) })).filter((x) => x.m && x.l).sort((a, b) => b.m!.date.localeCompare(a.m!.date))
  if (!items.length) return <Empty title="Aucune dégustation">Le client n'a pas encore ouvert de bouteille.</Empty>
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Date</th><th>Vin</th><th>Qté</th><th>Note</th><th>Commentaire</th><th>Ressenti</th><th /></tr></thead>
        <tbody>{items.map(({ t, m, l }) => (
          <tr key={t.id}>
            <td>{fmtDate(m!.date)}</td><td><Link to={`/admin/clients/${l!.clientId}/vin/${l!.id}`}>{l!.cuvee}</Link><div className="xs muted">{couleurLabel(l!.couleur)}</div></td>
            <td className="num">{Math.abs(m!.qty)}</td><td><NoteBadge note={t.note} /></td><td>{t.commentaire}</td>
            <td>{t.ressenti === 'trop_tot' ? 'Trop tôt' : t.ressenti === 'trop_tard' ? 'Trop tard' : t.ressenti === 'parfait' ? 'Parfait' : ''}</td>
            <td><button className="btn btn-quiet btn-icon" onClick={() => setEditT(t)} title="Modifier" aria-label={`Modifier la dégustation de ${l!.cuvee} du ${fmtDate(m!.date)}`}>{Icon.edit}</button></td>
          </tr>))}
        </tbody>
      </table>
      {editT && <TastingSheet store={store} tasting={editT} onClose={() => setEditT(null)} />}
    </div>
  )
}

export function ClientNotes() {
  const { clientId } = useParams()
  const { data, reload } = useAsync(() => remote.listNotes(clientId!), [clientId])
  const [t, setT] = useState('')
  return (
    <div className="stack">
      <p className="small muted">Ces notes ne sont jamais visibles par le client.</p>
      <form className="stack" onSubmit={async (e) => { e.preventDefault(); if (t.trim()) { await remote.addNote(clientId!, t.trim()); setT(''); reload() } }}>
        <Field label="Nouvelle note"><textarea value={t} onChange={(e) => setT(e.target.value)} /></Field>
        <div><button className="btn btn-primary btn-sm" disabled={!t.trim()}>Ajouter la note</button></div>
      </form>
      <div className="list">{(data ?? []).map((n) => <div key={n.id}><div className="xs muted">{fmtDate(n.creeLe)}</div><p style={{ margin: 0 }}>{n.texte}</p></div>)}</div>
    </div>
  )
}

export function ClientJournal() {
  const { clientId } = useParams()
  const { data, loading } = useAsync(() => remote.listAudit(clientId!), [clientId])
  if (loading) return <Loading />
  if (!data?.length) return <Empty title="Journal vide">Les créations et modifications de la cave apparaissent ici, avec leur auteur.</Empty>
  return (
    <div className="table-wrap"><table><thead><tr><th>Date</th><th>Auteur</th><th>Modification</th></tr></thead>
      <tbody>{data.map((a) => <tr key={a.id}><td>{fmtDateTime(a.date)}</td><td>{a.auteurRole === 'admin' ? 'Conseiller' : 'Client'}</td><td>{a.resume}</td></tr>)}</tbody></table></div>
  )
}

function SoireeList({ clientId }: { clientId?: string }) {
  const toast = useToast()
  const { data, loading, reload } = useAsync(() => remote.listSoirees(clientId), [clientId])
  if (loading) return <Loading />
  if (!data?.length) return <Empty title="Aucune demande de soirée" />
  const change = async (s: SoireeRequest, patch: Partial<SoireeRequest>) => { await remote.updateSoiree(s.id, patch); toast('Demande mise à jour.'); reload() }
  return (
    <div className="stack">
      {data.map((s) => (
        <div key={s.id} className="panel stack">
          <div className="row-between"><div><b>{s.clientNom ?? 'Client'}</b> · {s.typeSoiree}</div>
            <select aria-label="Statut de la demande" value={s.statut} onChange={(e) => change(s, { statut: e.target.value as SoireeRequest['statut'] })} style={{ width: 'auto' }}>
              {Object.entries(STATUT_SOIREE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="small muted">{s.dateSouhaitee ? fmtDate(s.dateSouhaitee) : 'Date à fixer'} · {s.invites ?? '?'} invités · budget vins : {s.budgetVins ?? 'non précisé'}{s.utiliserCave ? ' · veut utiliser sa cave' : ''}</div>
          {s.menu && <div className="small">Menu : {s.menu}</div>}
          {s.remarques && <div className="small">Remarques : {s.remarques}</div>}
          <div className="row"><label className="small" htmlFor={'dv' + s.id}>Référence du devis</label><input id={'dv' + s.id} type="text" defaultValue={s.referenceDevis ?? ''} style={{ maxWidth: 200 }} onBlur={(e) => { if (e.target.value !== (s.referenceDevis ?? '')) void change(s, { referenceDevis: e.target.value }) }} /></div>
        </div>
      ))}
    </div>
  )
}
export const ClientSoirees = () => { const { clientId } = useParams(); return <SoireeList clientId={clientId} /> }
export const AllSoirees = () => <div className="stack"><h1>Demandes de soirée</h1><SoireeList /></div>

function WineRequestList({ clientId }: { clientId?: string }) {
  const toast = useToast()
  const { data, loading, reload } = useAsync(() => remote.listWineRequests(clientId), [clientId])
  if (loading) return <Loading />
  if (!data?.length) return <AucuneDemande />
  const change = async (r: WineRequest, statut: WineRequest['statut']) => {
    try { await remote.updateWineRequest(r.id, statut); toast('Demande mise à jour.'); reload() } catch (x) { toast((x as Error).message, { error: true }) }
  }
  return (
    <div className="stack">
      {data.map((r) => (
        <div key={r.id} className="panel stack">
          <div className="row-between">
            <div>
              {clientId ? <b>Demande du {fmtDate(r.creeLe)}</b> : <><Link to={`/admin/clients/${r.clientId}`}><b>{r.clientNom ?? 'Client'}</b></Link><span className="small muted"> · {fmtDate(r.creeLe)}</span></>}
            </div>
            <select aria-label="Statut de la demande" value={r.statut} onChange={(e) => change(r, e.target.value as WineRequest['statut'])} style={{ width: 'auto' }}>
              {Object.entries(STATUT_DEMANDE_VIN).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{r.recherche}</p>
          <div className="small muted">Budget : {r.budget} · Commune : {r.commune}{r.delai ? ` · Délai : ${r.delai}` : ''}</div>
          {!clientId && <div><Link className="btn btn-line btn-sm" to={`/admin/clients/${r.clientId}/vins`}>Voir la fiche client</Link></div>}
        </div>
      ))}
    </div>
  )
}
export const ClientWineRequests = () => { const { clientId } = useParams(); return <WineRequestList clientId={clientId} /> }

/** Paramètre du site affiché dans le formulaire « Demander des vins ». */
function MinimumCommande() {
  const toast = useToast()
  const { data, reload } = useAsync(() => remote.getSettings(), [])
  const [v, setV] = useState<string | null>(null)
  const value = v ?? data?.minimumCommande ?? ''
  return (
    <form className="panel row" style={{ alignItems: 'end' }} onSubmit={async (e) => {
      e.preventDefault()
      try { await remote.saveSettings({ minimumCommande: value.trim() || null }); toast('Minimum de commande enregistré.'); setV(null); reload() }
      catch (x) { toast((x as Error).message, { error: true }) }
    }}>
      <div className="field grow" style={{ maxWidth: 360 }}>
        <label htmlFor="min-cmd">Minimum de commande</label>
        <input id="min-cmd" type="text" value={value} placeholder="Par exemple : 150 euros" onChange={(e) => setV(e.target.value)} />
      </div>
      <button className="btn btn-line btn-sm" disabled={value === (data?.minimumCommande ?? '')}>Enregistrer</button>
      <p className="xs muted" style={{ margin: 0, flexBasis: '100%' }}>Affiché aux abonnés avant l'envoi, avec la zone : {ZONE_LIVRAISON} {data && !data.minimumCommande ? 'Tant qu\'il est vide, le formulaire affiche « à fournir ».' : ''}</p>
    </form>
  )
}

export const AllWineRequests = () => (
  <div className="stack">
    <h1>Demandes de vins</h1>
    <MinimumCommande />
    <WineRequestList />
  </div>
)

export function Contacts() {
  const { data, loading, reload } = useAsync(() => remote.listContacts(), [])
  const clients = useAsync(() => remote.listClients(), [])
  if (loading) return <Loading />
  const known = (email: string) => clients.data?.find((c) => c.email.toLowerCase() === email.toLowerCase())
  const labels: Record<ContactRequest['statut'], string> = { nouveau: 'Nouveau', en_cours: 'En cours', traite: 'Traité' }
  return (
    <div className="stack">
      <h1>Messages</h1>
      {!data?.length ? <Empty title="Aucun message">Les demandes du formulaire de contact arrivent ici.</Empty> : data.map((m) => {
        const c = known(m.email)
        return (
          <div key={m.id} className="panel stack">
            <div className="row-between"><div><b>{m.nom}</b> · {m.objet}<div className="xs muted">{m.email}{m.telephone ? ` · ${m.telephone}` : ''} · {fmtDateTime(m.creeLe)}</div></div>
              <select aria-label="Statut du message" value={m.statut} onChange={async (e) => { await remote.updateContact(m.id, e.target.value as ContactRequest['statut']); reload() }} style={{ width: 'auto' }}>
                {Object.entries(labels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{m.message}</p>
            <div className="row">
              <a className="btn btn-line btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent('Re : ' + m.objet)}`}>Répondre par e-mail</a>
              {c && <Link className="btn btn-line btn-sm" to={`/admin/clients/${c.id}`}>Voir la fiche de {c.prenom}</Link>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const CATS = ['Conseils de garde', 'Régions et appellations', 'Accords mets-vins', 'Coups de cœur', 'Actualités']
export function Content() {
  const [tab, setTab] = useState<'services' | 'articles'>('services')
  const services = useAsync(() => remote.listServices(true), [])
  const articles = useAsync(() => remote.listArticles(true), [])
  const toast = useToast()
  const [editS, setEditS] = useState<Partial<Service> | null>(null)
  const [editA, setEditA] = useState<Partial<Article> | null>(null)
  useEffect(() => { document.title = 'Contenu du site | Ma cave' }, [])

  return (
    <div className="stack">
      <h1>Contenu du site</h1>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'services'} onClick={() => setTab('services')}>Services</button>
        <button role="tab" aria-selected={tab === 'articles'} onClick={() => setTab('articles')}>Articles</button>
      </div>
      {tab === 'services' ? (
        <div className="stack">
          <div><button className="btn btn-primary btn-sm" onClick={() => setEditS({ titre: '', visible: true, tarif: 'Sur devis' })}>Nouveau service</button></div>
          <div className="table-wrap"><table><thead><tr><th>Service</th><th>Tarif</th><th>Accueil</th><th>Visible</th><th /></tr></thead>
            <tbody>{(services.data ?? []).map((s) => <tr key={s.id}><td><b>{s.titre}</b><div className="xs muted">{s.resume}</div></td><td>{s.tarif}</td><td>{s.misEnAvant ? 'Mis en avant' : ''}</td><td>{s.visible ? 'Oui' : 'Masqué'}</td><td><button className="btn btn-quiet btn-sm" onClick={() => setEditS(s)}>Modifier</button></td></tr>)}</tbody></table></div>
        </div>
      ) : (
        <div className="stack">
          <div><button className="btn btn-primary btn-sm" onClick={() => setEditA({ titre: '', categorie: CATS[0], statut: 'brouillon' })}>Nouvel article</button></div>
          <div className="table-wrap"><table><thead><tr><th>Article</th><th>Catégorie</th><th>Statut</th><th /></tr></thead>
            <tbody>{(articles.data ?? []).map((a) => <tr key={a.id}><td><b>{a.titre}</b></td><td>{a.categorie}</td><td>{{ brouillon: 'Brouillon', programme: 'Programmé', publie: 'Publié', archive: 'Archivé' }[a.statut]}</td><td><button className="btn btn-quiet btn-sm" onClick={() => setEditA(a)}>Modifier</button></td></tr>)}</tbody></table></div>
        </div>
      )}

      {editS && (
        <Sheet title={editS.id ? 'Modifier le service' : 'Nouveau service'} onClose={() => setEditS(null)}>
          <form className="form-grid" onSubmit={async (e) => {
            e.preventDefault(); const f = new FormData(e.currentTarget)
            await remote.saveService({ ...editS, titre: String(f.get('titre')), resume: String(f.get('resume')), description: String(f.get('description')), tarif: String(f.get('tarif')), misEnAvant: f.get('av') === 'on', visible: f.get('vis') === 'on' })
            toast('Service enregistré.'); setEditS(null); services.reload()
          }}>
            <Field label="Titre"><input name="titre" type="text" required defaultValue={editS.titre} /></Field>
            <Field label="Résumé"><input name="resume" type="text" defaultValue={editS.resume} /></Field>
            <Field label="Description"><textarea name="description" rows={6} defaultValue={editS.description} /></Field>
            <Field label="Tarif ou mention"><input name="tarif" type="text" defaultValue={editS.tarif} /></Field>
            <label className="check"><input name="av" type="checkbox" defaultChecked={editS.misEnAvant} /> Mettre en avant sur l'accueil</label>
            <label className="check"><input name="vis" type="checkbox" defaultChecked={editS.visible ?? true} /> Visible sur le site</label>
            <button className="btn btn-primary">Enregistrer</button>
          </form>
        </Sheet>
      )}
      {editA && (
        <Sheet title={editA.id ? 'Modifier l\'article' : 'Nouvel article'} onClose={() => setEditA(null)}>
          <form className="form-grid" onSubmit={async (e) => {
            e.preventDefault(); const f = new FormData(e.currentTarget)
            await remote.saveArticle({ ...editA, titre: String(f.get('titre')), extrait: String(f.get('extrait')), contenu: String(f.get('contenu')), categorie: String(f.get('cat')), statut: String(f.get('statut')) as Article['statut'] })
            toast('Article enregistré.'); setEditA(null); articles.reload()
          }}>
            <Field label="Titre"><input name="titre" type="text" required defaultValue={editA.titre} /></Field>
            <Field label="Catégorie"><select name="cat" defaultValue={editA.categorie}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Extrait"><input name="extrait" type="text" defaultValue={editA.extrait} /></Field>
            <Field label="Contenu" hint="Séparez les paragraphes par une ligne vide"><textarea name="contenu" rows={10} defaultValue={editA.contenu} /></Field>
            <Field label="Statut"><select name="statut" defaultValue={editA.statut}><option value="brouillon">Brouillon</option><option value="programme">Programmé</option><option value="publie">Publié</option><option value="archive">Archivé</option></select></Field>
            <button className="btn btn-primary">Enregistrer</button>
          </form>
        </Sheet>
      )}
    </div>
  )
}
export { STATUTS }
