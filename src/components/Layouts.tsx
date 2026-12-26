import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { CaveProvider, useCaveCtx } from '../lib/cavectx'
import { InstallPrompt, UpdateBanner } from '../lib/pwa'
import { ThemeToggle } from '../lib/theme'
import { fmtDateTime } from '../lib/wine'
import { isDemo } from '../data'
import { Icon, Loading } from './ui'

const NAV = [
  ['/', 'Accueil'], ['/qui-suis-je', 'Qui suis-je'], ['/services', 'Services'], ['/articles', 'Articles'], ['/contact', 'Contact'],
] as const

function DemoBanner() {
  if (!isDemo) return null
  return <div className="banner"><span className="xs"><b>Mode démo</b> : données enregistrées sur cet appareil.</span></div>
}

const PHOTO_PAGES = [/^\/$/, /^\/qui-suis-je$/, /^\/services$/, /^\/articles(\/.*)?$/, /^\/contact$/]

function useOverPhoto() {
  const loc = useLocation()
  const photoPage = PHOTO_PAGES.some((r) => r.test(loc.pathname))
  const [top, setTop] = useState(true)
  useEffect(() => {
    const h = () => setTop(window.scrollY < 24)
    h()
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [loc.pathname])
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  return photoPage && top
}

export function PublicLayout() {
  const { session } = useAuth()
  const [open, setOpen] = useState(false)
  const over = useOverPhoto()
  const home = session ? (session.role === 'admin' ? '/admin' : '/ma-cave') : '/connexion'
  const cta = session ? 'Ma cave' : 'Se connecter'
  const link = (to: string, label: string) => (
    <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
  )
  return (
    <>
      <UpdateBanner />
      <DemoBanner />
      <a href="#contenu" className="sr-only">Aller au contenu</a>
      <header className={'site-header' + (over ? ' over' : '')}>
        <div className="container bar">
          <Link to="/" className="brand">Benjamin Peterkenne<small>Sommelier, conseil et suivi de cave</small></Link>
          <nav className="nav" aria-label="Navigation principale">{NAV.map(([t, l]) => link(t, l))}</nav>
          <Link to={home} className="btn btn-primary btn-sm">{cta}</Link>
          <button className="btn btn-line btn-sm btn-icon burger" aria-label="Ouvrir le menu" aria-expanded={open} onClick={() => setOpen(true)}>{Icon.menu}</button>
        </div>
      </header>
      {open && (
        <div className="drawer" onClick={() => setOpen(false)}>
          <nav aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <button className="btn btn-quiet btn-icon" style={{ justifySelf: 'end' }} onClick={() => setOpen(false)} aria-label="Fermer le menu">{Icon.close}</button>
            {NAV.map(([t, l]) => link(t, l))}
          </nav>
        </div>
      )}
      <main id="contenu"><Outlet /></main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <div className="display" style={{ fontSize: 22, marginBottom: 8 }}>Benjamin Peterkenne</div>
            <p className="small" style={{ opacity: .85 }}>Sommelier indépendant. Je vous aide à savourer vos vins au bon moment.<br />Coordonnées : à renseigner dans les paramètres du site.</p>
          </div>
          <div className="stack small">
            <strong>Le site</strong>
            {NAV.map(([t, l]) => <div key={t}><Link to={t}>{l}</Link></div>)}
          </div>
          <div className="stack small">
            <strong>Informations</strong>
            <div><Link to="/legal/mentions-legales">Mentions légales</Link></div>
            <div><Link to="/legal/confidentialite">Confidentialité</Link></div>
            <div><Link to="/legal/cookies">Cookies</Link></div>
            <div><Link to="/legal/cgu">Conditions d'utilisation</Link></div>
            <div><Link to="/legal/credits-photos">Crédits photos</Link></div>
            <div><span className="xs" style={{ opacity: .7 }}>L'abus d'alcool est dangereux pour la santé. À consommer avec modération.</span></div>
          </div>
        </div>
        <div className="container footer-copy xs">© {new Date().getFullYear()} Perrinconsulting</div>
      </footer>
    </>
  )
}

function OfflineStatus() {
  const { state, store } = useCaveCtx()
  const { offline, pending, lastSync } = state
  if (!offline && !pending) return null
  return (
    <div className={'banner' + (offline ? ' warn' : '')} role="status">
      <span>
        {offline ? <><b>Hors ligne.</b> Données du {lastSync ? fmtDateTime(lastSync) : 'dernier affichage'}.</> : <b>Synchronisation en cours.</b>}
        {pending > 0 && <> {pending} modification{pending > 1 ? 's' : ''} en attente.</>}
      </span>
      {!offline && pending > 0 && <button className="btn btn-line btn-sm" onClick={() => void store.sync()}>Réessayer</button>}
    </div>
  )
}

export function ClientLayout() {
  // Repère l'espace client sur la page entière : ses couleurs s'appliquent aussi aux tiroirs et aux messages, affichés hors de .app-shell.
  useLayoutEffect(() => {
    document.documentElement.dataset.espace = 'client'
    return () => { delete document.documentElement.dataset.espace }
  }, [])
  const { session, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <div className="container"><Loading /></div>
  if (!session) return <Navigate to="/connexion" state={{ from: loc.pathname }} replace />
  if (session.role === 'admin') return <Navigate to="/admin" replace />
  if (!session.clientId) return <div className="container"><p>Votre accès à Ma cave n'est pas actif : la fiche n'est pas encore liée à ce compte, ou la période d'accès est terminée. Contactez votre conseiller.</p></div>
  const tabs = [
    ['/ma-cave', 'Accueil', Icon.home, true], ['/ma-cave/catalogue', 'Ma cave', Icon.cave, false], ['/ma-cave/journal', 'Journal', Icon.journal, false],
    ['/ma-cave/profil', 'Profil', Icon.profil, false],
  ] as const
  return (
    <CaveProvider clientId={session.clientId}>
      <div className="app-shell">
        <UpdateBanner />
        <DemoBanner />
        <InstallPrompt enabled />
        <OfflineStatus />
        <main id="contenu" className="container app-main"><Outlet /></main>
        <nav className="tabbar" aria-label="Espace client">
          <Link to="/" className="app-brand">Ma cave<small>avec Benjamin Peterkenne</small></Link>
          {tabs.map(([to, label, ic, end]) => (
            <NavLink key={to} to={to} end={end}>{ic}<span>{label}</span></NavLink>
          ))}
        </nav>
      </div>
    </CaveProvider>
  )
}

export function AdminLayout() {
  const { session, loading, signOut } = useAuth()
  const loc = useLocation()
  if (loading) return <div className="container"><Loading /></div>
  if (!session) return <Navigate to="/connexion" state={{ from: loc.pathname }} replace />
  if (session.role !== 'admin') return <Navigate to="/ma-cave" replace />
  const items = [['/admin', 'Tableau de bord', true], ['/admin/clients', 'Clients', false], ['/admin/vins', 'Demandes de vins', false], ['/admin/soirees', 'Demandes de soirée', false], ['/admin/contacts', 'Messages', false], ['/admin/contenu', 'Contenu du site', false]] as const
  return (
    <>
      <UpdateBanner />
      <DemoBanner />
      <div className="bo">
        <aside className="bo-side">
          <Link to="/admin" className="brand">Ma cave<small style={{ color: '#9FB0B3' }}>Espace conseiller</small></Link>
          {items.map(([to, l, end]) => <NavLink key={to} to={to} end={end}>{l}</NavLink>)}
          <Link to="/" style={{ marginTop: 'auto' }}>Voir le site</Link>
          <button className="btn btn-line btn-sm" style={{ color: '#fff', borderColor: '#4B5A5E' }} onClick={() => void signOut()}>Se déconnecter</button>
        </aside>
        <main id="contenu" className="bo-main"><Outlet /></main>
      </div>
    </>
  )
}

export function Settings() {
  return <div className="panel stack"><h3>Affichage</h3><ThemeToggle /></div>
}
