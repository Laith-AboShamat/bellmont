import { motion } from 'framer-motion'

/**
 * Bell, the shop's helper, drawn as a gentleman butler: slicked dark hair, clean-shaven, a black tailcoat, white gloves,
 * a white shirt, a gold pocket square and a tie in the colours of the running season.
 * The parts here are shared by his bust (BellFace) and his full figure (BellActor). Coordinates: head centred on (60, 40).
 */

export const SKIN = '#d9a47c'
export const SKIN_SHADE = '#c08a63'
export const HAIR = '#231510'
export const SUIT = '#141217'
export const SUIT_LIGHT = '#24212a'
export const GLOVE = '#f4f1ec'
export const GOLD = '#d9b98a'

/** Gradients and the tie's stripes. `id` keeps them apart when several Bells are on the page. */
export function Defs({ id, tie }) {
  return (
    <defs>
      <pattern id={`${id}tie`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
        <rect width="7" height="7" fill={tie.base} />
        <rect width="7" height="1.4" fill={tie.accent} opacity="0.85" />
      </pattern>
      <radialGradient id={`${id}face`} cx="45%" cy="38%" r="70%">
        <stop offset="0" stopColor="#ecc09b" />
        <stop offset="1" stopColor={SKIN} />
      </radialGradient>
      <linearGradient id={`${id}suit`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor={SUIT_LIGHT} />
        <stop offset="1" stopColor={SUIT} />
      </linearGradient>
      <linearGradient id={`${id}gold`} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#f6e3bd" />
        <stop offset="0.55" stopColor="#d9b98a" />
        <stop offset="1" stopColor="#a87d4a" />
      </linearGradient>
    </defs>
  )
}

/** His head, drawn with real proportions: a longer face, a defined jaw and chin, almond eyes and light shading.
 * `mood`: 'calm' (a composed, closed smile) or 'warm' (a fuller smile and raised brows). `blink` keeps him alive. */
export function Head({ id, mood = 'calm', blink = true }) {
  const warm = mood === 'warm'
  const lip = warm ? 'M53.8 57.6 Q60 61.8 66.2 57.6' : 'M54.6 58.2 Q60 59.8 65.4 58.2'
  return (
    // drawn slightly narrower than it is wide in the path data, for a longer, leaner face
    <g transform="translate(60 0) scale(0.93 1) translate(-60 0)">
      {/* ears */}
      <path d="M40.5 35 C36.5 34 35.5 38 36.2 42 C36.8 45.5 38.5 47.5 41 47.5 Z" fill={SKIN_SHADE} />
      <path d="M79.5 35 C83.5 34 84.5 38 83.8 42 C83.2 45.5 81.5 47.5 79 47.5 Z" fill={SKIN_SHADE} />
      {/* face: a long oval with a defined jaw and chin */}
      <path d="M40 30 C40 17.5 48.5 11 60 11 C71.5 11 80 17.5 80 30 L80 43 C80 52.5 76 59.5 70 64.5 L63.2 69.4 C61.2 70.6 58.8 70.6 56.8 69.4 L50 64.5 C44 59.5 40 52.5 40 43 Z" fill={`url(#${id}face)`} />
      {/* shade on the far side of the face, under the cheekbone and the chin */}
      <path d="M72.5 19 C78 25 80 33 80 43 C80 52.5 76 59.5 70 64.5 L63.2 69.4 C67.5 63.5 71.2 56.5 72.2 47.5 C73.2 38 73.4 27.5 72.5 19 Z" fill={SKIN_SHADE} opacity="0.55" />
      <path d="M55.5 66.2 Q60 67.8 64.5 66.2" fill="none" stroke={SKIN_SHADE} strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      {/* nose: a shaded side and the nostrils */}
      <path d="M61.2 39.5 L64.2 50.2 L61.6 51.6 Z" fill={SKIN_SHADE} opacity="0.65" />
      <path d="M56.8 51.4 Q58.6 53.4 60.2 52.6 Q61.8 53.6 63.6 51.2" fill="none" stroke="#a86f4f" strokeWidth="1.1" strokeLinecap="round" />
      {/* mouth: the line of the lips, then a soft lower lip */}
      <motion.path d={lip} animate={{ d: lip }} transition={{ duration: 0.5, ease: 'easeInOut' }} fill="none" stroke="#864236" strokeWidth="1.35" strokeLinecap="round" />
      <path d="M56.8 60.9 Q60 62.3 63.2 60.9" fill="none" stroke="#b7785c" strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
      {/* eyes: almond shapes with an iris and an upper lid, and a slow blink */}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        animate={blink ? { scaleY: [1, 1, 0.1, 1, 1] } : {}}
        transition={{ duration: 5.2, times: [0, 0.6, 0.62, 0.64, 1], repeat: Infinity }}
      >
        {[51, 69].map((x) => (
          <g key={x}>
            <path d={`M${x - 5} 39.6 Q${x} 35.8 ${x + 5} 39.3 Q${x} 41.9 ${x - 5} 39.6 Z`} fill="#f4ede6" />
            <circle cx={x + 0.3} cy="39.3" r="2" fill="#3b2418" />
            <circle cx={x + 0.3} cy="39.3" r="0.95" fill="#0d0705" />
            <circle cx={x + 0.9} cy="38.6" r="0.5" fill="#fff" />
            <path d={`M${x - 5.6} 39.6 Q${x} 35.2 ${x + 5.6} 39.1`} fill="none" stroke="#1a0f0b" strokeWidth="1.2" strokeLinecap="round" />
            <path d={`M${x - 4.2} 36.6 Q${x} 34.6 ${x + 4.4} 36.3`} fill="none" stroke={SKIN_SHADE} strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
          </g>
        ))}
      </motion.g>
      {/* brows: slim, with a slight arch; they lift a little when he smiles */}
      <motion.g animate={{ y: warm ? -1.4 : 0 }} transition={{ duration: 0.5 }}>
        <path d="M44.6 34.6 Q50 31.2 56.6 32.8 L56.4 34.2 Q50 33 45 35.6 Z" fill={HAIR} />
        <path d="M75.4 34.6 Q70 31.2 63.4 32.8 L63.6 34.2 Q70 33 75 35.6 Z" fill={HAIR} />
      </motion.g>
      {/* hair: swept back with a side part and some volume */}
      <path d="M38.8 35.5 C36 21.5 43.5 8.2 58.5 7.2 C70.5 6.4 80.6 11 82.2 22 C82.9 27 82.6 31.6 81.5 36.5 C80.6 30.2 78.6 25.4 75 22.6 C68.5 24.4 60.5 24.4 52.5 21.8 C47.5 23.8 43.4 27.6 41.2 32.6 Z" fill={HAIR} />
      <path d="M50.5 21.8 C47.5 17.6 48.5 12 53.5 9.4" fill="none" stroke="#0a0604" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M55 12.5 C62 9 71.5 9.6 78 15" fill="none" stroke="#6b4a3a" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
      <path d="M56 17 C62.5 14 70 14.6 75.6 18.6" fill="none" stroke="#5a3c2e" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      <path d="M44 24 C45 17.5 49 12.6 53.5 10.6" fill="none" stroke="#4a3024" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

/** Shirt collar, the tie knot and the top of the tie: drawn over the jacket. `tieEnd` is where the blade stops. */
export function Tie({ id, tieEnd = 118, tug = false }) {
  return (
    <g>
      <path d="M52 68 L60 80 L68 68 Z" fill="#f7f3ee" />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
        animate={tug ? { rotate: [0, -12, 9, -4, 0], y: [0, -1.5, 0.5, 0, 0] } : { rotate: 0, y: 0 }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      >
        <path d={`M57.2 78 L62.8 78 L66 ${tieEnd - 6} L60 ${tieEnd} L54 ${tieEnd - 6} Z`} fill={`url(#${id}tie)`} />
        <path d="M55.6 71.5 H64.4 L62.6 79 H57.4 Z" fill={`url(#${id}tie)`} stroke="rgb(0 0 0 / 0.3)" strokeWidth="0.5" />
      </motion.g>
      {/* collar points over the knot */}
      <path d="M51 66.5 L57 75.5 L53.5 78 L48.5 70 Z M69 66.5 L63 75.5 L66.5 78 L71.5 70 Z" fill="#fff" stroke="#e5ddd3" strokeWidth="0.6" />
    </g>
  )
}
