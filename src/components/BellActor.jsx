import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Defs, GLOVE, GOLD, Head, SKIN_SHADE, SUIT, SUIT_LIGHT, Tie } from './BellParts'

/**
 * Bell in full, for his entrance on every page load: a gentleman butler in a black tailcoat and white gloves.
 * Calm and unhurried: he walks in from the side, stops, puts his hand on his chest and bows his head,
 * straightens his tie, smiles, then settles into his corner button. No words. `onSettle` runs as he heads for the button, `onDone` once he has faded into it.
 */

// how long each step lasts (ms)
const STEPS = [
  ['wait', 1000], // the intro curtain is still opening
  ['walk', 3200],
  ['stand', 350],
  ['bow', 1700],
  ['tie', 1300],
  ['smile', 900],
  ['home', 850],
]
const SOFT = [0.33, 0, 0.2, 1]
const STRIDES = 4

const swing = (deg, n) => Array.from({ length: n * 2 + 1 }, (_, i) => (i === n * 2 ? 0 : i % 2 ? -deg : deg))

/** One arm: the upper arm turns at the shoulder, the forearm at the elbow. `side` -1 is on the viewer's left. */
function Arm({ side, upper, fore, move }) {
  const sx = side < 0 ? 31 : 89
  const ex = side < 0 ? 28 : 92
  return (
    <motion.g style={{ transformBox: 'view-box', transformOrigin: `${sx}px 86px` }} animate={{ rotate: upper }} transition={move}>
      <path d={side < 0 ? 'M24.5 86 C22 98 21.5 108 22 120 L34 120 C34.5 108 35.5 98 37.5 89 Z' : 'M95.5 86 C98 98 98.5 108 98 120 L86 120 C85.5 108 84.5 98 82.5 89 Z'} fill={SUIT} />
      <motion.g style={{ transformBox: 'view-box', transformOrigin: `${ex}px 118px` }} animate={{ rotate: fore }} transition={move}>
        <path d={side < 0 ? 'M22 116 C21.5 128 22 138 23 148 L34 148 C34.5 138 34.5 128 34 116 Z' : 'M98 116 C98.5 128 98 138 97 148 L86 148 C85.5 138 85.5 128 86 116 Z'} fill={SUIT} />
        <path d={side < 0 ? 'M33 119 C33.5 130 33.5 139 33 147' : 'M87 119 C86.5 130 86.5 139 87 147'} fill="none" stroke="#fff" strokeOpacity="0.07" strokeWidth="1.4" />
        <rect x={side < 0 ? 22.5 : 86.5} y="146.5" width="11" height="3.6" rx="1.2" fill="#f7f3ee" />
        {/* white gloves */}
        <ellipse cx={side < 0 ? 28 : 92} cy="155" rx="5.8" ry="6.6" fill={GLOVE} />
        <path d={side < 0 ? 'M24 153 Q27 158.5 31.5 157 M26 150.5 V154' : 'M96 153 Q93 158.5 88.5 157 M94 150.5 V154'} fill="none" stroke="#cfc7bb" strokeWidth="0.9" strokeLinecap="round" />
      </motion.g>
    </motion.g>
  )
}

export default function BellActor({ tie = { base: '#6b1424', accent: '#e6cfa6' }, onSettle, onDone, onClick, className }) {
  const id = 'a' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const [step, setStep] = useState(0)
  const phase = STEPS[step]?.[0] ?? 'done'
  const done = useRef({ onSettle, onDone })
  done.current = { onSettle, onDone }

  useEffect(() => {
    if (step >= STEPS.length) return void done.current.onDone?.()
    if (STEPS[step][0] === 'home') done.current.onSettle?.()
    const next = setTimeout(() => setStep((s) => s + 1), STEPS[step][1])
    return () => clearTimeout(next)
  }, [step])

  const walking = phase === 'walk'
  const walkTime = STEPS[1][1] / 1000
  const walkMove = { duration: walkTime, ease: 'easeInOut' }
  const calm = (duration) => ({ duration, ease: SOFT })

  // his right hand (on the viewer's left) goes to his chest for the bow; his left hand straightens the tie
  const leftArm =
    walking ? { upper: swing(7, STRIDES), fore: swing(4, STRIDES), move: walkMove }
    : phase === 'bow' ? { upper: [0, -12, -12, -12, 0], fore: [0, -112, -112, -112, 0], move: calm(1.6) }
    : { upper: 0, fore: 0, move: calm(0.5) }
  const rightArm =
    walking ? { upper: swing(-7, STRIDES), fore: swing(-4, STRIDES), move: walkMove }
    : phase === 'tie' ? { upper: [0, 20, 20, 20, 0], fore: [0, 128, 124, 128, 0], move: calm(1.25) }
    : { upper: 0, fore: 0, move: calm(0.5) }

  const legs = (dir) => (walking ? { rotate: swing(9 * dir, STRIDES) } : { rotate: 0 })
  const legMove = walking ? walkMove : calm(0.4)

  // the upper body: a gentle bob while walking, a slow nod for the bow
  const top = walking ? { y: swing(1.4, STRIDES).map((v) => -Math.abs(v)) } : phase === 'bow' ? { y: [0, 2.5, 2.5, 0] } : { y: 0 }
  const topMove = walking ? walkMove : calm(1.6)
  const head = phase === 'bow' ? { y: [0, 5, 5, 0] } : { y: 0 }

  const leaving = phase === 'home' || phase === 'done'

  return (
    <motion.svg
      viewBox="0 0 120 250"
      className={className}
      aria-hidden="true"
      onClick={onClick}
      style={{ overflow: 'visible', cursor: 'pointer' }}
      // walks in from off the screen, then settles into his button
      initial={{ x: '-170%', opacity: 1 }}
      animate={phase === 'wait' ? { x: '-170%' } : leaving ? { x: 0, scale: 0.36, y: 30, opacity: 0 } : { x: 0, scale: 1, y: 0, opacity: 1 }}
      transition={leaving ? { duration: 0.8, ease: SOFT } : { x: { duration: walkTime, ease: [0.3, 0.55, 0.35, 1] } }}
    >
      <Defs id={id} tie={tie} />

      {/* a soft shadow on the floor */}
      <ellipse cx="60" cy="241" rx="34" ry="4" fill="#000" opacity="0.3" />

      {/* the tailcoat's tails, behind the legs */}
      <motion.g animate={top} transition={topMove}>
        <path d="M27 128 L21.5 200 L37 194 L45 138 Z M93 128 L98.5 200 L83 194 L75 138 Z" fill={SUIT} />
        <path d="M27 128 L21.5 200 L25 198.6 L30 130 Z M93 128 L98.5 200 L95 198.6 L90 130 Z" fill="#000" opacity="0.25" />
      </motion.g>

      {/* legs and shoes */}
      {[
        [52, 1, 'M45 160 L44.5 232 L58 232 L59.5 160 Z', 'M40.5 231.5 H57.5 Q61 231.5 61 235.5 Q61 240 56.5 240 H40 Q37 240 37.5 236 Q38 231.5 40.5 231.5 Z'],
        [68, -1, 'M60.5 160 L62 232 L75.5 232 L75 160 Z', 'M62.5 231.5 H79.5 Q82 231.5 82.5 236 Q83 240 80 240 H63.5 Q59 240 59 235.5 Q59 231.5 62.5 231.5 Z'],
      ].map(([x, dir, leg, shoe]) => (
        <motion.g key={x} style={{ transformBox: 'view-box', transformOrigin: `${x}px 160px` }} animate={legs(dir)} transition={legMove}>
          <path d={leg} fill={SUIT} />
          <path d={shoe} fill="#140c0e" />
          <path d={dir > 0 ? 'M43 234 Q49 232.5 55 234' : 'M65 234 Q71 232.5 77 234'} fill="none" stroke={GOLD} strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
        </motion.g>
      ))}

      <motion.g animate={top} transition={topMove}>
        <rect x="53" y="58" width="14" height="16" rx="4" fill={SKIN_SHADE} />
        {/* jacket */}
        <path d="M38 124 H82 L75 162 H45 Z" fill={SUIT} />
        <path d="M27 88 C30 80 40 77 52 71 L60 100 L68 71 C80 77 90 80 93 88 L95.5 142 L70 130 L60 128 L50 130 L24.5 142 Z" fill={`url(#${id}suit)`} />
        <path d="M52 70 L60 100 L68 70 Z" fill="#f7f3ee" />
        <Tie id={id} tieEnd={108} tug={phase === 'tie'} />
        {/* lapels, pocket square, buttons */}
        <path d="M52 71 L40.5 81 L48.5 91 L44 96 L60 124 L60 101 Z M68 71 L79.5 81 L71.5 91 L76 96 L60 124 L60 101 Z" fill={SUIT_LIGHT} />
        <path d="M78.5 105 L91 105 L88 98 L85 102 L82 97.5 Z" fill={GOLD} />
        <circle cx="52" cy="121" r="1.7" fill={`url(#${id}gold)`} />
        <circle cx="68" cy="121" r="1.7" fill={`url(#${id}gold)`} />
        <path d="M60 128 V164" stroke="#000" strokeOpacity="0.3" strokeWidth="0.8" />

        <Arm side={-1} {...leftArm} />
        <Arm side={1} {...rightArm} />

        <motion.g animate={head} transition={calm(1.6)}>
          <Head id={id} mood={phase === 'smile' || phase === 'tie' || leaving ? 'warm' : 'calm'} />
        </motion.g>
      </motion.g>
    </motion.svg>
  )
}
