import TieArt from './TieArt'
import { cx } from '../ui'

/**
 * Shows the tie's real photo if its file lists one, otherwise the illustrated placeholder.
 * `artClass` sizes the illustration, `photoClass` sizes the photo.
 * `sizes` tells the browser how wide the photo is shown, so phones download the small version.
 */
export default function TieVisual({ tie, index = 0, alt, artClass = 'h-[86%] w-auto', photoClass = 'h-full w-full object-cover', sizes = '(min-width: 1280px) 290px, (min-width: 768px) 32vw, 48vw' }) {
  const src = tie.images?.[index] ?? tie.images?.[0]
  if (src) {
    const srcSet = tie.thumb && src === tie.images[0] ? `${tie.thumb} 560w, ${src} 1122w` : undefined
    return <img src={src} srcSet={srcSet} sizes={srcSet && sizes} alt={alt ?? tie.name} className={cx(photoClass)} loading="lazy" decoding="async" />
  }
  return <TieArt base={tie.palette.base} accent={tie.palette.accent} pattern={tie.pattern} className={cx(artClass)} />
}
