import { useEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { remote } from '../data'
import { Empty, Field, Frise, Loading, StatusBadge } from '../components/ui'
import { useAsync, readingTime } from '../lib/hooks'
import { CATEGORY_PHOTO, Photo, type PhotoKey } from '../lib/photos'
import type { Article } from '../lib/types'
import { OBJETS_CONTACT, OBJET_ACCES, offreUrl } from '../lib/acces'
import { HERO } from '../content/accueil'
import { PORTRAIT, PRESENTATION } from '../content/apropos'
import { CATEGORIES } from '../content/articles'
import { ACCES_LABEL, FONCTIONNALITES } from '../content/abonnements'
import { CATALOGUE, OFFRES, douzeMois, euros, offre, type Offre } from '../content/offres'
import { PHOTOS } from '../content/photos'
import { fmtDate } from '../lib/wine'

/** Prix d'une offre : mensuel et annuel toujours visibles ensemble, avec le coût de douze mois barré. */
function Prix({ o }: { o: Offre }) {
  return (
    <p className="offre-prix num">
      <span><b>{euros(o.prixMois)}</b> / mois</span>
      <span>ou <s><span className="sr-only">au lieu de </span>{euros(douzeMois(o))}</s> <b>{euros(o.prixAn)}</b> / an</span>
    </p>
  )
}

const Avantages = ({ o }: { o: Offre }) => <ul className="offre-avantages">{o.avantages.map((a) => <li key={a.texte}>{a.texte}{a.detail && <span className="detail">{a.detail}</span>}</li>)}</ul>

/** Carte d'offre de l'accueil. */
function CarteOffre({ o }: { o: Offre }) {
  return (
    <article className={'offre offre-' + o.cle} aria-labelledby={'offre-' + o.cle}>
      <h3 id={'offre-' + o.cle}>{o.nom}</h3>
      <p className="offre-accroche">{o.accroche}</p>
      <Prix o={o} />
      <Avantages o={o} />
      <div className="offre-actions">
        <Link to={offreUrl(o.cle)} className={'btn ' + (o.cle === 'sommelier' ? 'btn-light' : 'btn-primary')}>{o.bouton}</Link>
        <Link to={`/services#${o.cle}`} aria-label={`Voir le détail de l'abonnement ${o.nom}`}>Voir le détail</Link>
      </div>
    </article>
  )
}

/** Fait défiler jusqu'à une ancre, sous l'en-tête fixe, et y place le focus. */
function allerA(id: string, doux = true) {
  const el = document.getElementById(id)
  if (!el) return
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: doux && !reduit ? 'smooth' : 'auto', block: 'start' })
  el.focus({ preventScroll: true })
}
/** Arrivée sur une page avec une ancre (« /services#sommelier ») : le défilement suit l'affichage de la page. */
function useAncre() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const id = requestAnimationFrame(() => allerA(hash.slice(1), false))
    return () => cancelAnimationFrame(id)
  }, [hash])
}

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
  const articles = useAsync(() => remote.listArticles(), [])
  const Y = new Date().getFullYear()
  useAncre()
  const versOffres = (e: MouseEvent) => { e.preventDefault(); allerA('offres') }
  return (
    <>
      <section className="hero2 on-photo" aria-labelledby="hero-title">
        <HeroSlides />
        <div className="container hero2-inner">
          <div className="enter">
            <h1 id="hero-title">{HERO.titre.map((l, i) => <span key={i}>{l}{i < HERO.titre.length - 1 ? ' ' : ''}</span>)}</h1>
            <p className="lead">{HERO.texte}</p>
            <div className="row">
              <a href="#offres" onClick={versOffres} className="btn btn-light">{HERO.boutonOffres}</a>
              <Link to="/connexion" className="btn btn-ghost-light">{HERO.boutonCave}</Link>
            </div>
          </div>
          <div className="glass-wrap">
            <div className="glow" aria-hidden="true" />
            <div className="glass glass-card" role="group" aria-label="Exemple de fiche de la cave">
              <div className="row-between" style={{ alignItems: 'start' }}>
                <div>
                  <div className="display" style={{ fontSize: 22 }}>Côte-Rôtie</div>
                  <div className="small muted">Domaine Jamet · {Y - 14} · 2 bouteilles</div>
                </div>
                <StatusBadge st="rapidement" label="À savourer rapidement" />
              </div>
              <Frise big line={{ couleur: 'rouge', debut: Y - 6, apogeeDebut: Y - 4, apogeeFin: Y - 1, fin: Y }} />
              <p className="small muted" style={{ margin: 0 }}>Chaque vin de votre cave a sa fenêtre de dégustation. Le trait clair marque aujourd'hui.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section ancre" id="offres" tabIndex={-1} aria-labelledby="offres-titre">
        <div className="container">
          <div className="sec-head">
            <h2 id="offres-titre">Deux abonnements, au choix</h2>
            <p>Digital pour suivre votre cave vous-même, Sommelier pour la suivre avec un sommelier à vos côtés.</p>
          </div>
          <div className="offres">{OFFRES.map((o) => <CarteOffre key={o.cle} o={o} />)}</div>
        </div>
      </section>

      <section className="section alt">
        <div className="container">
          <div className="sec-head"><h2>Derniers articles</h2><Link to="/articles">Tous les articles</Link></div>
          {articles.loading ? <Loading /> : <div className="cards three">{(articles.data ?? []).slice(0, 3).map((a) => <PostCard key={a.id} a={a} />)}</div>}
        </div>
      </section>
    </>
  )
}

/** Emplacement du portrait : la photo si elle est fournie, sinon un visuel d'attente. */
function Portrait() {
  if (PORTRAIT) return <img className="portrait" src={`${import.meta.env.BASE_URL}photos/${PORTRAIT}`} alt="Portrait de Benjamin Peterkenne" />
  return (
    <div className="portrait portrait-attente" role="img" aria-label="Portrait de Benjamin Peterkenne, photo à venir">
      <svg viewBox="0 0 120 150" fill="currentColor" aria-hidden="true"><circle cx="60" cy="52" r="26" /><path d="M8 150c0-34 23-56 52-56s52 22 52 56z" /></svg>
    </div>
  )
}

export function About() {
  return (
    <>
      <PageHero photo="raisins" title="Qui suis-je"><p>Benjamin Peterkenne, sommelier indépendant.</p></PageHero>
      <div className="container section two-col a-propos">
        <div className="prose">{PRESENTATION.map((p) => <p key={p}>{p}</p>)}</div>
        <Portrait />
      </div>
    </>
  )
}

const nombre = (n: number) => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0')

/** « 3 000 » : compte jusqu'à la valeur quand le bloc arrive à l'écran. Mouvement réduit : valeur affichée d'emblée. */
function Compteur({ valeur }: { valeur: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [n, setN] = useState(valeur)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      obs.disconnect()
      const debut = performance.now(), duree = 1400
      const pas = (t: number) => {
        const k = Math.min(1, Math.max(0, (t - debut) / duree))
        setN(Math.round(valeur * (1 - (1 - k) ** 3)))
        if (k < 1) raf = requestAnimationFrame(pas)
      }
      raf = requestAnimationFrame(pas)
    }, { threshold: .5 })
    obs.observe(el)
    return () => { obs.disconnect(); cancelAnimationFrame(raf) }
  }, [valeur])
  return <span ref={ref} className="catalogue-nombre num"><span aria-hidden="true">{nombre(n)}</span><span className="sr-only">{nombre(valeur)}</span></span>
}

function Catalogue3000() {
  return (
    <div className="catalogue on-photo">
      <div className="catalogue-texte">
        <h3><Compteur valeur={CATALOGUE.nombre} /> <span className="catalogue-suite">{CATALOGUE.titreApresNombre} <span>{CATALOGUE.question}</span></span></h3>
        <p>{CATALOGUE.texte}</p>
      </div>
      <div className="catalogue-photo"><Photo k="hero" alt="Bouteilles de vin couchées dans une cave" sizes="(min-width: 900px) 45vw, 100vw" /></div>
    </div>
  )
}

export function Services() {
  useAncre()
  return (
    <>
      <PageHero photo="vignes" title="Services"><p>Deux abonnements pour votre cave. Vous réglez directement auprès de moi, hors site.</p></PageHero>
      <div className="container section blocs-offres">
        {OFFRES.map((o) => (
          <section key={o.cle} id={o.cle} tabIndex={-1} className={'bloc-offre ancre bloc-' + o.cle} aria-labelledby={'bloc-' + o.cle}>
            <div className="bloc-offre-tete">
              <div>
                <h2 id={'bloc-' + o.cle}>{o.nom}</h2>
                <p className="offre-accroche">{o.accroche}</p>
                <p>{o.description}</p>
              </div>
              <div className="bloc-offre-choix">
                <Prix o={o} />
                <Avantages o={o} />
                <Link to={offreUrl(o.cle)} className="btn btn-primary">{o.bouton}</Link>
              </div>
            </div>
            {o.cle === 'sommelier' && <Catalogue3000 />}
          </section>
        ))}

        <section aria-labelledby="comparatif" className="stack">
          <h2 id="comparatif">Comparer les abonnements</h2>
          <div className="table-wrap comparatif">
            <table>
              <thead><tr><th scope="col">Fonctionnalité</th>{OFFRES.map((o) => <th key={o.cle} scope="col">{o.nom}</th>)}</tr></thead>
              <tbody>{FONCTIONNALITES.map((f) => (
                <tr key={f.cle}><th scope="row">{f.label}{f.detail && <span className="detail">{f.detail}</span>}</th>{OFFRES.map((o) => <td key={o.cle} className={'acces-' + f.acces[o.cle]}>{f.niveau?.[o.cle] ?? ACCES_LABEL[f.acces[o.cle]]}</td>)}</tr>
              ))}</tbody>
            </table>
          </div>
        </section>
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

export function Contact() {
  const [sp] = useSearchParams()
  const [objet, setObjet] = useState(() => { const o = sp.get('objet') ?? ''; return OBJETS_CONTACT.includes(o) ? o : 'Autre' })
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [choix, setChoix] = useState(() => offre(sp.get('offre'))?.cle ?? '')
  const abonnement = objet === OBJET_ACCES ? offre(choix) : undefined
  const sujet = sp.get('sujet') ?? (abonnement ? `Abonnement ${abonnement.nom}` : null)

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
      <PageHero photo="cave-couloir" title="Contact"><p>Une question sur les abonnements, un inventaire sur place : écrivez-moi.</p></PageHero>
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
                  {OBJETS_CONTACT.map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
            </div>
            {objet === OBJET_ACCES && (
              <Field label="Abonnement souhaité">
                <select value={choix} onChange={(e) => setChoix(e.target.value as typeof choix)}>
                  <option value="">Je ne sais pas encore</option>
                  {OFFRES.map((o) => <option key={o.cle} value={o.cle}>{o.nom} : {euros(o.prixMois)} / mois ou {euros(o.prixAn)} / an</option>)}
                </select>
              </Field>
            )}
            {sp.get('sujet') && <p className="small muted" style={{ margin: 0 }}>Concerne : {sujet}</p>}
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
        <p>Les photos d'ambiance proviennent d'Unsplash et les photos de vignobles de Wikimedia Commons, sous les licences indiquées. Elles ont été recadrées et redimensionnées. Merci à leurs auteurs.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Photo</th><th>Sujet</th><th>Auteur et source</th><th>Licence</th></tr></thead>
            <tbody>{PHOTOS.map((c) => (
              <tr key={c.k}>
                <td style={{ width: 96 }}><Photo k={c.k} sizes="80px" style={{ width: 80, height: 54, objectFit: 'cover', borderRadius: 6 }} /></td>
                <td>{c.sujet}{c.lieu ? <div className="xs muted">{c.lieu}</div> : null}</td>
                <td><a href={c.url} target="_blank" rel="noreferrer">{c.auteur}, {c.source}</a></td>
                <td>{c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noreferrer">{c.licence}</a> : c.licence}</td>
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
