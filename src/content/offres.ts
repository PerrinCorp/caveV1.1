import { CONDITIONS_INTERVENTION, type Abonnement } from './abonnements'

/** Les deux abonnements : noms, prix et textes. Source unique de l'accueil, de la page Services et du formulaire de contact. */
export interface Offre {
  cle: Abonnement
  nom: string
  /** Prix en euros. */
  prixMois: number
  prixAn: number
  accroche: string
  description: string
  avantages: { texte: string; detail?: string }[]
  bouton: string
}

export const OFFRES: Offre[] = [
  {
    cle: 'digital', nom: 'Digital', prixMois: 9.99, prixAn: 99,
    accroche: 'Votre cave, toujours à jour.',
    description: 'Suivez vos bouteilles, retrouvez-les facilement et gardez votre inventaire à jour, où que vous soyez.',
    avantages: [{ texte: 'Accès à votre espace personnel « Ma cave »' }, { texte: 'Gestion de votre cave à vin' }, { texte: 'Inventaire de vos bouteilles' }, { texte: 'Accords mets et vins classiques' }],
    bouton: 'Choisir Digital',
  },
  {
    cle: 'sommelier', nom: 'Sommelier', prixMois: 24.99, prixAn: 249,
    accroche: 'Votre cave, avec un sommelier à vos côtés.',
    description: 'Tout l\'abonnement Digital, avec les conseils personnels d\'un sommelier et un accès à sa sélection de vins.',
    avantages: [
      { texte: 'Tout l\'abonnement Digital' },
      { texte: 'Accords mets et vins personnalisés, imaginés par votre sommelier' },
      { texte: 'Accès au catalogue de 3 000 références' },
      { texte: 'Possibilité d\'intervention sur place pour l\'inventaire de votre cave', detail: CONDITIONS_INTERVENTION },
    ],
    bouton: 'Choisir Sommelier',
  },
]
/** 9.99 → « 9,99 € », 99 → « 99 € ». */
export const euros = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}\u00a0€`
/** Ce que coûtent douze mois payés au mois : prix barré à côté du prix annuel. */
export const douzeMois = (o: Offre) => Math.round(o.prixMois * 1200) / 100
export const offre = (cle: string | null | undefined) => OFFRES.find((o) => o.cle === cle)

/** Mise en avant du catalogue, dans le bloc Sommelier de la page Services. */
export const CATALOGUE = {
  nombre: 3000,
  /** Le titre se lit « 3 000 références. Une seule question : laquelle ouvrir ? » ; le nombre est affiché en très grand. */
  titreApresNombre: 'références.',
  question: 'Une seule question : laquelle ouvrir ?',
  texte: 'Des grands classiques aux belles découvertes, explorez une sélection de 3 000 vins, avec un sommelier pour vous guider vers celui qui vous ressemble.',
}
