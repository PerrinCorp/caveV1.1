/** Catégories d'articles, communes au site public et à la saisie. */
export const CATEGORIES = ['Conseils de garde', 'Régions et appellations', 'Accords mets et vins', 'Coups de cœur', 'Actualités']

/** Les articles déjà enregistrés en base gardent l'ancien libellé : il est corrigé à la lecture, sans migration. */
export const categorieCorrigee = (c: string) => (/^accords?\s+mets[\s-]+(et\s+)?vins?$/i.test(c.trim()) ? 'Accords mets et vins' : c)
