import type { CSSProperties } from 'react'
import type { CruKey, RegionKey } from './regions'

/**
 * Photos du site : Unsplash (licence Unsplash, usage commercial gratuit) ; photos de région : Wikimedia Commons,
 * licence vérifiée fichier par fichier. Registre complet (lieu, auteur, licence) : src/content/photos.ts.
 */
export type PhotoKey =
  | 'hero' | 'cave-bouteilles' | 'cave-futs' | 'cave-couloir' | 'sommelier' | 'vignes' | 'raisins'
  | 'verre-bokeh' | 'vin-rouge' | 'vin-blanc' | 'vin-rose' | 'vin-orange'
  | `carte-${string}` // bouteilles et verres des cartes de vin, voir photosCartes.ts
  | `region-${RegionKey}` | `cru-${CruKey}`

const WIDTHS: Partial<Record<PhotoKey, [number, number]>> = {
  hero: [1000, 2000], 'vin-rouge': [320, 640], 'vin-blanc': [320, 640], 'vin-rose': [320, 640], 'vin-orange': [320, 640],
}
/** Photos de région et de cru : 800 et 1600 px ; photos des cartes de vin : 400 et 800 px. */
const widths = (k: PhotoKey): [number, number] => WIDTHS[k] ?? (/^(region|cru)-/.test(k) ? [800, 1600] : k.startsWith('carte-') ? [400, 800] : [700, 1400])
const BASE = import.meta.env.BASE_URL
export const photoUrl = (k: PhotoKey, large = true) => `${BASE}photos/${k}-${widths(k)[large ? 1 : 0]}.webp`
export const photoSrcSet = (k: PhotoKey) => widths(k).map((w) => `${BASE}photos/${k}-${w}.webp ${w}w`).join(', ')

export const CATEGORY_PHOTO: Record<string, PhotoKey> = {
  'Conseils de garde': 'cave-futs', 'Régions et appellations': 'vignes', 'Accords mets et vins': 'sommelier',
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
