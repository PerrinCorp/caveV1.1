import { useState, type FormEvent } from 'react'
import { remote } from '../data'
import { useAuth } from '../lib/auth'
import { useAsync } from '../lib/hooks'
import { useToast } from '../lib/toast'
import type { WineRequest } from '../lib/types'
import { fmtDate } from '../lib/wine'
import { AFournir } from './BienServir'
import { Empty, Field, Loading, Sheet } from './ui'

export const STATUT_DEMANDE_VIN: Record<WineRequest['statut'], string> = {
  nouvelle: 'Nouvelle', en_cours: 'En cours', proposee: 'Proposition envoyée', livree: 'Livrée', annulee: 'Annulée',
}
export const statutDemandeColor: Record<WineRequest['statut'], string> = {
  nouvelle: 'var(--st-garde)', en_cours: 'var(--st-rapidement)', proposee: 'var(--st-apogee)', livree: 'var(--st-pret)', annulee: 'var(--st-nr)',
}
/** Zone de livraison et de déplacement : la commune suffit, Benjamin juge (pas de géolocalisation). */
export const ZONE_LIVRAISON = 'Livraison et déplacement uniquement dans un rayon de 25 km autour de Liège. Au-delà, Benjamin ne se déplace pas.'

export function DemandeVinBadge({ statut }: { statut: WineRequest['statut'] }) {
  return <span className="badge" style={{ ['--c' as string]: statutDemandeColor[statut] }}>{STATUT_DEMANDE_VIN[statut]}</span>
}

/** Formulaire « Demander des vins » (tiroir), conditions affichées avant l'envoi. */
export function DemandeVinsSheet({ onClose, onSent }: { onClose: () => void; onSent?: () => void }) {
  const { session } = useAuth()
  const toast = useToast()
  const settings = useAsync(() => remote.getSettings(), [])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const val = (k: string) => String(f.get(k) ?? '').trim()
    if (!val('budget') || !val('recherche') || !val('commune')) { setErr('Indiquez votre budget, ce que vous recherchez et la commune de livraison.'); return }
    if (f.get('conditions') !== 'on') { setErr('Cochez « J\'ai lu ces conditions » pour envoyer la demande.'); return }
    setBusy(true); setErr(null)
    try {
      await remote.createWineRequest({ clientId: session!.clientId!, budget: val('budget'), recherche: val('recherche'), commune: val('commune'), delai: val('delai') || undefined })
      toast('Demande envoyée à Benjamin. Vous suivez son avancement dans votre profil.')
      onSent?.(); onClose()
    } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }

  const min = settings.data?.minimumCommande
  return (
    <Sheet title="Demander des vins" onClose={onClose}>
      <form className="form-grid" onSubmit={submit} noValidate>
        <p className="small muted" style={{ margin: 0 }}>Dites-moi ce que vous cherchez : je trouve les vins et je vous fais une proposition. Le règlement se fait hors site.</p>
        <Field label="Budget" hint="Un montant en euros, ou une fourchette. Par exemple : 150 euros, ou 200 à 300 euros."><input name="budget" type="text" required maxLength={200} /></Field>
        <Field label="Ce que vous recherchez" hint="Style, couleur, occasion, quantité."><textarea name="recherche" required maxLength={5000} rows={4} /></Field>
        <div className="form-grid two">
          <Field label="Commune de livraison"><input name="commune" type="text" required maxLength={200} autoComplete="address-level2" /></Field>
          <Field label="Délai souhaité (facultatif)"><input name="delai" type="text" maxLength={200} placeholder="Par exemple : avant le 20 juin" /></Field>
        </div>
        <div className="panel stack conditions" role="group" aria-labelledby="cond-title">
          <h3 id="cond-title" style={{ margin: 0 }}>Conditions</h3>
          <ul className="small" style={{ margin: 0, paddingLeft: 20 }}>
            <li>Minimum de commande : {settings.loading ? '…' : min ? <b>{min}</b> : <AFournir quoi="Montant" />}</li>
            <li>{ZONE_LIVRAISON}</li>
          </ul>
          <label className="check"><input name="conditions" type="checkbox" required /> J'ai lu ces conditions</label>
        </div>
        {err && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600, margin: 0 }}>{err}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Envoi en cours' : 'Envoyer la demande'}</button>
      </form>
    </Sheet>
  )
}

/** Bouton discret « Demander des vins » (abonnés seulement). */
export function DemandeVinsButton({ onSent }: { onSent?: () => void }) {
  const { session } = useAuth()
  const [open, setOpen] = useState(false)
  if (session?.role !== 'client' || !session.clientId) return null
  return (
    <>
      <button className="btn btn-line btn-sm" onClick={() => setOpen(true)} aria-haspopup="dialog">Demander des vins</button>
      {open && <DemandeVinsSheet onClose={() => setOpen(false)} onSent={onSent} />}
    </>
  )
}

/** Les demandes de l'abonné et leur statut. */
export function MesDemandesVins() {
  const { session } = useAuth()
  const { data, loading, reload } = useAsync(() => remote.listWineRequests(session!.clientId!), [session?.clientId])
  return (
    <div className="panel stack">
      <div className="row-between"><h2 style={{ margin: 0 }}>Mes demandes de vins</h2><DemandeVinsButton onSent={reload} /></div>
      {loading ? <Loading /> : !data?.length ? <p className="small muted" style={{ margin: 0 }}>Aucune demande pour l'instant. Benjamin peut vous trouver des vins selon votre budget.</p> : (
        <div className="list small">
          {data.map((r) => (
            <div key={r.id} className="row-between" style={{ alignItems: 'start' }}>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div>{r.recherche}</div>
                <div className="xs muted">{fmtDate(r.creeLe)} · {r.budget} · {r.commune}{r.delai ? ` · ${r.delai}` : ''}</div>
              </div>
              <DemandeVinBadge statut={r.statut} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export const AucuneDemande = () => <Empty title="Aucune demande de vins">Les demandes d'achat des abonnés arrivent ici.</Empty>
