import { useId } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Defs, GOLD, Head, SKIN_SHADE, SUIT_LIGHT, Tie } from './BellParts'

/** Bell's bust: the gentleman from the shoulders up, for his button, the chat header and the FAQ page. His tie follows the running season. */
export default function BellFace({ tie = { base: '#6b1424', accent: '#e6cfa6' }, lively = false, className }) {
  const id = 'b' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const still = useReducedMotion() || !lively
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true">
      <Defs id={id} tie={tie} />
      <rect x="53" y="58" width="14" height="16" rx="4" fill={SKIN_SHADE} />
      {/* jacket and lapels */}
      <path d="M12 150 C12 106 20 88 38 81 L52 71 L60 100 L68 71 L82 81 C100 88 108 106 108 150 Z" fill={`url(#${id}suit)`} />
      <path d="M52 70 L60 100 L68 70 Z" fill="#f7f3ee" />
      <Tie id={id} tieEnd={108} />
      <path d="M52 71 L40.5 81 L48.5 91 L44 96 L60 124 L60 101 Z M68 71 L79.5 81 L71.5 91 L76 96 L60 124 L60 101 Z" fill={SUIT_LIGHT} />
      <path d="M78.5 105 L91 105 L88 98 L85 102 L82 97.5 Z" fill={GOLD} />
      <Head id={id} blink={!still} />
    </svg>
  )
}
