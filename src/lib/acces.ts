import type { Abonnement } from '../content/abonnements'
import { today } from './wine'

/** Objets du formulaire de contact. */
export const OBJET_ACCES = 'Abonnement Ma cave'
export const OBJET_INVENTAIRE = 'Inventaire sur place'
export const OBJETS_CONTACT = [OBJET_ACCES, OBJET_INVENTAIRE, 'Autre']

export const contactUrl = (objet: string, sujet?: string) =>
  `/contact?objet=${encodeURIComponent(objet)}${sujet ? `&sujet=${encodeURIComponent(sujet)}` : ''}`

/** Formulaire de contact avec l'offre présélectionnée. */
export const offreUrl = (cle: Abonnement) => `${contactUrl(OBJET_ACCES)}&offre=${cle}`

/** Fin d'abonnement (clients.fin_acces, AAAA-MM-JJ) : l'accès est coupé le lendemain, côté serveur. */
export function finAcces(date: string | undefined | null, ref = today()) {
  if (!date) return null
  const jours = Math.round((Date.parse(date + 'T12:00:00Z') - Date.parse(ref + 'T12:00:00Z')) / 86400000)
  return { date, jours, termine: jours < 0, bientot: jours >= 0 && jours <= 30 }
}

/** Libellé court du repère : « Se termine dans 12 jours », « Se termine aujourd'hui », « Terminé ». */
export function finAccesLabel(f: NonNullable<ReturnType<typeof finAcces>>) {
  if (f.termine) return 'Abonnement terminé'
  if (f.jours === 0) return 'Se termine aujourd\'hui'
  return `Se termine dans ${f.jours} jour${f.jours > 1 ? 's' : ''}`
}
