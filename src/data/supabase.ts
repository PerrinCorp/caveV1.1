import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type {
  Article, AuditEntry, CaveData, CaveLine, Client, Comment, ContactRequest, InternalNote, Movement, Op, Service, Session,
  SiteSettings, SoireeRequest, Tasting, WineRequest,
} from '../lib/types'
import { slugify, type ClientRow, type Remote } from './remote'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const supabaseConfigured = Boolean(url && key)
export const sb: SupabaseClient | null = supabaseConfigured ? createClient(url!, key!) : null

const db = () => {
  if (!sb) throw new Error('Supabase non configuré')
  return sb
}
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message) }

// ───────── Mappages base de données ↔ application ─────────
const toLine = (r: any, photo?: string): CaveLine => ({
  id: r.id, clientId: r.client_id, domaine: r.domaine, cuvee: r.cuvee, millesime: r.millesime, couleur: r.couleur,
  type: r.type, appellation: r.appellation ?? undefined, pays: r.pays ?? undefined, region: r.region ?? undefined,
  cepages: r.cepages ?? [], degre: r.degre ?? undefined, formatCl: Number(r.format_cl),
  debut: r.debut ?? undefined, apogeeDebut: r.apogee_debut ?? undefined, apogeeFin: r.apogee_fin ?? undefined, fin: r.fin ?? undefined,
  garde: r.garde === 'jeune' ? 'jeune' : 'garde', carafer: Boolean(r.carafer),
  accords: r.accords ?? [], accordsLibre: r.accords_libre ?? undefined, prix: r.prix_unitaire != null ? Number(r.prix_unitaire) : undefined,
  emplacement: r.emplacement ?? undefined, photo, favori: r.favori, origine: r.origine, creePar: r.cree_par ?? '',
  creeLe: r.created_at, modifieLe: r.updated_at, supprimeLe: r.deleted_at ?? undefined,
})
const fromLine = (l: CaveLine, photoPath?: string | null) => ({
  id: l.id, client_id: l.clientId, domaine: l.domaine, cuvee: l.cuvee, millesime: l.millesime, couleur: l.couleur, type: l.type,
  appellation: l.appellation ?? null, pays: l.pays ?? null, region: l.region ?? null, cepages: l.cepages, degre: l.degre ?? null,
  format_cl: l.formatCl, debut: l.debut ?? null, apogee_debut: l.apogeeDebut ?? null, apogee_fin: l.apogeeFin ?? null, fin: l.fin ?? null,
  garde: l.garde ?? 'garde', carafer: Boolean(l.carafer),
  accords: l.accords, accords_libre: l.accordsLibre ?? null, prix_unitaire: l.prix ?? null, emplacement: l.emplacement ?? null,
  ...(photoPath !== undefined ? { photo_path: photoPath } : {}), favori: l.favori, origine: l.origine,
  updated_at: new Date().toISOString(), deleted_at: l.supprimeLe ?? null,
})
const toMovement = (r: any): Movement => ({
  id: r.id, lineId: r.line_id, clientId: r.client_id, sens: r.sens, type: r.type, qty: r.qty, date: r.date, motif: r.motif ?? undefined,
  auteur: r.auteur ?? '', auteurRole: r.auteur_role, creeLe: r.created_at, supprimeLe: r.deleted_at ?? undefined,
})
const toTasting = (r: any): Tasting => ({
  id: r.id, movementId: r.movement_id, lineId: r.line_id, clientId: r.client_id, note: r.note != null ? Number(r.note) : undefined,
  commentaire: r.commentaire ?? undefined, plat: r.plat ?? undefined, occasion: r.occasion ?? undefined, ressenti: r.ressenti ?? undefined,
  auteur: r.auteur ?? '', notedAt: r.note_le,
})
const toComment = (r: any): Comment => ({
  id: r.id, lineId: r.line_id, clientId: r.client_id, auteur: r.auteur ?? '', role: r.role, texte: r.texte, date: r.created_at,
})
const toClient = (r: any, statut: Client['statut']): Client => ({
  id: r.id, email: r.email, prenom: r.prenom, nom: r.nom, telephone: r.telephone ?? undefined, statut,
  etiquettes: r.etiquettes ?? [], creeLe: r.created_at, finAcces: r.fin_acces ?? undefined,
})
const toSoiree = (r: any): SoireeRequest => ({
  id: r.id, clientId: r.client_id, clientNom: r.clients ? `${r.clients.prenom} ${r.clients.nom}` : undefined,
  dateSouhaitee: r.date_souhaitee ?? undefined, invites: r.invites ?? undefined, typeSoiree: r.type_soiree ?? undefined,
  menu: r.menu ?? undefined, budgetVins: r.budget_vins ?? undefined, utiliserCave: r.utiliser_cave, remarques: r.remarques ?? undefined,
  statut: r.statut, referenceDevis: r.reference_devis ?? undefined, creeLe: r.created_at,
})
const toWineRequest = (r: any): WineRequest => ({
  id: r.id, clientId: r.client_id, clientNom: r.clients ? `${r.clients.prenom} ${r.clients.nom}` : undefined, budget: r.budget,
  recherche: r.recherche, commune: r.commune, delai: r.delai ?? undefined, statut: r.statut, creeLe: r.created_at,
})
const SETTING_KEYS: Record<keyof SiteSettings, string> = { minimumCommande: 'minimum_commande' }

const toService = (r: any): Service => ({
  id: r.id, slug: r.slug, titre: r.titre, resume: r.resume, description: r.description, tarif: r.tarif, ordre: r.ordre,
  misEnAvant: r.mis_en_avant, visible: r.visible,
})
const toArticle = (r: any): Article => ({
  id: r.id, slug: r.slug, titre: r.titre, extrait: r.extrait, contenu: r.contenu, categorie: r.categorie, statut: r.statut, publieLe: r.publie_le ?? undefined,
})

async function sessionFrom(userId: string, email: string): Promise<Session> {
  const { data: p, error } = await db().from('profiles').select('*').eq('id', userId).single()
  fail(error)
  let clientId: string | null = null
  if (p!.role === 'client') {
    const { data: c } = await db().from('clients').select('id').eq('user_id', userId).maybeSingle()
    clientId = c?.id ?? null
  }
  if (p!.statut === 'desactive') {
    await db().auth.signOut()
    throw new Error('Votre accès est désactivé. Contactez votre conseiller.')
  }
  return { id: userId, email, role: p!.role, prenom: p!.prenom, nom: p!.nom, clientId }
}

const photoPathOf = (clientId: string, lineId: string) => `${clientId}/${lineId}.jpg`
async function uploadPhoto(clientId: string, lineId: string, dataUrl: string) {
  const blob = await (await fetch(dataUrl)).blob()
  const path = photoPathOf(clientId, lineId)
  const { error } = await db().storage.from('etiquettes').upload(path, blob, { upsert: true, contentType: 'image/jpeg' })
  fail(error)
  return path
}

export const supabaseRemote: Remote = {
  mode: 'supabase',

  async currentSession() {
    const { data } = await db().auth.getSession()
    const u = data.session?.user
    return u ? sessionFrom(u.id, u.email ?? '') : null
  },
  async signIn(email, password) {
    const { data, error } = await db().auth.signInWithPassword({ email, password })
    fail(error)
    await db().rpc('touch_login') // seul champ du profil que l'utilisateur peut écrire (migration 0002)
    return sessionFrom(data.user!.id, data.user!.email ?? email)
  },
  async signOut() { await db().auth.signOut() },
  async activate(password) {
    // Le lien d'invitation ouvre une session ; on définit le mot de passe puis les consentements (RG, 5.1).
    const { data, error } = await db().auth.updateUser({ password })
    fail(error)
    const u = data.user
    if (!u) throw new Error('Lien d\'activation expiré. Demandez une nouvelle invitation à votre conseiller.')
    // Consentements et passage en statut actif, côté serveur (migration 0002).
    fail((await db().rpc('activate_account', { p_cgu_version: '2026-11' })).error)
    return sessionFrom(u.id, u.email ?? '')
  },

  async fetchCave(clientId): Promise<CaveData> {
    const [l, m, t, c] = await Promise.all([
      db().from('cave_lines').select('*').eq('client_id', clientId),
      db().from('movements').select('*').eq('client_id', clientId),
      db().from('tastings').select('*').eq('client_id', clientId),
      db().from('comments').select('*').eq('client_id', clientId),
    ])
    for (const r of [l, m, t, c]) fail(r.error)
    const paths = (l.data ?? []).filter((r) => r.photo_path).map((r) => r.photo_path as string)
    const signed: Record<string, string> = {}
    if (paths.length) {
      const { data } = await db().storage.from('etiquettes').createSignedUrls(paths, 60 * 60 * 24)
      data?.forEach((s) => { if (s.path && s.signedUrl) signed[s.path] = s.signedUrl })
    }
    return {
      lines: (l.data ?? []).map((r) => toLine(r, r.photo_path ? signed[r.photo_path] : undefined)),
      movements: (m.data ?? []).map(toMovement),
      tastings: (t.data ?? []).map(toTasting),
      comments: (c.data ?? []).map(toComment),
    }
  },

  async push(clientId, ops: Op[], session) {
    for (const op of ops) {
      // Les opérations sont idempotentes (identifiants créés sur l'appareil) : un rejeu ne crée pas de doublon.
      if (op.kind === 'line.upsert') {
        let path: string | null | undefined
        if (op.line.photo?.startsWith('data:')) path = await uploadPhoto(clientId, op.line.id, op.line.photo)
        const row = { ...fromLine(op.line, path), cree_par: session.id, modifie_par: session.id }
        const { error } = await db().from('cave_lines').upsert(row)
        fail(error)
      } else if (op.kind === 'line.delete') {
        const { error } = await db().from('cave_lines').update({ deleted_at: op.at, modifie_par: session.id }).eq('id', op.lineId)
        fail(error)
      } else if (op.kind === 'movement.add') {
        const m = op.movement
        const { error } = await db().from('movements').upsert({
          id: m.id, line_id: m.lineId, client_id: m.clientId, sens: m.sens, type: m.type, qty: m.qty, date: m.date,
          motif: m.motif ?? null, auteur: session.id, auteur_role: session.role, deleted_at: m.supprimeLe ?? null,
        })
        fail(error)
      } else if (op.kind === 'tasting.upsert') {
        const t = op.tasting
        const { error } = await db().from('tastings').upsert({
          id: t.id, movement_id: t.movementId, line_id: t.lineId, client_id: t.clientId, note: t.note ?? null,
          commentaire: t.commentaire ?? null, plat: t.plat ?? null, occasion: t.occasion ?? null, ressenti: t.ressenti ?? null,
          auteur: session.id, note_le: t.notedAt,
        })
        fail(error)
      } else if (op.kind === 'comment.add') {
        const c = op.comment
        const { error } = await db().from('comments').upsert({
          id: c.id, line_id: c.lineId, client_id: c.clientId, auteur: session.id, role: session.role, texte: c.texte,
        })
        fail(error)
      }
    }
  },

  async listClients(): Promise<ClientRow[]> {
    const { data, error } = await db().from('clients').select('*, profiles:user_id(statut)').order('created_at', { ascending: false })
    fail(error)
    const { data: qs } = await db().from('line_quantities').select('line_id, quantite, cave_lines!inner(client_id, deleted_at)')
    const bottles: Record<string, number> = {}
    ;(qs ?? []).forEach((q: any) => {
      if (q.cave_lines.deleted_at) return
      bottles[q.cave_lines.client_id] = (bottles[q.cave_lines.client_id] ?? 0) + Math.max(0, q.quantite)
    })
    return (data ?? []).map((r: any) => ({ ...toClient(r, r.profiles?.statut ?? 'invite'), bouteilles: bottles[r.id] ?? 0 }))
  },
  async getClient(id) {
    const { data } = await db().from('clients').select('*, profiles:user_id(statut)').eq('id', id).maybeSingle()
    return data ? toClient(data, (data as any).profiles?.statut ?? 'invite') : null
  },
  async createClient(input) {
    const { data, error } = await db().from('clients').insert(input).select().single()
    fail(error)
    return toClient(data, 'invite')
  },
  async invite(clientId) {
    const { error } = await db().functions.invoke('invite-client', { body: { clientId } })
    fail(error)
  },
  async setClientStatus(id, statut) {
    const { data: c } = await db().from('clients').select('user_id').eq('id', id).single()
    if (c?.user_id) fail((await db().from('profiles').update({ statut }).eq('id', c.user_id)).error)
  },
  async setFinAcces(id, date) {
    fail((await db().from('clients').update({ fin_acces: date || null }).eq('id', id)).error)
  },
  async listNotes(clientId) {
    const { data, error } = await db().from('internal_notes').select('*').eq('client_id', clientId).order('created_at', { ascending: false })
    fail(error)
    return (data ?? []).map((r): InternalNote => ({ id: r.id, clientId: r.client_id, texte: r.texte, relance: r.relance ?? undefined, creeLe: r.created_at }))
  },
  async addNote(clientId, texte) {
    const { data: u } = await db().auth.getUser()
    fail((await db().from('internal_notes').insert({ client_id: clientId, texte, auteur: u.user?.id })).error)
  },
  async listAudit(clientId) {
    const { data, error } = await db().from('audit_log').select('*').eq('client_id', clientId).order('created_at', { ascending: false }).limit(200)
    fail(error)
    return (data ?? []).map((r): AuditEntry => ({
      id: String(r.id), entite: r.entite, action: r.action, auteurRole: r.auteur_role ?? 'client', date: r.created_at,
      resume: `${r.entite} : ${r.action === 'INSERT' ? 'création' : r.action === 'UPDATE' ? 'modification' : 'suppression'}`,
    }))
  },

  async listServices(includeHidden) {
    let q = db().from('services').select('*').order('ordre')
    if (!includeHidden) q = q.eq('visible', true)
    const { data, error } = await q
    fail(error)
    return (data ?? []).map(toService)
  },
  async saveService(s) {
    const row = {
      ...(s.id ? { id: s.id } : {}), slug: s.slug ?? slugify(s.titre), titre: s.titre, resume: s.resume ?? '', description: s.description ?? '',
      tarif: s.tarif ?? 'Sur devis', ordre: s.ordre ?? 0, mis_en_avant: s.misEnAvant ?? false, visible: s.visible ?? true,
    }
    fail((await db().from('services').upsert(row)).error)
  },
  async listArticles(includeDrafts) {
    let q = db().from('articles').select('*').order('publie_le', { ascending: false, nullsFirst: true })
    if (!includeDrafts) q = q.eq('statut', 'publie')
    const { data, error } = await q
    fail(error)
    return (data ?? []).map(toArticle)
  },
  async saveArticle(a) {
    const statut = a.statut ?? 'brouillon'
    const row = {
      ...(a.id ? { id: a.id } : {}), slug: a.slug ?? slugify(a.titre), titre: a.titre, extrait: a.extrait ?? '', contenu: a.contenu ?? '',
      categorie: a.categorie ?? 'Actualités', statut, publie_le: statut === 'publie' ? a.publieLe ?? new Date().toISOString() : a.publieLe ?? null,
    }
    fail((await db().from('articles').upsert(row)).error)
  },
  async getPage(slug) {
    const { data } = await db().from('site_pages').select('titre, contenu').eq('slug', slug).maybeSingle()
    return data ?? null
  },

  async listSoirees(clientId) {
    let q = db().from('soiree_requests').select('*, clients(prenom, nom)').order('created_at', { ascending: false })
    if (clientId) q = q.eq('client_id', clientId)
    const { data, error } = await q
    fail(error)
    return (data ?? []).map(toSoiree)
  },
  async createSoiree(s) {
    fail((await db().from('soiree_requests').insert({
      client_id: s.clientId, date_souhaitee: s.dateSouhaitee || null, invites: s.invites ?? null, type_soiree: s.typeSoiree ?? null,
      menu: s.menu ?? null, budget_vins: s.budgetVins ?? null, utiliser_cave: s.utiliserCave, remarques: s.remarques ?? null,
    })).error)
  },
  async updateSoiree(id, p) {
    const patch: Record<string, unknown> = {}
    if (p.statut) patch.statut = p.statut
    if (p.referenceDevis !== undefined) patch.reference_devis = p.referenceDevis
    fail((await db().from('soiree_requests').update(patch).eq('id', id)).error)
  },

  async listWineRequests(clientId) {
    let q = db().from('wine_requests').select('*, clients(prenom, nom)').order('created_at', { ascending: false })
    if (clientId) q = q.eq('client_id', clientId)
    const { data, error } = await q
    fail(error)
    return (data ?? []).map(toWineRequest)
  },
  async createWineRequest(r) {
    const { data, error } = await db().from('wine_requests').insert({
      client_id: r.clientId, budget: r.budget, recherche: r.recherche, commune: r.commune, delai: r.delai || null,
    }).select('id').single()
    fail(error)
    // Emplacement de la notification e-mail au conseiller : la fonction notify-wine-request est prête mais n'envoie rien.
    // À brancher plus tard : déployer la fonction avec un service d'envoi, puis définir VITE_NOTIFY_WINE_REQUESTS=true.
    if (import.meta.env.VITE_NOTIFY_WINE_REQUESTS === 'true' && data) {
      await db().functions.invoke('notify-wine-request', { body: { id: data.id } }).catch(() => undefined)
    }
  },
  async updateWineRequest(id, statut) { fail((await db().from('wine_requests').update({ statut }).eq('id', id)).error) },
  async getSettings() {
    const { data, error } = await db().from('site_settings').select('cle, valeur')
    fail(error)
    const v = (k: keyof SiteSettings) => (data ?? []).find((r) => r.cle === SETTING_KEYS[k])?.valeur ?? null
    return { minimumCommande: v('minimumCommande') }
  },
  async saveSettings(patch) {
    for (const [k, v] of Object.entries(patch) as [keyof SiteSettings, string | null][]) {
      fail((await db().from('site_settings').upsert({ cle: SETTING_KEYS[k], valeur: v?.trim() || null })).error)
    }
  },

  async sendContact(c) {
    // Passe par la fonction send-contact : contrôles et limitation de débit côté serveur (migration 0002).
    const { error } = await db().functions.invoke('send-contact', {
      body: { nom: c.nom, email: c.email, telephone: c.telephone ?? '', objet: c.objet, message: c.message, consentement: true, site: c.piege ?? '' },
    })
    if (error) {
      const ctx = (error as { context?: Response }).context
      const detail = ctx && typeof ctx.json === 'function' ? await ctx.json().catch(() => null) : null
      throw new Error(detail?.error ?? 'Envoi impossible pour le moment. Réessayez plus tard.')
    }
  },
  async listContacts() {
    const { data, error } = await db().from('contact_requests').select('*').order('created_at', { ascending: false })
    fail(error)
    return (data ?? []).map((r): ContactRequest => ({ id: r.id, nom: r.nom, email: r.email, telephone: r.telephone ?? undefined, objet: r.objet, message: r.message, statut: r.statut, creeLe: r.created_at }))
  },
  async updateContact(id, statut) { fail((await db().from('contact_requests').update({ statut }).eq('id', id)).error) },
}
