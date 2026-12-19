import type { CSSProperties } from 'react'
import type { Couleur } from './types'
import type { RegionKey } from './regions'

/** Photos du site : Unsplash (licence Unsplash, usage commercial gratuit). Crédits dans CREDITS et sur /legal/credits-photos. */
export type PhotoKey =
  | 'hero' | 'cave-bouteilles' | 'cave-futs' | 'cave-couloir' | 'sommelier' | 'vignes' | 'raisins'
  | 'soiree' | 'accords' | 'verre-bokeh' | 'vin-rouge' | 'vin-blanc' | 'vin-rose' | 'vin-orange'
  | `region-${RegionKey}`

const WIDTHS: Partial<Record<PhotoKey, [number, number]>> = {
  hero: [1000, 2000], 'vin-rouge': [320, 640], 'vin-blanc': [320, 640], 'vin-rose': [320, 640], 'vin-orange': [320, 640],
}
/** Photos de région (fiche vin) : 800 et 1600 px. */
const widths = (k: PhotoKey): [number, number] => WIDTHS[k] ?? (k.startsWith('region-') ? [800, 1600] : [700, 1400])
export const photoUrl = (k: PhotoKey, large = true) => `/photos/${k}-${widths(k)[large ? 1 : 0]}.webp`
export const photoSrcSet = (k: PhotoKey) => widths(k).map((w) => `/photos/${k}-${w}.webp ${w}w`).join(', ')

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

export const CREDITS: { k: PhotoKey; sujet: string; auteur: string; url: string }[] = [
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
]
