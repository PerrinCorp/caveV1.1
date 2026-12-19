import type { CSSProperties } from 'react'
import type { Couleur } from './types'
import type { RegionKey } from './regions'

/**
 * Photos du site : Unsplash (licence Unsplash, usage commercial gratuit) ; photos de région : Wikimedia Commons,
 * CC0 ou domaine public uniquement. Crédits dans CREDITS et sur /legal/credits-photos.
 */
export type PhotoKey =
  | 'hero' | 'cave-bouteilles' | 'cave-futs' | 'cave-couloir' | 'sommelier' | 'vignes' | 'raisins'
  | 'soiree' | 'accords' | 'verre-bokeh' | 'vin-rouge' | 'vin-blanc' | 'vin-rose' | 'vin-orange'
  | `region-${RegionKey}`

const WIDTHS: Partial<Record<PhotoKey, [number, number]>> = {
  hero: [1000, 2000], 'vin-rouge': [320, 640], 'vin-blanc': [320, 640], 'vin-rose': [320, 640], 'vin-orange': [320, 640],
}
/** Photos de région (fiche vin) : 800 et 1600 px. */
const widths = (k: PhotoKey): [number, number] => WIDTHS[k] ?? (k.startsWith('region-') ? [800, 1600] : [700, 1400])
const BASE = import.meta.env.BASE_URL
export const photoUrl = (k: PhotoKey, large = true) => `${BASE}photos/${k}-${widths(k)[large ? 1 : 0]}.webp`
export const photoSrcSet = (k: PhotoKey) => widths(k).map((w) => `${BASE}photos/${k}-${w}.webp ${w}w`).join(', ')

export const COLOR_PHOTO: Record<Couleur, PhotoKey> = { rouge: 'vin-rouge', blanc: 'vin-blanc', rose: 'vin-rose', orange: 'vin-orange' }
/** Plusieurs photos par couleur, pour que les cartes sans étiquette ne se ressemblent pas toutes. */
const COLOR_PHOTOS: Record<Couleur, PhotoKey[]> = {
  rouge: ['vin-rouge', 'verre-bokeh', 'accords'], blanc: ['vin-blanc', 'sommelier'], rose: ['vin-rose'], orange: ['vin-orange'],
}
/** Photo stable pour un vin : toujours la même pour un même identifiant. */
export function winePhoto(couleur: Couleur, id: string): PhotoKey {
  const list = COLOR_PHOTOS[couleur]
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return list[h % list.length]
}
export const CATEGORY_PHOTO: Record<string, PhotoKey> = {
  'Conseils de garde': 'cave-futs', 'Régions et appellations': 'vignes', 'Accords mets-vins': 'accords',
  'Coups de cœur': 'verre-bokeh', 'Actualités': 'cave-bouteilles',
}

interface Props {
  k: PhotoKey
  alt?: string // vide = décorative
  sizes?: string
  priority?: boolean
  className?: string
  style?: CSSProperties
}
export function Photo({ k, alt = '', sizes = '100vw', priority = false, className, style }: Props) {
  return (
    <img
      className={className} style={style} src={photoUrl(k, false)} srcSet={photoSrcSet(k)} sizes={sizes} alt={alt}
      aria-hidden={alt ? undefined : true} loading={priority ? 'eager' : 'lazy'} decoding={priority ? 'sync' : 'async'}
      {...(priority ? { fetchPriority: 'high' as const } : {})}
    />
  )
}

export const CREDITS: { k: PhotoKey; sujet: string; auteur: string; url: string; licence?: 'CC0' | 'Domaine public' }[] = [
  { k: 'hero', sujet: 'Bouteilles couchées en cave', auteur: 'Hermes Rivera', url: 'https://unsplash.com/photos/aK6WGqxyHFw' },
  { k: 'cave-bouteilles', sujet: 'Rangées de bouteilles', auteur: 'Joao Vitor Marcilio', url: 'https://unsplash.com/photos/Sx15E8AtZh0' },
  { k: 'cave-futs', sujet: 'Fûts dans une cave voûtée', auteur: 'Tamara Malaniy', url: 'https://unsplash.com/photos/jyii09cghJE' },
  { k: 'cave-couloir', sujet: 'Couloir de cave', auteur: 'Amin Zabardast', url: 'https://unsplash.com/photos/mpfXEaWfdoQ' },
  { k: 'sommelier', sujet: 'Service du vin', auteur: 'Douglas Lopez', url: 'https://unsplash.com/photos/Lf5Xzq6NvWw' },
  { k: 'vignes', sujet: 'Rangs de vigne en lumière dorée', auteur: 'Sven Wilhelm', url: 'https://unsplash.com/photos/2cRXSWyMHA8' },
  { k: 'raisins', sujet: 'Grappes sur la vigne', auteur: 'David Köhler', url: 'https://unsplash.com/photos/gBdG886bLDY' },
  { k: 'soiree', sujet: 'Table de fête', auteur: 'Noah Samuel Franz', url: 'https://unsplash.com/photos/H_Uu6LC83SU' },
  { k: 'accords', sujet: 'Fromages et vin rouge', auteur: 'Alessio Roversi', url: 'https://unsplash.com/photos/W3qIf--zZzs' },
  { k: 'verre-bokeh', sujet: 'Verre de rouge, lumières', auteur: 'Phakphoom Srinorajan', url: 'https://unsplash.com/photos/hPkUQ30hvRA' },
  { k: 'vin-rouge', sujet: 'Verre de vin rouge', auteur: 'Denis Sousa', url: 'https://unsplash.com/photos/PzZnixZv12U' },
  { k: 'vin-blanc', sujet: 'Verre de vin blanc', auteur: 'Thomas Martinsen', url: 'https://unsplash.com/photos/Eo9ZNtEUH_Y' },
  { k: 'vin-rose', sujet: 'Verre de rosé vu du dessus', auteur: 'Taria Camerino', url: 'https://unsplash.com/photos/72ZLcZP3osI' },
  { k: 'vin-orange', sujet: 'Verre ambré, guirlande', auteur: 'Oleg Moroz', url: 'https://unsplash.com/photos/ujGvFZf3HWY' },
  // Photos de régions : Wikimedia Commons, CC0 ou domaine public
  { k: 'region-alsace', sujet: 'Vignoble de Rosenwiller (Bas-Rhin)', auteur: "Valentin F.R.", url: "https://commons.wikimedia.org/wiki/File:Soleil_%C3%A9crasant_sur_Rosenwiller_et_sa_grande_colline_(50020702136).jpg", licence: 'CC0' },
  { k: 'region-beaujolais', sujet: 'Chânes, vu depuis Saint-Amour-Bellevue', auteur: "Nalex25", url: "https://commons.wikimedia.org/wiki/File:Chanes-Panorama.jpg", licence: 'Domaine public' },
  { k: 'region-bordeaux', sujet: 'Vignoble de Blaye (Gironde)', auteur: "Tangopaso", url: "https://commons.wikimedia.org/wiki/File:La_ville_et_le_vignoble_de_Blaye_depuis_la_citadelle.jpg", licence: 'Domaine public' },
  { k: 'region-bourgogne', sujet: 'Vignes de la Côte de Nuits', auteur: "Ile-de-re at German Wikipedia", url: "https://commons.wikimedia.org/wiki/File:Cote-de-Nuits_01.JPG", licence: 'Domaine public' },
  { k: 'region-champagne', sujet: 'Trépail, Montagne de Reims', auteur: "Havang(nl)", url: "https://commons.wikimedia.org/wiki/File:Tr%C3%A9pail,_vignes_au_pied_de_la_Montagne_de_Reims.JPG", licence: 'CC0' },
  { k: 'region-jura', sujet: 'Vignes à Arbois', auteur: "Benoît Prieur", url: "https://commons.wikimedia.org/wiki/File:Wikirencontre_%C3%A0_Arbois_-_juin_2013_-_007.JPG", licence: 'CC0' },
  { k: 'region-languedoc', sujet: 'Pouzols-Minervois', auteur: "Chnarlok", url: "https://commons.wikimedia.org/wiki/File:Panorama_pouzols_minervois.jpg", licence: 'CC0' },
  { k: 'region-loire', sujet: 'Cirque de Bué, près de Sancerre', auteur: "Cjp24", url: "https://commons.wikimedia.org/wiki/File:Cirque_de_Bu%C3%A9.jpg", licence: 'Domaine public' },
  { k: 'region-provence', sujet: 'Cabanon dans les vignes, Var', auteur: "Véronique PAGNIER", url: "https://commons.wikimedia.org/wiki/File:Provence_Vieux_cabanon_au_milieu_des_vignes.jpg", licence: 'Domaine public' },
  { k: 'region-rhone', sujet: "Le Rhône et les vignes de Tain-l'Hermitage", auteur: "Véronique PAGNIER", url: "https://commons.wikimedia.org/wiki/File:Tain_-_Rh%C3%B4ne_et_Vignobles.jpg", licence: 'Domaine public' },
  { k: 'region-savoie', sujet: 'Billième, coteaux de la Charvaz', auteur: "Jdjogo", url: "https://commons.wikimedia.org/wiki/File:Le_village_de_billieme.JPG", licence: 'Domaine public' },
  { k: 'region-sudouest', sujet: 'Vallée du Lot à Douelle (Cahors)', auteur: "Torsade de Pointes", url: "https://commons.wikimedia.org/wiki/File:Douelle_Vue_g%C3%A9n%C3%A9rale11.JPG", licence: 'Domaine public' },
  { k: 'region-toscane', sujet: 'Castello la Leccia, Toscane', auteur: "Der Robert", url: "https://commons.wikimedia.org/wiki/File:Castello_la_Leccia,_Tuscany.jpg", licence: 'CC0' },
  { k: 'region-piemont', sujet: 'Barolo', auteur: "Bruno Sulis", url: "https://commons.wikimedia.org/wiki/File:Barolo_Village_(163795471).jpeg", licence: 'CC0' },
  { k: 'region-venetie', sujet: 'Valdobbiadene', auteur: "Oursana", url: "https://commons.wikimedia.org/wiki/File:Valdobbiadene_-_San_Giovanni4.jpg", licence: 'Domaine public' },
  { k: 'region-rioja', sujet: "Vignes au bord de l'Èbre, El Cortijo", auteur: "Bea.miau", url: "https://commons.wikimedia.org/wiki/File:Vi%C3%B1as_junto_al_Ebro_en_El_Cortijo,_La_Rioja.jpg", licence: 'CC0' },
  { k: 'region-douro', sujet: 'Torre de Moncorvo, Douro supérieur', auteur: "Magalhães at Dutch Wikipedia", url: "https://commons.wikimedia.org/wiki/File:Torre_de_Moncorvo.jpg", licence: 'Domaine public' },
  { k: 'region-moselle', sujet: 'Vignes de Pölich, Moselle', auteur: "Touriste", url: "https://commons.wikimedia.org/wiki/File:Weinberge_in_P%C3%B6lich.jpg", licence: 'Domaine public' },
  { k: 'region-wachau', sujet: 'Dürnstein, Wachau', auteur: "Chris De Wit skyxperience", url: "https://commons.wikimedia.org/wiki/File:D%C3%BCrnstein,_Austria_(Unsplash).jpg", licence: 'CC0' },
]
