import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

interface T { id: number; key?: string; text: string; error?: boolean; ms: number; action?: { label: string; run: () => void } }
type Push = (text: string, o?: { error?: boolean; action?: T['action']; ms?: number; /** Un message de même clé remplace le précédent. */ key?: string }) => void
const Ctx = createContext<Push>(() => {})
export const useToast = () => useContext(Ctx)

/** Un toast : le délai s'arrête tant que la souris est dessus ou que le focus y est, pour laisser le temps d'annuler. */
function ToastItem({ t, paused, onDone }: { t: T; paused: boolean; onDone: () => void }) {
  const left = useRef(t.ms)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  useEffect(() => {
    if (paused) return
    const start = Date.now()
    const id = setTimeout(() => doneRef.current(), left.current)
    return () => { clearTimeout(id); left.current -= Date.now() - start }
  }, [paused])
  return (
    <div className={'toast' + (t.error ? ' err' : '')}>
      <span>{t.text}</span>
      {t.action && (
        <button onClick={() => { t.action!.run(); onDone() }}>{t.action.label}</button>
      )}
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<T[]>([])
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const push = useCallback<Push>((text, o = {}) => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x.filter((i) => !o.key || i.key !== o.key), { id, key: o.key, text, error: o.error, action: o.action, ms: o.ms ?? (o.action ? 10000 : 4000) }])
  }, [])
  const remove = (id: number) => setItems((x) => x.filter((i) => i.id !== id))
  // Un bouton retiré alors qu'il avait le focus ne déclenche pas toujours blur : on repart à zéro quand la zone se vide.
  useEffect(() => { if (items.length === 0) { setHover(false); setFocus(false) } }, [items.length])
  return (
    <Ctx.Provider value={push}>
      {children}
      <div
        className="toast-zone" role="status" aria-live="polite"
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
      >
        {items.map((t) => <ToastItem key={t.id} t={t} paused={hover || focus} onDone={() => remove(t.id)} />)}
      </div>
    </Ctx.Provider>
  )
}
