import { useId } from 'react'

/**
 * Renders a tie illustration from palette + pattern.
 * Used as a placeholder until a photo is added to `images` in the tie's file.
 */
export default function TieArt({ base = '#6b1424', accent = '#8a2233', pattern = 'solid', className = '', style }) {
  const raw = useId()
  const id = 't' + raw.replace(/[^a-zA-Z0-9]/g, '')
  const p = `${id}-pat`
  const shade = `${id}-shade`
  const clip = `${id}-clip`
  const gloss = `${id}-gloss`

  const blade = 'M86 92 L114 92 L146 440 L100 500 L54 440 Z'
  const knot = 'M78 30 Q100 22 122 30 L114 92 Q100 98 86 92 Z'

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 520" className={className} style={style} aria-hidden="true">
      <defs>
        {patternDef(pattern, p, base, accent)}
        <linearGradient id={shade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="0.3" stopColor="#000" stopOpacity="0.05" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={gloss} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
        <clipPath id={clip}>
          <path d={blade} />
          <path d={knot} />
        </clipPath>
      </defs>

      <g filter="drop-shadow(0 18px 22px rgba(0,0,0,.35))">
        <g clipPath={`url(#${clip})`}>
          <rect width="200" height="520" fill={base} />
          <rect width="200" height="520" fill={`url(#${p})`} />
          <rect width="200" height="520" fill={`url(#${shade})`} />
          <rect width="200" height="520" fill={`url(#${gloss})`} />
          {/* knot fold shadows */}
          <path d="M86 92 Q100 104 114 92 L113 104 Q100 112 87 104 Z" fill="#000" opacity="0.35" />
          <path d="M80 34 Q100 52 120 34" stroke="#000" strokeOpacity="0.25" strokeWidth="3" fill="none" />
          <path d="M100 98 L100 500" stroke="#000" strokeOpacity="0.08" strokeWidth="1.5" />
        </g>
        {/* blade edge seam */}
        <path d="M58 432 L100 490 L142 432" stroke="#fff" strokeOpacity="0.12" strokeWidth="1" fill="none" />
      </g>
    </svg>
  )
}

function patternDef(pattern, id, base, accent) {
  switch (pattern) {
    case 'stripe':
      return (
        <pattern id={id} width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <rect width="30" height="30" fill={base} />
          <rect x="0" width="7" height="30" fill={accent} />
          <rect x="10" width="2" height="30" fill={accent} opacity="0.7" />
        </pattern>
      )
    case 'dots':
      return (
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill={base} />
          <circle cx="4" cy="4" r="1.8" fill={accent} />
          <circle cx="12" cy="12" r="1.8" fill={accent} />
        </pattern>
      )
    case 'check':
      return (
        <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill={base} />
          <rect width="5" height="5" fill={accent} opacity="0.55" />
          <rect x="5" y="5" width="5" height="5" fill={accent} opacity="0.55" />
        </pattern>
      )
    case 'herringbone':
      return (
        <pattern id={id} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={base} />
          <path d="M0 6 L6 0 M6 12 L12 6 M6 0 L12 6 M0 6 L6 12" stroke={accent} strokeWidth="1.6" />
        </pattern>
      )
    case 'twill':
      return (
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <rect width="6" height="6" fill={base} />
          <rect width="2" height="6" fill={accent} opacity="0.6" />
        </pattern>
      )
    case 'weave':
      return (
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill={base} />
          <rect width="3" height="3" fill={accent} opacity="0.65" />
          <rect x="3" y="3" width="3" height="3" fill={accent} opacity="0.65" />
          <circle cx="1.5" cy="1.5" r="0.6" fill="#000" opacity="0.25" />
          <circle cx="4.5" cy="4.5" r="0.6" fill="#000" opacity="0.25" />
        </pattern>
      )
    case 'geometric':
    case 'medallion':
    case 'floral':
    case 'paisley':
      return (
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill={base} />
          <g fill="none" stroke={accent} strokeWidth="1.2">
            <circle cx="7" cy="7" r="3.5" />
            <path d="M7 2 L7 12 M2 7 L12 7" strokeWidth="0.8" />
            <circle cx="21" cy="21" r="3.5" />
            <path d="M21 16 L21 26 M16 21 L26 21" strokeWidth="0.8" />
          </g>
          <circle cx="21" cy="7" r="1" fill={accent} />
          <circle cx="7" cy="21" r="1" fill={accent} />
        </pattern>
      )
    default:
      return (
        <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill={base} />
          <rect width="4" height="1" fill={accent} opacity="0.25" />
        </pattern>
      )
  }
}
