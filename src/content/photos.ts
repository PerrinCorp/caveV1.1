import type { PhotoKey } from '../lib/photos'

/**
 * Registre des photos du site : sujet, lieu, source, auteur et licence. Source unique des crédits (/legal/credits-photos).
 * `lieu` n'est rempli que s'il est indiqué dans la légende d'origine ; les photos sans lieu sont des visuels neutres.
 * Le choix de la photo d'un vin (cru, puis région, puis visuel neutre) est dans src/lib/regions.ts.
 * Liste à valider avant mise en ligne : docs/A-VALIDER.md.
 */
export interface PhotoInfo {
  k: PhotoKey
  sujet: string
  lieu?: string
  source: 'Unsplash' | 'Wikimedia Commons'
  auteur: string
  url: string
  licence: string
  licenceUrl?: string
}
const UNSPLASH = { source: 'Unsplash', licence: 'Licence Unsplash', licenceUrl: 'https://unsplash.com/license' } as const
const CC0 = { source: 'Wikimedia Commons', licence: 'CC0', licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr' } as const
const DOMAINE_PUBLIC = { source: 'Wikimedia Commons', licence: 'Domaine public' } as const

export const PHOTOS: PhotoInfo[] = [
  { k: 'hero', sujet: 'Bouteilles couchées en cave', auteur: 'Hermes Rivera', url: 'https://unsplash.com/photos/aK6WGqxyHFw', ...UNSPLASH },
  { k: 'cave-bouteilles', sujet: 'Rangées de bouteilles', auteur: 'Joao Vitor Marcilio', url: 'https://unsplash.com/photos/Sx15E8AtZh0', ...UNSPLASH },
  { k: 'cave-futs', sujet: 'Fûts dans une cave voûtée', auteur: 'Tamara Malaniy', url: 'https://unsplash.com/photos/jyii09cghJE', ...UNSPLASH },
  { k: 'cave-couloir', sujet: 'Couloir de cave', auteur: 'Amin Zabardast', url: 'https://unsplash.com/photos/mpfXEaWfdoQ', ...UNSPLASH },
  { k: 'sommelier', sujet: 'Service du vin', auteur: 'Douglas Lopez', url: 'https://unsplash.com/photos/Lf5Xzq6NvWw', ...UNSPLASH },
  { k: 'vignes', sujet: 'Rangs de vigne en lumière dorée', auteur: 'Sven Wilhelm', url: 'https://unsplash.com/photos/2cRXSWyMHA8', ...UNSPLASH },
  { k: 'raisins', sujet: 'Grappes sur la vigne', auteur: 'David Köhler', url: 'https://unsplash.com/photos/gBdG886bLDY', ...UNSPLASH },
  { k: 'verre-bokeh', sujet: 'Verre de rouge, lumières', auteur: 'Phakphoom Srinorajan', url: 'https://unsplash.com/photos/hPkUQ30hvRA', ...UNSPLASH },
  { k: 'vin-rouge', sujet: 'Verre de vin rouge', auteur: 'Denis Sousa', url: 'https://unsplash.com/photos/PzZnixZv12U', ...UNSPLASH },
  { k: 'vin-blanc', sujet: 'Verre de vin blanc', auteur: 'Thomas Martinsen', url: 'https://unsplash.com/photos/Eo9ZNtEUH_Y', ...UNSPLASH },
  { k: 'vin-rose', sujet: 'Verre de rosé vu du dessus', auteur: 'Taria Camerino', url: 'https://unsplash.com/photos/72ZLcZP3osI', ...UNSPLASH },
  { k: 'vin-orange', sujet: 'Verre ambré, guirlande', auteur: 'Oleg Moroz', url: 'https://unsplash.com/photos/ujGvFZf3HWY', ...UNSPLASH },
  { k: 'region-alsace', sujet: 'Vignoble', lieu: 'Vignoble de Rosenwiller (Bas-Rhin)', auteur: 'Valentin F.R.', url: 'https://commons.wikimedia.org/wiki/File:Soleil_%C3%A9crasant_sur_Rosenwiller_et_sa_grande_colline_(50020702136).jpg', ...CC0 },
  { k: 'region-beaujolais', sujet: 'Vignoble', lieu: 'Chânes, vu depuis Saint-Amour-Bellevue', auteur: 'Nalex25', url: 'https://commons.wikimedia.org/wiki/File:Chanes-Panorama.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-bordeaux', sujet: 'Vignoble', lieu: 'Vignoble de Blaye (Gironde)', auteur: 'Tangopaso', url: 'https://commons.wikimedia.org/wiki/File:La_ville_et_le_vignoble_de_Blaye_depuis_la_citadelle.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-bourgogne', sujet: 'Vignoble', lieu: 'Vignes de la Côte de Nuits', auteur: 'Ile-de-re at German Wikipedia', url: 'https://commons.wikimedia.org/wiki/File:Cote-de-Nuits_01.JPG', ...DOMAINE_PUBLIC },
  { k: 'region-champagne', sujet: 'Vignoble', lieu: 'Trépail, Montagne de Reims', auteur: 'Havang(nl)', url: 'https://commons.wikimedia.org/wiki/File:Tr%C3%A9pail,_vignes_au_pied_de_la_Montagne_de_Reims.JPG', ...CC0 },
  { k: 'region-jura', sujet: 'Vignoble', lieu: 'Vignes à Arbois', auteur: 'Benoît Prieur', url: 'https://commons.wikimedia.org/wiki/File:Wikirencontre_%C3%A0_Arbois_-_juin_2013_-_007.JPG', ...CC0 },
  { k: 'region-languedoc', sujet: 'Vignoble', lieu: 'Pouzols-Minervois', auteur: 'Chnarlok', url: 'https://commons.wikimedia.org/wiki/File:Panorama_pouzols_minervois.jpg', ...CC0 },
  { k: 'region-loire', sujet: 'Vignoble', lieu: 'Cirque de Bué, près de Sancerre', auteur: 'Cjp24', url: 'https://commons.wikimedia.org/wiki/File:Cirque_de_Bu%C3%A9.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-provence', sujet: 'Vignoble', lieu: 'Cabanon dans les vignes, Var', auteur: 'Véronique PAGNIER', url: 'https://commons.wikimedia.org/wiki/File:Provence_Vieux_cabanon_au_milieu_des_vignes.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-rhone', sujet: 'Vignoble', lieu: 'Le Rhône et les vignes de Tain-l\'Hermitage', auteur: 'Véronique PAGNIER', url: 'https://commons.wikimedia.org/wiki/File:Tain_-_Rh%C3%B4ne_et_Vignobles.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-savoie', sujet: 'Vignoble', lieu: 'Billième, coteaux de la Charvaz', auteur: 'Jdjogo', url: 'https://commons.wikimedia.org/wiki/File:Le_village_de_billieme.JPG', ...DOMAINE_PUBLIC },
  { k: 'region-sudouest', sujet: 'Vignoble', lieu: 'Vallée du Lot à Douelle (Cahors)', auteur: 'Torsade de Pointes', url: 'https://commons.wikimedia.org/wiki/File:Douelle_Vue_g%C3%A9n%C3%A9rale11.JPG', ...DOMAINE_PUBLIC },
  { k: 'region-toscane', sujet: 'Vignoble', lieu: 'Castello la Leccia, Toscane', auteur: 'Der Robert', url: 'https://commons.wikimedia.org/wiki/File:Castello_la_Leccia,_Tuscany.jpg', ...CC0 },
  { k: 'region-piemont', sujet: 'Vignoble', lieu: 'Barolo', auteur: 'Bruno Sulis', url: 'https://commons.wikimedia.org/wiki/File:Barolo_Village_(163795471).jpeg', ...CC0 },
  { k: 'region-venetie', sujet: 'Vignoble', lieu: 'Valdobbiadene', auteur: 'Oursana', url: 'https://commons.wikimedia.org/wiki/File:Valdobbiadene_-_San_Giovanni4.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-rioja', sujet: 'Vignoble', lieu: 'Vignes au bord de l\'Èbre, El Cortijo', auteur: 'Bea.miau', url: 'https://commons.wikimedia.org/wiki/File:Vi%C3%B1as_junto_al_Ebro_en_El_Cortijo,_La_Rioja.jpg', ...CC0 },
  { k: 'region-douro', sujet: 'Vignoble', lieu: 'Torre de Moncorvo, Douro supérieur', auteur: 'Magalhães at Dutch Wikipedia', url: 'https://commons.wikimedia.org/wiki/File:Torre_de_Moncorvo.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-moselle', sujet: 'Vignoble', lieu: 'Vignes de Pölich, Moselle', auteur: 'Touriste', url: 'https://commons.wikimedia.org/wiki/File:Weinberge_in_P%C3%B6lich.jpg', ...DOMAINE_PUBLIC },
  { k: 'region-wachau', sujet: 'Vignoble', lieu: 'Dürnstein, Wachau', auteur: 'Chris De Wit skyxperience', url: 'https://commons.wikimedia.org/wiki/File:D%C3%BCrnstein,_Austria_(Unsplash).jpg', ...CC0 },
]
