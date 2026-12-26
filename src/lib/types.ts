import type { Abonnement } from '../content/abonnements'

export type Couleur = 'rouge' | 'blanc' | 'rose' | 'orange'
export type TypeVin = 'tranquille' | 'effervescent' | 'moelleux' | 'mute'
export type Role = 'client' | 'admin'
export type Sens = 'entree' | 'sortie' | 'correction'
export type Occasion = 'quotidien' | 'amis' | 'fete' | 'autre'
export type Ressenti = 'trop_tot' | 'parfait' | 'trop_tard'
/** Potentiel de garde : vin de garde (période et apogée) ou vin à boire jeune (« à boire dans les N ans »). */
export type Garde = 'garde' | 'jeune'

export interface Session {
  id: string
  email: string
  role: Role
  prenom: string
  nom: string
  clientId: string | null
}

export interface Client {
  id: string
  email: string
  prenom: string
  nom: string
  telephone?: string
  statut: 'invite' | 'actif' | 'desactive'
  etiquettes: string[]
  creeLe: string
  derniereActivite?: string
  /** Fin d'abonnement (AAAA-MM-JJ), saisie par le conseiller. */
  finAcces?: string
  /** Abonnement du client. Pas encore de colonne en base (voir docs/propositions/0004_abonnement.sql) : absent hors démo. */
  abonnement?: Abonnement
}

export interface CaveLine {
  id: string
  clientId: string
  domaine: string
  cuvee: string
  millesime: number | null
  couleur: Couleur
  type: TypeVin
  appellation?: string
  pays?: string
  region?: string
  cepages: string[]
  degre?: number
  formatCl: number
  debut?: number
  apogeeDebut?: number
  apogeeFin?: number
  fin?: number
  /** Absent sur d'anciennes données : vaut alors 'garde'. */
  garde: Garde
  /** « Ouvrir ou carafer environ 2 h avant », coché par le client ou le conseiller. */
  carafer?: boolean
  accords: string[]
  accordsLibre?: string
  prix?: number
  emplacement?: string
  photo?: string
  favori: boolean
  origine: 'client' | 'conseiller'
  creePar: string
  creeLe: string
  modifieLe: string
  supprimeLe?: string
}

export interface Movement {
  id: string
  lineId: string
  clientId: string
  sens: Sens
  type: string
  qty: number // signé
  date: string // AAAA-MM-JJ
  motif?: string
  auteur: string
  auteurRole: Role
  creeLe: string
  supprimeLe?: string
  aVerifier?: boolean
}

export interface Tasting {
  id: string
  movementId: string
  lineId: string
  clientId: string
  note?: number
  commentaire?: string
  plat?: string
  occasion?: Occasion
  ressenti?: Ressenti
  auteur: string
  notedAt: string
}

export interface Comment {
  id: string
  lineId: string
  clientId: string
  auteur: string
  role: Role
  texte: string
  date: string
}

export interface CaveData {
  lines: CaveLine[]
  movements: Movement[]
  tastings: Tasting[]
  comments: Comment[]
}

export type Op =
  | { id: string; kind: 'line.upsert'; line: CaveLine; at: string }
  | { id: string; kind: 'line.delete'; lineId: string; at: string }
  | { id: string; kind: 'movement.add'; movement: Movement; at: string }
  | { id: string; kind: 'tasting.upsert'; tasting: Tasting; at: string }
  | { id: string; kind: 'comment.add'; comment: Comment; at: string }

export interface Service {
  id: string
  slug: string
  titre: string
  resume: string
  description: string
  tarif: string
  ordre: number
  misEnAvant: boolean
  visible: boolean
}

export interface Article {
  id: string
  slug: string
  titre: string
  extrait: string
  contenu: string
  categorie: string
  statut: 'brouillon' | 'programme' | 'publie' | 'archive'
  publieLe?: string
}

export interface SoireeRequest {
  id: string
  clientId: string
  clientNom?: string
  dateSouhaitee?: string
  invites?: number
  typeSoiree?: string
  menu?: string
  budgetVins?: string
  utiliserCave: boolean
  remarques?: string
  statut: 'nouvelle' | 'devis_envoye' | 'confirmee' | 'realisee' | 'annulee'
  referenceDevis?: string
  creeLe: string
}

/** Demande d'achat de vin d'un abonné : Benjamin trouve et vend les vins, règlement hors site. */
export interface WineRequest {
  id: string
  clientId: string
  clientNom?: string
  budget: string
  recherche: string
  commune: string
  delai?: string
  statut: 'nouvelle' | 'en_cours' | 'proposee' | 'livree' | 'annulee'
  creeLe: string
}

/** Paramètres du site modifiables par le conseiller (table site_settings). null = à fournir. */
export interface SiteSettings {
  minimumCommande: string | null
}

export interface ContactRequest {
  id: string
  nom: string
  email: string
  telephone?: string
  objet: string
  message: string
  statut: 'nouveau' | 'en_cours' | 'traite'
  creeLe: string
}

export interface InternalNote {
  id: string
  clientId: string
  texte: string
  relance?: string
  creeLe: string
}

export interface AuditEntry {
  id: string
  entite: string
  action: string
  resume: string
  auteurRole: Role
  date: string
}
