import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { remote } from '../data'
import { Empty, Field, Frise, Loading, StatusBadge } from '../components/ui'
import { useAuth } from '../lib/auth'
import { useAsync, readingTime } from '../lib/hooks'
import { CATEGORY_PHOTO, CREDITS, Photo, type PhotoKey } from '../lib/photos'
import type { Article } from '../lib/types'
import { fmtDate } from '../lib/wine'

const CATEGORIES = ['Conseils de garde', 'Régions et appellations', 'Accords mets-vins', 'Coups de cœur', 'Actualités']
const SERVICE_PHOTO: Record<string, PhotoKey> = {
  'gestion-de-cave': 'cave-futs', 'conseil-d-achat': 'verre-bokeh', 'constitution-de-cave': 'cave-couloir', 'inventaire-de-cave': 'cave-bouteilles',
}
const servicePhoto = (slug: string): PhotoKey => SERVICE_PHOTO[slug] ?? 'cave-bouteilles'

/** Fond de l'accueil : photos de cave en fondu enchaîné, avec un lent recul. Mouvement réduit : première photo seule. */
const HERO_SLIDES: PhotoKey[] = ['hero', 'cave-couloir', 'vignes', 'cave-futs', 'cave-bouteilles']
const SLIDE_MS = 7000

function HeroSlides() {
  const reduce = useMemo(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  const [loaded, setLoaded] = useState(2) // on ne charge que la photo affichée et la suivante
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => {
      if (document.hidden) return
      setI((cur) => {
        const next = (cur + 1) % HERO_SLIDES.length
        setPrev(cur)
        setLoaded((n) => Math.max(n, Math.min(next + 2, HERO_SLIDES.length)))
        return next
      })
    }, SLIDE_MS)
    return () => clearInterval(id)
  }, [reduce])
  return (
    <div className="ph slides">
      {HERO_SLIDES.slice(0, loaded).map((k, n) => (
        <Photo key={k} k={k} priority={n === 0} className={n === i ? 'on' : n === prev ? 'prev' : undefined} />
      ))}
    </div>
  )
}

function Prose({ text }: { text: string }) {
  return <div className="prose">{text.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
}

/** Bandeau photo en tête de page, sous l'en-tête transparent. */
function PageHero({ photo, title, children }: { photo: PhotoKey; title: string; children?: ReactNode }) {
  return (
    <section className="page-hero on-photo">
      <div className="ph parallax"><Photo k={photo} priority /></div>
      <div className="container ph-content">
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  )
}

function PostCard({ a }: { a: Article }) {
  return (
    <Link to={`/articles/${a.slug}`} className="post">
      <div className="post-img"><Photo k={CATEGORY_PHOTO[a.categorie] ?? 'cave-bouteilles'} sizes="(min-width: 760px) 33vw, 100vw" /></div>
      <div className="post-body">
        <span className="post-meta"><b>{a.categorie}</b>{a.publieLe ? ` · ${fmtDate(a.publieLe)}` : ''} · {readingTime(a.contenu)} min de lecture</span>
        <h3>{a.titre}</h3>
        <p>{a.extrait}</p>
      </div>
    </Link>
  )
}

export function Home() {
  const services = useAsync(() => remote.listServices(), [])
  const articles = useAsync(() => remote.listArticles(), [])
  const feat = (services.data ?? []).filter((s) => s.misEnAvant).slice(0, 3)
  const Y = new Date().getFullYear()
  return (
    <>
      <section className="hero2 on-photo" aria-labelledby="hero-title">
        <HeroSlides />
        <div className="container hero2-inner">
          <div className="enter">
            <h1 id="hero-title"><span>Buvez chaque</span><span>bouteille au bon</span><span>moment.</span></h1>
            <p className="lead">Je suis sommelier. Je tiens votre cave à jour, je vous dis quoi ouvrir ce soir, et je compose les accords de vos grandes tables.</p>
            <div className="row">
              <Link to="/services" className="btn btn-light">Découvrir mes services</Link>
              <Link to="/connexion" className="btn btn-ghost-light">Accéder à ma cave</Link>
            </div>
          </div>
          <div className="glass-wrap">
            <div className="glow" aria-hidden="true" />
            <div className="glass glass-card" aria-label="Exemple de fiche de la cave">
              <div className="row-between" style={{ alignItems: 'start' }}>
                <div>
                  <div className="display" style={{ fontSize: 22 }}>Côte-Rôtie</div>
                  <div className="small muted">Domaine Jamet · {Y - 14} · 2 bouteilles</div>
                </div>
                <StatusBadge st="rapidement" />
              </div>
              <Frise big line={{ couleur: 'rouge', debut: Y - 6, apogeeDebut: Y - 4, apogeeFin: Y - 1, fin: Y }} />
              <p className="small muted" style={{ margin: 0 }}>Chaque vin de votre cave a sa fenêtre de dégustation. Le trait clair marque aujourd'hui.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="sec-head">
            <h2>Un sommelier pour votre cave</h2>
            <p>De la première bouteille au grand repas, je vous accompagne. Vous achetez vos vins directement auprès de moi, le règlement se fait hors site.</p>
          </div>
          {services.loading ? <Loading /> : (
            <div className="tiles">
              {feat.map((s) => (
                <Link key={s.id} to={`/services/${s.slug}`} className="tile">
                  <div className="ph"><Photo k={servicePhoto(s.slug)} sizes="(min-width: 760px) 33vw, 100vw" /></div>
                  <div className="tile-body">
                    <span className="price">{s.tarif}</span>
                    <h3>{s.titre}</h3>
                    <p>{s.resume}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="sec-head">
            <h2>Votre cave dans votre poche</h2>
            <p>Une application à installer sur votre téléphone, même sans réseau dans la cave.</p>
          </div>
          <ol className="steps" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li className="step">
              <div className="step-ui" aria-hidden="true">
                <div className="mini-wine">
                  <div className="thumb"><Photo k="vin-rouge" sizes="64px" /></div>
                  <div><b>Les Poyeux</b><span className="xs muted">Clos Rougeard · {Y - 10} · 5 bouteilles</span></div>
                </div>
                <div className="mini-wine">
                  <div className="thumb"><Photo k="vin-blanc" sizes="64px" /></div>
                  <div><b>Le Haut-Lieu Sec</b><span className="xs muted">Domaine Huet · {Y - 9} · 3 bouteilles</span></div>
                </div>
              </div>
              <span className="step-n">Étape 1</span>
              <h3>Votre cave, inventoriée</h3>
              <p>Je saisis vos bouteilles avec vous, ou j'importe votre fichier. Chaque vin reçoit sa période idéale.</p>
            </li>
            <li className="step">
              <div className="step-ui" aria-hidden="true">
                <div className="row" style={{ gap: 8 }}><StatusBadge st="urgence" /><StatusBadge st="apogee" /><StatusBadge st="en_garde" /></div>
                <Frise line={{ couleur: 'rouge', debut: Y - 2, apogeeDebut: Y, apogeeFin: Y + 3, fin: Y + 6 }} />
              </div>
              <span className="step-n">Étape 2</span>
              <h3>Quoi ouvrir, et quand</h3>
              <p>L'application vous montre les vins à boire maintenant, ceux à leur apogée et ceux à laisser dormir.</p>
            </li>
            <li className="step">
              <div className="step-ui" aria-hidden="true">
                <div className="row-between"><span className="display" style={{ fontSize: 28 }}>4,3</span><span className="small muted">sur 5</span></div>
                <span className="btn btn-primary btn-sm" style={{ pointerEvents: 'none' }}>J'ouvre une bouteille</span>
              </div>
              <span className="step-n">Étape 3</span>
              <h3>Un geste pour noter</h3>
              <p>Vous ouvrez, vous notez. Je vois ce que vous aimez et j'affine mes conseils d'achat.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="band on-photo" aria-labelledby="soirees-title">
        <div className="ph parallax"><Photo k="soiree" /></div>
        <div className="container ph-content">
          <div className="glass glass-card">
            <h2 id="soirees-title">Soirées accords mets-vins</h2>
            <p>Un dîner, un anniversaire, une réception : je compose les accords avec votre menu, et je peux servir les vins le soir même. Prestation sur mesure, réglée sur devis.</p>
            <div><Link to="/evenements" className="btn btn-light">Demander une soirée</Link></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="sec-head"><h2>Derniers articles</h2><Link to="/articles">Tous les articles</Link></div>
          {articles.loading ? <Loading /> : <div className="cards three">{(articles.data ?? []).slice(0, 3).map((a) => <PostCard key={a.id} a={a} />)}</div>}
        </div>
      </section>

      <section className="section alt">
        <div className="container cta-split">
          <div className="cta-photo"><Photo k="accords" sizes="(min-width: 900px) 50vw, 100vw" /></div>
          <div className="stack">
            <h2>Une question sur votre cave ?</h2>
            <p>Racontez-moi ce que vous avez et ce que vous cherchez. Je réponds personnellement.</p>
            <div><Link to="/contact" className="btn btn-primary">Me contacter</Link></div>
          </div>
        </div>
      </section>
    </>
  )
}

export function About() {
  const { data, loading } = useAsync(() => remote.getPage('qui-suis-je'), [])
  return (
    <>
      <PageHero photo="raisins" title="Qui suis-je"><p>Benjamin Peterkenne, sommelier indépendant.</p></PageHero>
      <div className="container section two-col" style={{ alignItems: 'start' }}>
        <div className="stack">
          {loading ? <Loading /> : <Prose text={data?.contenu ?? ''} />}
          <div className="row"><Link to="/services" className="btn btn-primary">Voir mes services</Link><Link to="/contact" className="btn btn-line">Me contacter</Link></div>
        </div>
        <div className="placeholder" role="note">Emplacement du portrait de Benjamin.<br />Photo à fournir (format portrait, au moins 1 200 px de haut).</div>
      </div>
    </>
  )
}

export function Services() {
  const { data, loading } = useAsync(() => remote.listServices(), [])
  return (
    <>
      <PageHero photo="vignes" title="Services"><p>Gestion de cave, conseil d'achat, constitution d'une cave et inventaire. Vous réglez directement auprès de moi, hors site.</p></PageHero>
      <div className="container section">
        {loading ? <Loading /> : (
          <div className={'tiles' + ((data ?? []).length % 3 === 1 || (data ?? []).length === 2 ? ' two' : '')}>
            {(data ?? []).map((s) => (
              <Link key={s.id} to={`/services/${s.slug}`} className="tile" style={{ minHeight: 360 }}>
                <div className="ph"><Photo k={servicePhoto(s.slug)} sizes="(min-width: 760px) 33vw, 100vw" /></div>
                <div className="tile-body"><span className="price">{s.tarif}</span><h3>{s.titre}</h3><p>{s.resume}</p></div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export function ServiceDetail() {
  const { slug } = useParams()
  const { data, loading } = useAsync(() => remote.listServices(), [])
  const s = data?.find((x) => x.slug === slug)
  if (loading) return <div className="container page-head"><Loading /></div>
  if (!s) return <div className="container"><Empty title="Service introuvable" action={<Link to="/services" className="btn btn-primary">Voir les services</Link>} /></div>
  return (
    <>
      <PageHero photo={servicePhoto(s.slug)} title={s.titre}><p>{s.resume}</p></PageHero>
      <div className="container section two-col with-aside" style={{ alignItems: 'start' }}>
        <div className="stack">
          <Link to="/services" className="small">Tous les services</Link>
          <Prose text={s.description} />
        </div>
        <aside className="panel aside-card" aria-label="Tarif">
          <div>
            <div className="small muted">Tarif</div>
            <div className="display" style={{ fontSize: 26, lineHeight: 1.2 }}>{s.tarif}</div>
          </div>
          <Link to={`/contact?objet=Service&sujet=${encodeURIComponent(s.titre)}`} className="btn btn-primary">Demander ce service</Link>
        </aside>
      </div>
    </>
  )
}

export function Articles() {
  const [sp, setSp] = useSearchParams()
  const { data, loading } = useAsync(() => remote.listArticles(), [])
  const cat = sp.get('categorie') ?? ''
  const q = sp.get('q') ?? ''
  const page = Number(sp.get('page') ?? 1)
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); setSp(n) }
  const filtered = useMemo(() => (data ?? []).filter((a) => (!cat || a.categorie === cat) && (!q || (a.titre + ' ' + a.extrait + ' ' + a.contenu).toLowerCase().includes(q.toLowerCase()))), [data, cat, q])
  const per = 12
  const pages = Math.max(1, Math.ceil(filtered.length / per))
  const shown = filtered.slice((page - 1) * per, page * per)
  return (
    <>
      <PageHero photo="cave-futs" title="Articles"><p>Conseils de garde, régions, accords et coups de cœur.</p></PageHero>
      <div className="container section stack">
        <div className="searchbar" style={{ position: 'static' }}>
          <input type="search" placeholder="Rechercher un article" aria-label="Rechercher un article" value={q} onChange={(e) => set('q', e.target.value)} />
        </div>
        <div className="chips" role="group" aria-label="Catégories">
          <button className="chip" aria-pressed={!cat} onClick={() => set('categorie', '')}>Toutes</button>
          {CATEGORIES.map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => set('categorie', c)}>{c}</button>)}
        </div>
        {loading ? <Loading /> : shown.length === 0 ? <Empty title="Aucun article trouvé" action={<button className="btn btn-line" onClick={() => setSp({})}>Réinitialiser</button>}>Essayez un autre mot ou une autre catégorie.</Empty> : (
          <div className="cards three">{shown.map((a) => <PostCard key={a.id} a={a} />)}</div>
        )}
        {pages > 1 && (
          <div className="row">
            <button className="btn btn-line btn-sm" disabled={page <= 1} onClick={() => set('page', String(page - 1))}>Page précédente</button>
            <span className="small muted">Page {page} sur {pages}</span>
            <button className="btn btn-line btn-sm" disabled={page >= pages} onClick={() => set('page', String(page + 1))}>Page suivante</button>
          </div>
        )}
      </div>
    </>
  )
}

export function ArticleDetail() {
  const { slug } = useParams()
  const { data, loading } = useAsync(() => remote.listArticles(), [])
  const a = data?.find((x) => x.slug === slug)
  useEffect(() => { if (a) document.title = `${a.titre} | Benjamin Peterkenne` }, [a])
  if (loading) return <div className="container page-head"><Loading /></div>
  if (!a) return <div className="container"><Empty title="Article introuvable" action={<Link to="/articles" className="btn btn-primary">Voir les articles</Link>} /></div>
  const related = (data ?? []).filter((x) => x.categorie === a.categorie && x.id !== a.id).slice(0, 3)
  const share = async () => {
    const url = location.href
    if (navigator.share) { try { await navigator.share({ title: a.titre, url }) } catch { /* annulé */ } }
    else { await navigator.clipboard?.writeText(url) }
  }
  return (
    <>
      <PageHero photo={CATEGORY_PHOTO[a.categorie] ?? 'cave-bouteilles'} title={a.titre}>
        <p className="small">{a.categorie}{a.publieLe ? ` · ${fmtDate(a.publieLe)}` : ''} · Benjamin Peterkenne · {readingTime(a.contenu)} min de lecture</p>
      </PageHero>
      <div className="container section stack">
        <Link to="/articles" className="small">Tous les articles</Link>
        <Prose text={a.contenu} />
        <div><button className="btn btn-line btn-sm" onClick={share}>Partager cet article</button></div>
        {related.length > 0 && (
          <div className="stack" style={{ marginTop: 32 }}><h2>À lire aussi</h2><div className="cards three">{related.map((r) => <PostCard key={r.id} a={r} />)}</div></div>
        )}
      </div>
    </>
  )
}

export function Events() {
  const { session } = useAuth()
  const isClient = session?.role === 'client'
  return (
    <>
      <PageHero photo="soiree" title="Soirées accords mets-vins">
        <p>Une prestation sur mesure : j'accompagne votre dîner, votre anniversaire ou votre réception en composant les accords entre votre menu et les vins.</p>
        <div style={{ marginTop: 20 }}>
          {isClient ? <Link to="/ma-cave/soirees?nouvelle=1" className="btn btn-light">Demander une soirée</Link> : <Link to="/contact?objet=%C3%89v%C3%A9nement" className="btn btn-light">Me contacter pour une soirée</Link>}
        </div>
      </PageHero>
      <div className="container section stack-lg">
        {!isClient && <p className="panel small" style={{ maxWidth: 'none' }}>Les demandes de soirée en ligne sont réservées aux clients connectés. Vous n'avez pas encore de compte ? Écrivez-moi, je vous réponds personnellement.</p>}
        <div className="tiles two">
          <div className="tile" style={{ minHeight: 340 }}>
            <div className="ph"><Photo k="accords" sizes="(min-width: 760px) 50vw, 100vw" /></div>
            <div className="tile-body"><h3>Sélection et fiche d'accords</h3><p>Je choisis les vins selon votre menu et votre budget, et je vous remets une fiche d'accords plat par plat.</p></div>
          </div>
          <div className="tile" style={{ minHeight: 340 }}>
            <div className="ph"><Photo k="sommelier" sizes="(min-width: 760px) 50vw, 100vw" /></div>
            <div className="tile-body"><h3>Sélection et service le soir même</h3><p>Je viens le soir de la réception, je sers les vins et je présente les accords à vos invités.</p></div>
          </div>
        </div>
        <div className="stack">
          <h2>Comment ça se passe</h2>
          <ol className="stack" style={{ paddingLeft: 20, maxWidth: '68ch' }}>
            <li>Vous envoyez votre demande : date, nombre d'invités, menu, budget indicatif pour les vins.</li>
            <li>Je vous réponds et je vous envoie mon devis.</li>
            <li>Après confirmation, je prépare les accords, éventuellement avec des vins de votre cave.</li>
            <li>Le règlement se fait hors site, sur devis ou facture. Aucun paiement en ligne.</li>
          </ol>
        </div>
        <div className="placeholder" role="note" style={{ minHeight: 160 }}>Emplacement pour les photos et témoignages de vos soirées réalisées (à fournir, avec l'accord des clients).</div>
      </div>
    </>
  )
}

export function Contact() {
  const [sp] = useSearchParams()
  const [objet, setObjet] = useState(sp.get('objet') ?? 'Autre')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const sujet = sp.get('sujet')

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (f.get('site')) { setSent(true); return } // champ piège : un robot l'a rempli
    let sends: number[] = []
    try { sends = JSON.parse(localStorage.getItem('contact-sends') || '[]').filter((t: number) => Date.now() - t < 3600_000) } catch { /* ignore */ }
    if (sends.length >= 3) { setErr('Vous avez envoyé plusieurs messages en peu de temps. Réessayez dans une heure.'); return }
    setBusy(true); setErr(null)
    try {
      await remote.sendContact({
        nom: String(f.get('nom')), email: String(f.get('email')), telephone: String(f.get('tel') || '') || undefined, objet,
        message: (sujet ? `[${sujet}]\n` : '') + String(f.get('message')), piege: String(f.get('site') || ''),
      })
      try { localStorage.setItem('contact-sends', JSON.stringify([...sends, Date.now()])) } catch { /* ignore */ }
      setSent(true)
    } catch (x) { setErr((x as Error).message) } finally { setBusy(false) }
  }

  return (
    <>
      <PageHero photo="cave-couloir" title="Contact"><p>Une question sur votre cave, un service, une soirée : écrivez-moi.</p></PageHero>
      {sent ? (
        <div className="container"><Empty title="Message envoyé" action={<Link to="/" className="btn btn-primary">Retour à l'accueil</Link>}>Merci. Un accusé de réception vous est envoyé par e-mail, et je vous réponds dès que possible.</Empty></div>
      ) : (
        <div className="container section two-col with-aside" style={{ alignItems: 'start' }}>
          <form className="form-grid" onSubmit={onSubmit}>
            <div className="form-grid two">
              <Field label="Nom"><input name="nom" type="text" required autoComplete="name" /></Field>
              <Field label="Adresse e-mail"><input name="email" type="email" required autoComplete="email" /></Field>
            </div>
            <div className="form-grid two">
              <Field label="Téléphone (facultatif)"><input name="tel" type="tel" autoComplete="tel" /></Field>
              <Field label="Objet">
                <select value={objet} onChange={(e) => setObjet(e.target.value)}>
                  {['Service', 'Événement', 'Gestion de ma cave', 'Autre'].map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
            </div>
            {sujet && <p className="small muted" style={{ margin: 0 }}>Concerne : {sujet}</p>}
            <Field label="Message"><textarea name="message" required rows={6} /></Field>
            <input className="honeypot" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <label className="check"><input type="checkbox" required /> J'accepte que mes données servent à répondre à ma demande, selon la <Link to="/legal/confidentialite">politique de confidentialité</Link>.</label>
            {err && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600 }}>{err}</p>}
            <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Envoi en cours' : 'Envoyer le message'}</button></div>
          </form>
          <aside className="panel aside-card small">
            <h3>Coordonnées</h3>
            <p className="muted">À renseigner dans les paramètres du site : adresse e-mail, téléphone et réseaux sociaux.</p>
          </aside>
        </div>
      )}
    </>
  )
}

export function Legal() {
  const { page } = useParams()
  const { data, loading } = useAsync(() => remote.getPage(page ?? ''), [page])
  if (page === 'credits-photos') {
    return (
      <div className="container page-head stack">
        <h1>Crédits photos</h1>
        <p>Les photos du site proviennent d'Unsplash et sont utilisées sous la <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">licence Unsplash</a>. Merci à leurs auteurs.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Photo</th><th>Sujet</th><th>Auteur</th></tr></thead>
            <tbody>{CREDITS.map((c) => (
              <tr key={c.k}>
                <td style={{ width: 96 }}><Photo k={c.k} sizes="80px" style={{ width: 80, height: 54, objectFit: 'cover', borderRadius: 6 }} /></td>
                <td>{c.sujet}</td>
                <td><a href={c.url} target="_blank" rel="noreferrer">{c.auteur}, sur Unsplash</a></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    )
  }
  if (loading) return <div className="container page-head"><Loading /></div>
  if (!data) return <div className="container"><Empty title="Page introuvable" /></div>
  return <div className="container page-head stack"><h1>{data.titre}</h1><Prose text={data.contenu} /></div>
}

export function NotFound() {
  const nav = useNavigate()
  return <div className="container"><Empty title="Cette page n'existe pas" action={<button className="btn btn-primary" onClick={() => nav('/')}>Retour à l'accueil</button>} /></div>
}
