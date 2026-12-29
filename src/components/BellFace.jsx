import { useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Bell: a little golden bell with a face. His clapper is a tie, in the colours of the running season. */
export default function BellFace({ tie = { base: '#6b1424', accent: '#e6cfa6' }, lively = false, className }) {
  const id = 'b' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const still = useReducedMotion() || !lively
  const swing = (deg, delay = 0) => (still ? {} : { animate: { rotate: [0, deg, -deg * 0.8, deg * 0.5, -deg * 0.25, 0] }, transition: { duration: 2.6, delay, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' } })
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0.25">
          <stop offset="0" stopColor="#b98c5c" />
          <stop offset="0.32" stopColor="#f6e3bd" />
          <stop offset="0.62" stopColor="#dfbd8b" />
          <stop offset="1" stopColor="#a1743f" />
        </linearGradient>
        <pattern id={`${id}s`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <rect width="9" height="9" fill={tie.base} />
          <rect width="9" height="2.2" fill={tie.accent} />
        </pattern>
      </defs>
      <motion.g style={{ transformBox: 'view-box', transformOrigin: '60px 8px' }} {...swing(7)}>
        {/* the tie hangs from inside the bell and follows a moment later */}
        <motion.g style={{ transformBox: 'view-box', transformOrigin: '60px 84px' }} {...swing(-11, 0.12)}>
          <path d="M55 92 L65 92 L73 134 L60 147 L47 134 Z" fill={`url(#${id}s)`} stroke="rgb(0 0 0 / 0.25)" strokeWidth="0.8" />
        </motion.g>
        <circle cx="60" cy="11" r="6.5" fill="none" stroke="#c9a27a" strokeWidth="4" />
        <path d="M60 16 C83 16 92 34 93 58 C94 74 99 82 107 90 H13 C21 82 26 74 27 58 C28 34 37 16 60 16 Z" fill={`url(#${id}g)`} />
        <path d="M38 32 C33 42 33 56 31 68" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="4" strokeLinecap="round" />
        <rect x="9" y="87" width="102" height="10" rx="5" fill={`url(#${id}g)`} stroke="#8f6636" strokeOpacity="0.5" strokeWidth="0.8" />
        {/* collar and knot */}
        <path d="M60 97 L43 87 L40 99 L51 106 Z M60 97 L77 87 L80 99 L69 106 Z" fill="#fff" stroke="#d9cbb8" strokeWidth="0.8" />
        <path d="M53 93 H67 L64 105 H56 Z" fill={tie.base} stroke="rgb(0 0 0 / 0.3)" strokeWidth="0.8" />
        {/* face */}
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          {...(still ? {} : { animate: { scaleY: [1, 1, 0.1, 1, 1] }, transition: { duration: 4.4, times: [0, 0.46, 0.48, 0.5, 1], repeat: Infinity } })}
        >
          <ellipse cx="47" cy="52" rx="5" ry="6.6" fill="#2a0a10" />
          <ellipse cx="73" cy="52" rx="5" ry="6.6" fill="#2a0a10" />
          <circle cx="48.8" cy="49.4" r="1.9" fill="#fff" />
          <circle cx="74.8" cy="49.4" r="1.9" fill="#fff" />
        </motion.g>
        <circle cx="38" cy="64" r="4.5" fill="#c8574f" opacity="0.28" />
        <circle cx="82" cy="64" r="4.5" fill="#c8574f" opacity="0.28" />
        <path d="M50 66 Q60 76 70 66" fill="none" stroke="#2a0a10" strokeWidth="3" strokeLinecap="round" />
      </motion.g>
    </svg>
  )
}
