import type { Article, AuditEntry, CaveData, Client, ContactRequest, InternalNote, Op, Service, Session, SiteSettings, SoireeRequest, WineRequest } from '../lib/types'
import { slugify, type ClientRow, type Remote } from './remote'
import { applyOps } from './apply'
import { quantiteOf, today } from '../lib/wine'
import { ADMIN_ID, CLAIRE, legalPages, seedArticles, seedCave, seedClients, seedContacts, seedNotes, seedServices, seedSettings, seedSoirees, seedWineRequests } from './seed'

interface ServerState {
  clients: Client[]
  caves: Record<string, CaveData>
  notes: InternalNote[]
  audit: Record<string, AuditEntry[]>
  services: Service[]
  articles: Article[]
  soirees: SoireeRequest[]
  contacts: ContactRequest[]
  wineRequests: WineRequest[]
  settings: SiteSettings
}

const KEY = 'cave-demo-v2' // v2 : offres et données du feedback de décembre 2026
const SESSION_KEY = 'cave-demo-session'

const personas: Record<string, Session> = {
  'claire.dubois@exemple.be': { id: 'u-claire', email: 'claire.dubois@exemple.be', role: 'client', prenom: 'Claire', nom: 'Dubois', clientId: CLAIRE },
  'marc.lambert@exemple.be': { id: 'u-marc', email: 'marc.lambert@exemple.be', role: 'client', prenom: 'Marc', nom: 'Lambert', clientId: 'c-marc' },
  'benjamin@exemple.be': { id: ADMIN_ID, email: 'benjamin@exemple.be', role: 'admin', prenom: 'Benjamin', nom: 'Peterkenne', clientId: null },
}

/** Comme my_client_id() côté serveur : après la fin d'abonnement, la cave n'est plus accessible. */
function withAccess(s: Session | null): Session | null {
  if (!s?.clientId) return s
  const c = load().clients.find((x) => x.id === s.clientId)
  return c?.finAcces && c.finAcces < today() ? { ...s, clientId: null } : s
}

const empty = (): CaveData => ({ lines: [], movements: [], tastings: [], comments: [] })

function load(): ServerState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  const s: ServerState = {
    clients: seedClients(), caves: { [CLAIRE]: seedCave() }, notes: seedNotes(), audit: {},
    services: seedServices(), articles: seedArticles(), soirees: seedSoirees(), contacts: seedContacts(),
    wineRequests: seedWineRequests(), settings: seedSettings(),
  }
  save(s)
  return s
}
function save(s: ServerState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ }
}

export const demoRemote: Remote = {
  mode: 'demo',

  async currentSession() {
    try { return withAccess(JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')) } catch { return null }
  },
  async signIn(email) {
    const s = personas[email.trim().toLowerCase()]
    if (!s) throw new Error('Identifiants inconnus. En mode démo, choisissez un profil proposé.')
    localStorage.setItem(SESSION_KEY, JSON.stringify(s))
    return withAccess(s)!
  },
  async signOut() { localStorage.removeItem(SESSION_KEY) },
  async activate() {
    const s = await this.currentSession()
    if (!s) throw new Error('Lien d\'activation invalide en mode démo.')
    return s
  },

  async fetchCave(clientId) {
    return structuredClone(load().caves[clientId] ?? empty())
  },
  async push(clientId, ops: Op[], session) {
    const s = load()
    const cave = s.caves[clientId] ?? empty()
    s.caves[clientId] = applyOps(cave, ops)
    const log = (s.audit[clientId] ??= [])
    for (const op of ops) {
      const resume =
        op.kind === 'movement.add' ? `${op.movement.type} de ${Math.abs(op.movement.qty)} bouteille(s)`
        : op.kind === 'line.upsert' ? `Fiche vin ${op.line.domaine}, ${op.line.cuvee}`
        : op.kind === 'line.delete' ? 'Suppression d\'une fiche vin'
        : op.kind === 'tasting.upsert' ? 'Dégustation notée ou modifiée'
        : 'Commentaire ajouté'
      log.unshift({ id: op.id, entite: op.kind.split('.')[0], action: op.kind.split('.')[1], resume, auteurRole: session.role, date: op.at })
    }
    const c = s.clients.find((x) => x.id === clientId)
    if (c && session.role === 'client') c.derniereActivite = new Date().toISOString()
    save(s)
  },

  async listClients(): Promise<ClientRow[]> {
    const s = load()
    return s.clients.map((c) => {
      const cave = s.caves[c.id]
      const bouteilles = cave ? cave.lines.filter((l) => !l.supprimeLe).reduce((n, l) => n + Math.max(0, quantiteOf(cave.movements, l.id)), 0) : 0
      return { ...c, bouteilles }
    })
  },
  async getClient(id) { return load().clients.find((c) => c.id === id) ?? null },
  async createClient(input) {
    const s = load()
    const c: Client = { id: 'c-' + crypto.randomUUID().slice(0, 8), ...input, statut: 'invite', etiquettes: [], creeLe: new Date().toISOString() }
    s.clients.unshift(c)
    save(s)
    return c
  },
  async invite(clientId) {
    const s = load()
    const c = s.clients.find((x) => x.id === clientId)
    if (c) c.statut = 'invite'
    save(s)
  },
  async setClientStatus(id, statut) {
    const s = load()
    const c = s.clients.find((x) => x.id === id)
    if (c) c.statut = statut
    save(s)
  },
  async setFinAcces(id, date) {
    const s = load()
    const c = s.clients.find((x) => x.id === id)
    if (c) c.finAcces = date || undefined
    save(s)
  },
  async listNotes(clientId) { return load().notes.filter((n) => n.clientId === clientId) },
  async addNote(clientId, texte) {
    const s = load()
    s.notes.unshift({ id: crypto.randomUUID(), clientId, texte, creeLe: new Date().toISOString() })
    save(s)
  },
  async listAudit(clientId) { return load().audit[clientId] ?? [] },

  async listServices(includeHidden) {
    const all = load().services.slice().sort((a, b) => a.ordre - b.ordre)
    return includeHidden ? all : all.filter((x) => x.visible)
  },
  async saveService(input) {
    const s = load()
    const i = s.services.findIndex((x) => x.id === input.id)
    if (i >= 0) s.services[i] = { ...s.services[i], ...input } as Service
    else s.services.push({
      id: crypto.randomUUID(), slug: slugify(input.titre), resume: '', description: '', tarif: 'Sur devis',
      ordre: s.services.length + 1, misEnAvant: false, visible: true, ...input,
    } as Service)
    save(s)
  },
  async listArticles(includeDrafts) {
    const all = load().articles.slice().sort((a, b) => (b.publieLe ?? '').localeCompare(a.publieLe ?? ''))
    return includeDrafts ? all : all.filter((a) => a.statut === 'publie')
  },
  async saveArticle(input) {
    const s = load()
    const i = s.articles.findIndex((x) => x.id === input.id)
    if (i >= 0) s.articles[i] = { ...s.articles[i], ...input } as Article
    else s.articles.push({
      id: crypto.randomUUID(), slug: slugify(input.titre), extrait: '', contenu: '', categorie: 'Actualités',
      statut: 'brouillon', ...input,
    } as Article)
    const a = s.articles.find((x) => x.id === input.id) ?? s.articles[s.articles.length - 1]
    if (a.statut === 'publie' && !a.publieLe) a.publieLe = new Date().toISOString()
    save(s)
  },
  async getPage(slug) { return legalPages[slug] ?? null },

  async listSoirees(clientId) {
    const all = load().soirees.slice().sort((a, b) => b.creeLe.localeCompare(a.creeLe))
    return clientId ? all.filter((x) => x.clientId === clientId) : all
  },
  async createSoiree(input) {
    const s = load()
    const c = s.clients.find((x) => x.id === input.clientId)
    s.soirees.unshift({ ...input, id: crypto.randomUUID(), statut: 'nouvelle', creeLe: new Date().toISOString(), clientNom: c ? `${c.prenom} ${c.nom}` : undefined })
    save(s)
  },
  async updateSoiree(id, patch) {
    const s = load()
    const x = s.soirees.find((y) => y.id === id)
    if (x) Object.assign(x, patch)
    save(s)
  },

  async listWineRequests(clientId) {
    const all = load().wineRequests.slice().sort((a, b) => b.creeLe.localeCompare(a.creeLe))
    return clientId ? all.filter((x) => x.clientId === clientId) : all
  },
  async createWineRequest(input) {
    const s = load()
    const c = s.clients.find((x) => x.id === input.clientId)
    s.wineRequests.unshift({ ...input, id: crypto.randomUUID(), statut: 'nouvelle', creeLe: new Date().toISOString(), clientNom: c ? `${c.prenom} ${c.nom}` : undefined })
    save(s)
    // Notification e-mail au conseiller : à brancher (fonction notify-wine-request), rien n'est envoyé en démo.
  },
  async updateWineRequest(id, statut) {
    const s = load()
    const x = s.wineRequests.find((y) => y.id === id)
    if (x) x.statut = statut
    save(s)
  },
  async getSettings() { return { ...seedSettings(), ...load().settings } },
  async saveSettings(patch) {
    const s = load()
    s.settings = { ...seedSettings(), ...s.settings, ...patch }
    save(s)
  },

  async sendContact(c) {
    const s = load()
    const { piege: _piege, ...rest } = c
    s.contacts.unshift({ ...rest, id: crypto.randomUUID(), statut: 'nouveau', creeLe: new Date().toISOString() })
    save(s)
  },
  async listContacts() { return load().contacts },
  async updateContact(id, statut) {
    const s = load()
    const x = s.contacts.find((y) => y.id === id)
    if (x) x.statut = statut
    save(s)
  },
}

export const demoPersonas = personas
export function resetDemo() {
  localStorage.removeItem(KEY)
  Object.keys(localStorage).filter((k) => k.startsWith('cave:')).forEach((k) => localStorage.removeItem(k))
}
