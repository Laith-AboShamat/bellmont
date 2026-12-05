import TieArt from './TieArt'

/** Shows the tie's real photo if one is set in catalog.json, otherwise the illustrated placeholder. */
export default function TieVisual({ tie, index = 0, className = '', alt }) {
  const src = tie.images?.[index] ?? tie.images?.[0]
  if (src) {
    return <img src={src} alt={alt ?? tie.name} className={`tie-photo ${className}`} loading="lazy" />
  }
  return <TieArt base={tie.palette.base} accent={tie.palette.accent} pattern={tie.pattern} className={`tie-art ${className}`} />
}
