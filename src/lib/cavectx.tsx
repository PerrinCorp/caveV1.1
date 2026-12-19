import { createContext, useContext, type ReactNode } from 'react'
import { useCave, type CaveState, type CaveStore } from '../data/store'
import { useAuth } from './auth'

interface Ctx { store: CaveStore; state: CaveState; clientId: string }
const C = createContext<Ctx | null>(null)

export function CaveProvider({ clientId, children }: { clientId: string; children: ReactNode }) {
  const { session } = useAuth()
  const { store, state } = useCave(clientId, session)
  if (!store) return null
  return <C.Provider value={{ store, state, clientId }}>{children}</C.Provider>
}
export const useCaveCtx = () => {
  const c = useContext(C)
  if (!c) throw new Error('CaveProvider manquant')
  return c
}
