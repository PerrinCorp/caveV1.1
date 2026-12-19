import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'

/** PWA-11 : bandeau de nouvelle version. Les saisies en attente restent dans l'outbox (IndexedDB), rien n'est perdu. */
export function UpdateBanner() {
  const { needRefresh: [need], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, reg) { if (reg) setInterval(() => reg.update(), 60 * 60 * 1000) },
  })
  if (!need) return null
  return (
    <div className="banner" role="status">
      <span><b>Nouvelle version disponible.</b> Vos modifications en attente sont conservées.</span>
      <button className="btn btn-primary btn-sm" onClick={() => updateServiceWorker(true)}>Mettre à jour</button>
    </div>
  )
}

interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
const REMIND_KEY = 'install-remind'
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

/** PWA-02 : proposé après connexion, rappel au plus une fois par mois, jamais aux visiteurs anonymes. */
export function InstallPrompt({ enabled }: { enabled: boolean }) {
  const [evt, setEvt] = useState<BIPEvent | null>(null)
  const [hidden, setHidden] = useState(true)
  const [help, setHelp] = useState(false)

  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setEvt(e as BIPEvent) }
    window.addEventListener('beforeinstallprompt', h)
    return () => window.removeEventListener('beforeinstallprompt', h)
  }, [])

  useEffect(() => {
    if (!enabled || isStandalone()) return
    let last = 0
    try { last = Number(localStorage.getItem(REMIND_KEY) || 0) } catch { /* ignore */ }
    if (Date.now() - last > 30 * 24 * 3600 * 1000) setHidden(false)
  }, [enabled])

  const dismiss = () => {
    try { localStorage.setItem(REMIND_KEY, String(Date.now())) } catch { /* ignore */ }
    setHidden(true); setHelp(false)
  }
  if (!enabled || hidden || (!evt && !isIos())) return null

  return (
    <>
      <div className="banner">
        <span><b>Installez Ma cave</b> sur votre écran d'accueil pour l'ouvrir en un geste, même sans réseau.</span>
        <span className="row">
          <button className="btn btn-primary btn-sm" onClick={async () => { if (evt) { await evt.prompt(); dismiss() } else setHelp(true) }}>Installer l'application</button>
          <button className="btn btn-quiet btn-sm" onClick={dismiss}>Plus tard</button>
        </span>
      </div>
      {help && (
        <div className="sheet-wrap" onClick={dismiss}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Installer sur iPhone">
            <h2>Installer sur iPhone</h2>
            <ol className="stack" style={{ paddingLeft: 20 }}>
              <li>Touchez le bouton <b>Partager</b> (le carré avec une flèche vers le haut) dans la barre de Safari.</li>
              <li>Faites défiler et touchez <b>Sur l'écran d'accueil</b>.</li>
              <li>Touchez <b>Ajouter</b>. L'icône Ma cave apparaît sur votre écran.</li>
            </ol>
            <p className="muted small">Sur iPhone, les notifications ne fonctionnent que si l'application est installée.</p>
            <button className="btn btn-primary btn-block" onClick={dismiss}>J'ai compris</button>
          </div>
        </div>
      )}
    </>
  )
}
