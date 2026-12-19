import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from './types'
import { remote } from '../data'
import { clearLocalCache, dropStores } from '../data/store'

interface Ctx {
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<Session>
  signOut: () => Promise<void>
  setSession: (s: Session | null) => void
}
const AuthCtx = createContext<Ctx>(null as never)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    remote.currentSession().then(setSession).catch(() => setSession(null)).finally(() => setLoading(false))
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    const s = await remote.signIn(email, password)
    setSession(s)
    return s
  }, [])
  const signOut = useCallback(async () => {
    await remote.signOut()
    dropStores()
    await clearLocalCache() // données de cave retirées de l'appareil à la déconnexion
    // photos d'étiquettes mises en cache par le service worker (appareil partagé)
    try { if ('caches' in window) await caches.delete('etiquettes') } catch { /* ignore */ }
    setSession(null)
  }, [])

  const value = useMemo(() => ({ session, loading, signIn, signOut, setSession }), [session, loading, signIn, signOut])
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
