import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/icons'

interface T { id: number; key?: string; text: string; error?: boolean; ms: number; action?: { label: string; run: () => void } }
type Push = (text: string, o?: { error?: boolean; action?: T['action']; ms?: number; /** Un message de même clé remplace le précédent, même une erreur. */ key?: string }) => void
const Ctx = createContext<Push>(() => {})
export const useToast = () => useContext(Ctx)

/**
 * Un message. Son délai s'arrête quand la souris bouge dessus ou que le clavier y est, pour laisser le temps d'annuler.
 * La pause est propre à chaque message (elle disparaît avec lui) et une souris immobile ne le retient pas :
 * un message apparu sous le curseur s'efface donc normalement.
 */
function ToastItem({ t, onDone }: { t: T; onDone: () => void }) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const paused = hover || focus
  const left = useRef(t.ms)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  useEffect(() => {
    if (paused) return
    const start = Date.now()
    const id = setTimeout(() => doneRef.current(), left.current)
    return () => { clearTimeout(id); left.current = Math.max(1500, left.current - (Date.now() - start)) }
  }, [paused])
  return (
    <div className={'toast' + (t.error ? ' err' : '')}
      onPointerMove={(e) => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) setHover(true) }} onPointerLeave={() => setHover(false)}
      onFocus={(e) => setFocus(e.target.matches(':focus-visible'))} onBlur={() => setFocus(false)}>
      {!t.error && <span className="toast-ico" aria-hidden="true">{Icon.check}</span>}
      <span className="toast-text">{t.text}</span>
      {t.action && <button className="toast-action" onClick={() => { onDone(); t.action!.run() }}>{t.action.label}</button>}
      <button className="toast-close" onClick={onDone} aria-label="Fermer le message">{Icon.close}</button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<T[]>([])
  // Un seul message à la fois : le nouveau remplace l'ancien. Une erreur, elle, reste jusqu'à la fin de son délai.
  const push = useCallback<Push>((text, o = {}) => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x.filter((i) => i.error && (!o.key || i.key !== o.key)).slice(-1), { id, key: o.key, text, error: o.error, action: o.action, ms: o.ms ?? (o.error ? 8000 : o.action ? 7000 : 4000) }])
  }, [])
  const remove = (id: number) => setItems((x) => x.filter((i) => i.id !== id))
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="toast-zone" role="status" aria-live="polite">
        {items.map((t) => <ToastItem key={t.id} t={t} onDone={() => remove(t.id)} />)}
      </div>
    </Ctx.Provider>
  )
}
