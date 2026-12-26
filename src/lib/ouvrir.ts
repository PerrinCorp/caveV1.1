import { useCallback, useRef, useState } from 'react'
import { useCaveCtx } from './cavectx'
import { useMouvements } from './mouvements'
import { useToast } from './toast'

/** Délai pendant lequel un second clic est ignoré, même si l'enregistrement est immédiat (double clic). */
const ANTI_DOUBLE_CLIC = 600

/** « J'ouvre » en un clic : une bouteille sort du stock, avec un bouton Annuler. Commun à tous les écrans. */
export function useOuvrir() {
  const { store } = useCaveCtx()
  const toast = useToast()
  const { annuler } = useMouvements()
  const dernier = useRef(0)
  const verrous = useRef(new Set<string>())
  const [enCours, setEnCours] = useState<ReadonlySet<string>>(new Set())

  const ouvrir = useCallback(async (lineId: string) => {
    const t = performance.now()
    // La liste peut se réordonner après un clic : le second clic d'un double clic ne doit pas ouvrir le vin suivant.
    if (verrous.current.has(lineId) || (dernier.current && t - dernier.current < ANTI_DOUBLE_CLIC)) return
    dernier.current = t
    verrous.current.add(lineId)
    setEnCours(new Set(verrous.current))
    try {
      const { movementId, saved } = store.openOne(lineId)
      toast(`Bouteille ouverte, ${store.qty(lineId)} en stock.`, { action: { label: 'Annuler', run: () => annuler(movementId) }, key: movementId })
      try { await saved } catch (e) { toast((e as Error).message, { error: true, key: movementId, ms: 8000 }) }
    } catch (e) {
      toast((e as Error).message, { error: true })
    } finally {
      verrous.current.delete(lineId)
      setEnCours(new Set(verrous.current))
    }
  }, [store, toast, annuler])

  return { ouvrir, enCours }
}
