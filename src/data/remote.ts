import type {
  Article, AuditEntry, CaveData, Client, ContactRequest, InternalNote, Op, Service, Session, SiteSettings, SoireeRequest, WineRequest,
} from '../lib/types'

export type ClientRow = Client & { bouteilles: number }

export interface Remote {
  mode: 'demo' | 'supabase'
  // Authentification
  currentSession(): Promise<Session | null>
  signIn(email: string, password: string): Promise<Session>
  signOut(): Promise<void>
  // Cave d'un client
  fetchCave(clientId: string): Promise<CaveData>
  push(clientId: string, ops: Op[], session: Session): Promise<void>
  // Clients (administrateur)
  listClients(): Promise<ClientRow[]>
  getClient(id: string): Promise<Client | null>
  createClient(input: { prenom: string; nom: string; email: string; telephone?: string }): Promise<Client>
  invite(clientId: string): Promise<void>
  setClientStatus(id: string, statut: Client['statut']): Promise<void>
  setFinAcces(id: string, date: string | null): Promise<void>
  listNotes(clientId: string): Promise<InternalNote[]>
  addNote(clientId: string, texte: string): Promise<void>
  listAudit(clientId: string): Promise<AuditEntry[]>
  // Contenu public
  listServices(includeHidden?: boolean): Promise<Service[]>
  saveService(s: Partial<Service> & { titre: string }): Promise<void>
  listArticles(includeDrafts?: boolean): Promise<Article[]>
  saveArticle(a: Partial<Article> & { titre: string }): Promise<void>
  getPage(slug: string): Promise<{ titre: string; contenu: string } | null>
  // Soirées
  listSoirees(clientId?: string): Promise<SoireeRequest[]>
  createSoiree(s: Omit<SoireeRequest, 'id' | 'creeLe' | 'statut'>): Promise<void>
  updateSoiree(id: string, patch: Partial<SoireeRequest>): Promise<void>
  // Demandes d'achat de vin
  listWineRequests(clientId?: string): Promise<WineRequest[]>
  createWineRequest(r: Omit<WineRequest, 'id' | 'creeLe' | 'statut' | 'clientNom'>): Promise<void>
  updateWineRequest(id: string, statut: WineRequest['statut']): Promise<void>
  // Paramètres du site
  getSettings(): Promise<SiteSettings>
  saveSettings(s: Partial<SiteSettings>): Promise<void>
  // Contact
  /** piege : valeur du champ piège anti-robot, vérifiée aussi côté serveur. */
  sendContact(c: Omit<ContactRequest, 'id' | 'creeLe' | 'statut'> & { piege?: string }): Promise<void>
  listContacts(): Promise<ContactRequest[]>
  updateContact(id: string, statut: ContactRequest['statut']): Promise<void>
  // Consentements (activation du compte)
  activate(password: string): Promise<Session>
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
