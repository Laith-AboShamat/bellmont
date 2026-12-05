import TieArt from './TieArt'
import { cx } from '../ui'

/**
 * Shows the tie's real photo if one is set in catalog.json, otherwise the illustrated placeholder.
 * `artClass` sizes the illustration, `photoClass` sizes the photo.
 */
export default function TieVisual({ tie, index = 0, alt, artClass = 'h-[86%] w-auto', photoClass = 'h-full w-full object-cover' }) {
  const src = tie.images?.[index] ?? tie.images?.[0]
  if (src) {
    return <img src={src} alt={alt ?? tie.name} className={cx(photoClass)} loading="lazy" />
  }
  return <TieArt base={tie.palette.base} accent={tie.palette.accent} pattern={tie.pattern} className={cx(artClass)} />
}
