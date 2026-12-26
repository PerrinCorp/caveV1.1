import { useCallback } from 'react'
import { useCaveCtx } from './cavectx'
import { useToast } from './toast'
import { plural } from './wine'

/** Boutons + et − de la fiche, et annulation d'une opération, avec leurs messages. */
export function useMouvements() {
  const { store } = useCaveCtx()
  const toast = useToast()

  const annuler = useCallback((movementId: string) => {
    try {
      store.undoMovement(movementId)
      toast('Opération annulée.', { action: { label: 'Rétablir', run: () => {
        try { store.restoreMovement(movementId); toast('Opération rétablie.') } catch (e) { toast((e as Error).message, { error: true }) }
      } } })
    } catch (e) { toast((e as Error).message, { error: true }) }
  }, [store, toast])

  const ajuster = useCallback((lineId: string, pas: 1 | -1) => {
    try {
      const m = store.adjust(lineId, pas)
      const n = Math.abs(m.qty)
      toast(`${pas > 0 ? plural(n, 'bouteille ajoutée', 'bouteilles ajoutées') : plural(n, 'bouteille retirée', 'bouteilles retirées')}, ${store.qty(lineId)} en stock.`,
        { action: { label: 'Annuler', run: () => annuler(m.id) } })
    } catch (e) { toast((e as Error).message, { error: true }) }
  }, [store, toast, annuler])

  return { ajuster, annuler }
}
