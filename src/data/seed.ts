import type { Article, Client, ContactRequest, InternalNote, Service, SoireeRequest, CaveData, CaveLine, Movement, Tasting, Comment, WineRequest, SiteSettings } from '../lib/types'

export const ADMIN_ID = 'u-admin'
export const CLAIRE = 'c-claire'
const Y = new Date().getFullYear()
const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString()
const day = (daysAgo: number) => iso(daysAgo).slice(0, 10)

interface W {
  d: string; c: string; m: number | null; col: CaveLine['couleur']; app?: string; reg?: string; pays?: string
  cep?: string[]; deb?: number; ap?: [number, number]; fin?: number; acc?: string[]; q: number; prix?: number
  emp?: string; fav?: boolean; origin?: 'client' | 'conseiller'; type?: CaveLine['type']; fmt?: number
  /** Vin à boire jeune : « à boire dans les N ans » à partir du millésime (deb = m, fin = m + N). */
  jeune?: number
  carafe?: boolean
}

const wines: W[] = [
  { d: 'Domaine Bachelet-Monnot', c: 'Bourgogne Hautes-Côtes de Nuits', m: Y - 4, col: 'rouge', app: 'Bourgogne', reg: 'Bourgogne', pays: 'France', cep: ['Pinot noir'], deb: Y - 1, ap: [Y + 1, Y + 4], fin: Y + 7, acc: ['Volaille', 'Fromages à pâte molle'], q: 6, prix: 24, emp: 'Cave, casier A2', origin: 'conseiller' },
  { d: 'Domaine Huet', c: 'Le Haut-Lieu Sec', m: Y - 9, col: 'blanc', app: 'Vouvray', reg: 'Loire', pays: 'France', cep: ['Chenin'], deb: Y - 5, ap: [Y - 2, Y + 2], fin: Y + 8, acc: ['Poissons', 'Fromages à pâte dure'], q: 3, prix: 31, emp: 'Cave, casier A4', origin: 'conseiller', fav: true },
  { d: 'Château Pontet-Canet', c: 'Pauillac', m: Y - 12, col: 'rouge', app: 'Pauillac', reg: 'Bordeaux', pays: 'France', cep: ['Cabernet sauvignon', 'Merlot'], deb: Y - 3, ap: [Y - 1, Y + 6], fin: Y + 15, acc: ['Viandes rouges', 'Gibier'], q: 2, prix: 78, emp: 'Cave, casier B1', fav: true, carafe: true },
  { d: 'Domaine Jamet', c: 'Côte-Rôtie', m: Y - 14, col: 'rouge', app: 'Côte-Rôtie', reg: 'Rhône', pays: 'France', cep: ['Syrah'], deb: Y - 6, ap: [Y - 4, Y - 1], fin: Y, acc: ['Viandes rouges', 'Gibier'], q: 2, prix: 62, emp: 'Cave, casier B3', carafe: true },
  { d: 'Domaine de la Romanée-Conti', c: 'Échézeaux', m: Y - 18, col: 'rouge', app: 'Échézeaux', reg: 'Bourgogne', pays: 'France', cep: ['Pinot noir'], deb: Y - 8, fin: Y - 1, acc: ['Gibier'], q: 1, prix: 410, emp: 'Cave, casier B5', origin: 'conseiller' },
  { d: 'Domaine Ostertag', c: 'Muenchberg Riesling', m: Y - 6, col: 'blanc', app: 'Alsace Grand Cru', reg: 'Alsace', pays: 'France', cep: ['Riesling'], deb: Y + 2, ap: [Y + 5, Y + 10], fin: Y + 18, acc: ['Poissons', 'Fruits de mer et crustacés'], q: 6, prix: 38, emp: 'Cave, casier C1' },
  { d: 'Champagne Egly-Ouriet', c: 'Brut Tradition Grand Cru', m: null, col: 'blanc', app: 'Champagne', reg: 'Champagne', pays: 'France', cep: ['Pinot noir', 'Chardonnay'], type: 'effervescent', deb: Y - 2, fin: Y + 3, acc: ['Apéritif', 'Fruits de mer et crustacés'], q: 4, prix: 58, emp: 'Frigo' },
  { d: 'Tenuta San Guido', c: 'Sassicaia', m: Y - 8, col: 'rouge', app: 'Bolgheri Sassicaia', reg: 'Toscane', pays: 'Italie', cep: ['Cabernet sauvignon', 'Cabernet franc'], deb: Y - 1, ap: [Y + 2, Y + 10], fin: Y + 18, acc: ['Viandes rouges'], q: 3, prix: 190, emp: 'Cave, casier B2', fmt: 75 },
  { d: 'Clos Rougeard', c: 'Les Poyeux', m: Y - 10, col: 'rouge', app: 'Saumur-Champigny', reg: 'Loire', pays: 'France', cep: ['Cabernet franc'], deb: Y - 4, ap: [Y - 2, Y + 3], fin: Y + 9, acc: ['Viandes blanches', 'Fromages à pâte dure'], q: 5, prix: 55, emp: 'Cave, casier A5', origin: 'conseiller' },
  { d: 'Domaine Tempier', c: 'Bandol rosé', m: Y - 1, col: 'rose', app: 'Bandol', reg: 'Provence', pays: 'France', cep: ['Mourvèdre', 'Grenache'], jeune: 2, acc: ['Apéritif', 'Cuisine épicée ou exotique'], q: 4, prix: 27, emp: 'Cave, casier C3' },
  { d: 'Domaine Gramenon', c: 'La Mémé', m: Y - 5, col: 'rouge', app: 'Côtes-du-Rhône', reg: 'Rhône', pays: 'France', cep: ['Grenache'], deb: Y - 2, ap: [Y, Y + 3], fin: Y + 6, acc: ['Plats végétariens', 'Viandes rouges'], q: 8, prix: 22, emp: 'Cave, casier A1' },
  { d: 'Château Climens', c: 'Barsac', m: Y - 11, col: 'blanc', app: 'Barsac', reg: 'Bordeaux', pays: 'France', cep: ['Sémillon'], type: 'moelleux', deb: Y - 3, ap: [Y, Y + 12], fin: Y + 25, acc: ['Fromages bleus', 'Desserts aux fruits'], q: 2, prix: 70, emp: 'Cave, casier C5', fmt: 50 },
  { d: 'Bodega Chacra', c: 'Barda', m: Y - 3, col: 'rouge', app: 'Patagonie', reg: 'Río Negro', pays: 'Argentine', cep: ['Pinot noir'], deb: Y, fin: Y + 6, acc: ['Volaille', 'Plats végétariens'], q: 3, prix: 41, emp: 'Cave, casier A3' },
  { d: 'Domaine Lapierre', c: 'Raisins Gaulois', m: Y - 2, col: 'rouge', app: 'Vin de France', reg: 'Beaujolais', pays: 'France', cep: ['Gamay'], jeune: 2, acc: ['Entrées et charcuterie', 'Apéritif'], q: 3, prix: 14, emp: 'Cave, casier A6' },
  { d: 'Domaine Overnoy-Houillon', c: 'Savagnin', m: Y - 7, col: 'orange', app: 'Arbois', reg: 'Jura', pays: 'France', cep: ['Savagnin'], deb: Y - 2, fin: Y + 4, acc: ['Fromages à pâte dure', 'Volaille'], q: 0, prix: 52, emp: 'Cave, casier C2' },
]

export function seedCave(): CaveData {
  const lines: CaveLine[] = [], movements: Movement[] = [], tastings: Tasting[] = [], comments: Comment[] = []
  wines.forEach((w, i) => {
    const id = `l-${i + 1}`
    const origine = w.origin ?? 'client'
    const by = origine === 'conseiller' ? ADMIN_ID : 'u-claire'
    lines.push({
      id, clientId: CLAIRE, domaine: w.d, cuvee: w.c, millesime: w.m, couleur: w.col, type: w.type ?? 'tranquille',
      appellation: w.app, pays: w.pays, region: w.reg, cepages: w.cep ?? [], formatCl: w.fmt ?? 75,
      debut: w.jeune && w.m != null ? w.m : w.deb, apogeeDebut: w.ap?.[0], apogeeFin: w.ap?.[1],
      fin: w.jeune && w.m != null ? w.m + w.jeune : w.fin, garde: w.jeune ? 'jeune' : 'garde', carafer: !!w.carafe, accords: w.acc ?? [],
      prix: w.prix, emplacement: w.emp, favori: !!w.fav, origine, creePar: by,
      creeLe: iso(220 - i * 9), modifieLe: iso(30 + i),
    })
    const bought = w.q + (i % 3 === 0 ? 2 : i % 4 === 0 ? 1 : 0)
    movements.push({
      id: `m-${i + 1}-a`, lineId: id, clientId: CLAIRE, sens: 'entree', type: 'Achat', qty: bought,
      date: day(220 - i * 9), auteur: by, auteurRole: origine === 'conseiller' ? 'admin' : 'client', creeLe: iso(220 - i * 9),
    })
    const drunk = bought - w.q
    for (let k = 0; k < drunk; k++) {
      const mid = `m-${i + 1}-c${k}`
      const ago = 10 + i * 6 + k * 23
      movements.push({
        id: mid, lineId: id, clientId: CLAIRE, sens: 'sortie', type: 'Consommation', qty: -1, date: day(ago),
        auteur: 'u-claire', auteurRole: 'client', creeLe: iso(ago),
      })
      tastings.push({
        id: `t-${i + 1}-${k}`, movementId: mid, lineId: id, clientId: CLAIRE,
        note: [4.2, 3.8, 4.5, 4.0, 3.5, 4.7][(i + k) % 6],
        commentaire: ['Nez de cerise noire, bouche soyeuse.', 'Belle fraîcheur, finale saline.', 'Encore un peu serré, à attendre.', 'Superbe sur un poulet rôti.', 'Très bon, tanins fondus.'][(i + k) % 5],
        occasion: (['amis', 'quotidien', 'fete', 'amis'] as const)[(i + k) % 4],
        ressenti: i % 5 === 0 ? 'trop_tot' : 'parfait',
        auteur: 'u-claire', notedAt: iso(ago),
      })
    }
  })
  comments.push({ id: 'cm-1', lineId: 'l-3', clientId: CLAIRE, auteur: 'Benjamin', role: 'admin', texte: 'Carafer une heure avant de servir. Magnifique avec un gigot.', date: iso(40) })
  comments.push({ id: 'cm-2', lineId: 'l-3', clientId: CLAIRE, auteur: 'Claire', role: 'client', texte: 'Merci, noté pour dimanche.', date: iso(39) })
  return { lines, movements, tastings, comments }
}

export const seedClients = (): Client[] => [
  { id: CLAIRE, email: 'claire.dubois@exemple.be', prenom: 'Claire', nom: 'Dubois', telephone: '0470 12 34 56', statut: 'actif', etiquettes: ['Rouges de garde', 'Cadeaux'], creeLe: iso(230), derniereActivite: iso(1), finAcces: day(-21) },
  { id: 'c-marc', email: 'marc.lambert@exemple.be', prenom: 'Marc', nom: 'Lambert', telephone: '0475 98 76 54', statut: 'actif', etiquettes: ['Explorateur'], creeLe: iso(120), derniereActivite: iso(9), finAcces: day(-240) },
  { id: 'c-sophie', email: 'sophie.renard@exemple.be', prenom: 'Sophie', nom: 'Renard', statut: 'invite', etiquettes: [], creeLe: iso(3) },
]

/** Deux offres seulement : l'abonnement (principale) et l'inventaire sur place (option sur demande). */
export const seedServices = (): Service[] => [
  { id: 's1', slug: 'acces-ma-cave', titre: 'Accès à Ma cave', resume: 'Votre cave dans votre poche, tenue à jour avec moi, et chaque vin bu au bon moment.', description: 'Par abonnement, vous accédez à l\'espace Ma cave : vos bouteilles, la période idéale de chaque vin, ce qu\'il faut ouvrir ce soir, vos notes de dégustation. Je vois votre cave, je corrige et je complète à distance, et je vous conseille.\n\nVous pouvez aussi me demander de vous trouver des vins depuis votre espace.\n\nLe règlement se fait directement auprès de moi, hors site. Aucun paiement en ligne.', tarif: '', ordre: 1, misEnAvant: true, visible: true },
  { id: 's4', slug: 'inventaire-de-cave', titre: 'Déplacement et inventaire de cave', resume: 'Sur demande, je me déplace et je fais l\'inventaire de votre cave sur place.', description: 'Vous avez déjà des vins et pas le temps de les saisir ? Sur demande particulière, je viens chez vous, je recense vos bouteilles et je les range dans votre espace Ma cave.\n\nCette option complète l\'abonnement. Le règlement se fait hors site, sur devis.', tarif: 'Sur devis', ordre: 2, misEnAvant: false, visible: true },
]

const body = (t: string) => t
export const seedArticles = (): Article[] => [
  { id: 'a1', slug: 'a-quelle-temperature-garder-ses-vins', titre: 'À quelle température garder ses vins', extrait: 'Entre 10 et 14 °C, sans variations brutales. Ce qui compte vraiment pour une cave à la maison.', contenu: body('La régularité compte plus que le chiffre exact. Une cave entre 10 et 14 °C, à l\'abri de la lumière et des vibrations, convient à presque tous les vins.\n\nÉvitez les écarts brusques : un vin qui passe de 8 à 20 °C chaque jour vieillit mal. Si vous n\'avez pas de cave enterrée, une armoire à vin à température unique fait très bien l\'affaire.\n\nPour les blancs et les bulles prévus pour le week-end, 2 heures au frigo suffisent.'), categorie: 'Conseils de garde', statut: 'publie', publieLe: iso(12) },
  { id: 'a2', slug: 'les-hautes-cotes-de-nuits', titre: 'Les Hautes-Côtes de Nuits, la bourgogne qui reste abordable', extrait: 'Des pinots noirs précis, à des prix encore raisonnables. Mes domaines préférés.', contenu: body('Au-dessus de la Côte de Nuits, les Hautes-Côtes donnent des pinots noirs plus frais et plus tendus. Les vignerons y travaillent avec rigueur et les prix restent mesurés.\n\nÀ boire entre quatre et huit ans, ils sont une très bonne porte d\'entrée en Bourgogne.'), categorie: 'Régions et appellations', statut: 'publie', publieLe: iso(26) },
  { id: 'a3', slug: 'quel-vin-avec-un-poulet-roti', titre: 'Quel vin avec un poulet rôti', extrait: 'Un blanc de Loire sec, un pinot noir souple ou un rosé de Provence : trois bons choix.', contenu: body('Le poulet rôti est souple : il accueille beaucoup de vins. Un chenin sec de Vouvray si vous aimez la fraîcheur, un pinot noir de Bourgogne pour le côté tendre, un rosé de Bandol quand la table est ensoleillée.'), categorie: 'Accords mets-vins', statut: 'publie', publieLe: iso(41) },
  { id: 'a4', slug: 'coup-de-coeur-saumur-champigny', titre: 'Coup de coeur : Saumur-Champigny', extrait: 'Le cabernet franc de la Loire, juteux jeune, profond après dix ans.', contenu: body('Le cabernet franc de Saumur-Champigny se boit avec plaisir à trois ans, mais les grandes cuvées gagnent à attendre dix ans. Un vin que l\'on carafe volontiers.'), categorie: 'Coups de cœur', statut: 'publie', publieLe: iso(60) },
]

export const seedSoirees = (): SoireeRequest[] => [
  { id: 'so1', clientId: CLAIRE, clientNom: 'Claire Dubois', dateSouhaitee: day(-24), invites: 8, typeSoiree: 'Dîner privé', menu: 'Gigot d\'agneau, fromages affinés', budgetVins: '300 à 400 euros', utiliserCave: true, remarques: 'Un blanc pour l\'apéritif, deux rouges.', statut: 'devis_envoye', referenceDevis: 'D-2026-014', creeLe: iso(6) },
]

export const seedWineRequests = (): WineRequest[] => [
  { id: 'wr1', clientId: CLAIRE, clientNom: 'Claire Dubois', budget: '200 à 300 euros', recherche: 'Six rouges de Loire ou de Bourgogne pour les fêtes, à boire dans les deux ans.', commune: 'Chaudfontaine', delai: 'Avant le 24 décembre', statut: 'en_cours', creeLe: iso(4) },
]

/** Minimum de commande : à fournir par Benjamin (null = emplacement marqué). */
export const seedSettings = (): SiteSettings => ({ minimumCommande: null })

export const seedContacts = (): ContactRequest[] => [
  { id: 'ct1', nom: 'Julie Maes', email: 'julie.maes@exemple.be', objet: 'Abonnement Ma cave', message: 'Bonjour, j\'ai environ 120 bouteilles et je ne sais plus ce que j\'ai. Pouvez-vous m\'aider ?', statut: 'nouveau', creeLe: iso(1) },
]

export const seedNotes = (): InternalNote[] => [
  { id: 'n1', clientId: CLAIRE, texte: 'Aime les bourgognes tendus. Budget 25 à 40 euros pour l\'ordinaire. Prévoit un grand repas en décembre.', relance: undefined, creeLe: iso(50) },
]

export const legalPages: Record<string, { titre: string; contenu: string }> = {
  'mentions-legales': { titre: 'Mentions légales', contenu: 'Éditeur : Benjamin Peterkenne, sommelier indépendant.\nTexte provisoire, à faire valider juridiquement avant la mise en ligne (numéro d\'entreprise, adresse, hébergeur).' },
  'confidentialite': { titre: 'Politique de confidentialité', contenu: 'Cette politique décrit les données collectées (identité, contenu de votre cave, achats, dégustations), leur finalité (vous accompagner et suivre votre cave) et vos droits (accès, rectification, export, suppression).\nTexte provisoire, à faire valider juridiquement.' },
  'cookies': { titre: 'Politique cookies', contenu: 'Le site n\'utilise que des cookies strictement nécessaires au fonctionnement (session, préférences d\'affichage). Aucun traceur publicitaire.\nTexte provisoire.' },
  'cgu': { titre: 'Conditions d\'utilisation de l\'espace client', contenu: 'L\'accès à l\'espace client est réservé aux personnes invitées par le conseiller, abonnées et ayant atteint l\'âge légal de consommation d\'alcool. L\'accès prend fin à la date de fin d\'abonnement. Le partage de votre cave avec le conseiller est obligatoire.\nTexte provisoire, à faire valider juridiquement.' },
  'qui-suis-je': { titre: 'Qui suis-je', contenu: 'Je m\'appelle Benjamin Peterkenne. Sommelier de formation, j\'accompagne des particuliers dans la gestion et la constitution de leur cave.\n\nMon approche : un vin se boit au bon moment, avec les bonnes personnes. Mon rôle est de vous éviter de regretter une bouteille ouverte trop tôt, ou trop tard.\n\nTexte provisoire à compléter avec votre parcours, vos formations et votre philosophie du vin.' },
}
