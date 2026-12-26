import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useCave, type CaveState, type CaveStore } from '../data/store'
import { useAuth } from './auth'
import type { PhotoKey } from './photos'
import { photosCartes } from './photosCartes'
import type { CaveLine } from './types'

interface Ctx { store: CaveStore; state: CaveState; clientId: string; photos: Map<string, PhotoKey> }
const C = createContext<Ctx | null>(null)

export function CaveProvider({ clientId, children }: { clientId: string; children: ReactNode }) {
  const { session } = useAuth()
  const { store, state } = useCave(clientId, session)
  const lines = state.data.lines
  const photos = useMemo(() => photosCartes(lines), [lines])
  if (!store) return null
  return <C.Provider value={{ store, state, clientId, photos }}>{children}</C.Provider>
}
export const useCaveCtx = () => {
  const c = useContext(C)
  if (!c) throw new Error('CaveProvider manquant')
  return c
}

/** Photo de carte d'un vin de la cave ouverte. */
export const usePhotoCarte = (l: CaveLine): PhotoKey => useCaveCtx().photos.get(l.id) ?? photosCartes([l]).get(l.id)!
