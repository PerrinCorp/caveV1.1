import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Field } from '../components/ui'
import { useAuth } from '../lib/auth'
import { isDemo, remote } from '../data'
import { demoPersonas } from '../data/demo'
import { Photo } from '../lib/photos'

export function Login() {
  const { session, signIn } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  if (session) return <Navigate to={session.role === 'admin' ? '/admin' : (loc.state as { from?: string })?.from || '/ma-cave'} replace />

  const go = async (email: string, password: string) => {
    setBusy(true); setErr(null)
    try {
      const s = await signIn(email, password)
      nav(s.role === 'admin' ? '/admin' : '/ma-cave', { replace: true })
    } catch (e) { setErr((e as Error).message) } finally { setBusy(false) }
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    void go(String(f.get('email')), String(f.get('password')))
  }
  return (
    <div className="auth">
      <div className="auth-photo on-photo">
        <div className="ph"><Photo k="cave-couloir" priority sizes="(min-width: 900px) 50vw, 100vw" /></div>
        <div className="ph-content"><blockquote>Votre cave, toujours à portée de main.</blockquote></div>
      </div>
      <div className="auth-form">
        <div className="stack-lg">
          <div className="stack">
            <h1>Se connecter</h1>
            <p className="muted">L'accès à Ma cave se fait sur invitation de votre conseiller. Vous n'avez pas encore reçu d'invitation ? <Link to="/contact">Contactez-moi</Link>.</p>
          </div>
          <form className="form-grid" onSubmit={submit}>
            <Field label="Adresse e-mail"><input name="email" type="email" required autoComplete="username" /></Field>
            <Field label="Mot de passe"><input name="password" type="password" required={!isDemo} autoComplete="current-password" /></Field>
            {err && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600, margin: 0 }}>{err}</p>}
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Connexion en cours' : 'Se connecter'}</button>
          </form>
          {isDemo && (
            <div className="panel stack">
              <h3>Mode démo</h3>
              <p className="small muted" style={{ margin: 0 }}>Choisissez un profil pour explorer l'application avec des données d'exemple.</p>
              <button className="btn btn-line" onClick={() => go(demoPersonas['claire.dubois@exemple.be'].email, '')}>Claire, cliente avec une cave déjà bien remplie</button>
              <button className="btn btn-line" onClick={() => go(demoPersonas['benjamin@exemple.be'].email, '')}>Benjamin, conseiller (espace d'administration)</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Page d'arrivée du lien d'invitation : mot de passe, CGU, âge légal, partage de la cave (5.1). */
export function Activate() {
  const { setSession } = useAuth()
  const nav = useNavigate()
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const pw = String(f.get('password'))
    if (pw.length < 10) { setErr('Choisissez un mot de passe d\'au moins 10 caractères.'); return }
    if (pw !== String(f.get('confirm'))) { setErr('Les deux mots de passe ne correspondent pas.'); return }
    setBusy(true); setErr(null)
    try {
      const s = await remote.activate(pw)
      setSession(s)
      nav('/ma-cave', { replace: true })
    } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }
  return (
    <div className="container page-head" style={{ maxWidth: 480 }}>
      <div className="stack-lg">
        <div className="stack"><h1>Activer mon compte</h1><p className="muted">Bienvenue. Choisissez votre mot de passe pour ouvrir votre cave.</p></div>
        <form className="form-grid" onSubmit={submit}>
          <Field label="Mot de passe" hint="10 caractères minimum"><input name="password" type="password" required autoComplete="new-password" /></Field>
          <Field label="Confirmer le mot de passe"><input name="confirm" type="password" required autoComplete="new-password" /></Field>
          <label className="check"><input type="checkbox" required /> Je confirme avoir l'âge légal pour consommer de l'alcool.</label>
          <label className="check"><input type="checkbox" required /> J'accepte les <Link to="/legal/cgu" target="_blank">conditions d'utilisation</Link> et la <Link to="/legal/confidentialite" target="_blank">politique de confidentialité</Link>.</label>
          <label className="check"><input type="checkbox" required /> J'accepte de partager ma cave, mes achats et mes dégustations avec mon conseiller. Ce partage est nécessaire au service.</label>
          {err && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600, margin: 0 }}>{err}</p>}
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Activation en cours' : 'Activer mon compte'}</button>
        </form>
      </div>
    </div>
  )
}
