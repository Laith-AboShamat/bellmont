import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import TieArt from './TieArt'
import { campaign, offer, showWelcome } from '../lib'
import { useLang } from '../i18n'
import { cx } from '../ui'

const EASE = [0.22, 1, 0.36, 1]
const SEEN = 'bellmont-welcome-seen'

const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN) === '1'
  } catch {
    return false
  }
}
const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN, '1')
  } catch {
    /* private mode */
  }
}

/** Small pieces falling through the card once: confetti, snow or stars, depending on the campaign. */
function Falling({ effect, accent }) {
  const [bits] = useState(() =>
    Array.from({ length: 22 }, (_, i) => ({
      left: 3 + ((i * 41) % 94),
      delay: Math.random() * 1.1,
      time: 2.4 + Math.random() * 1.8,
      size: 4 + Math.random() * 5,
      turn: Math.random() * 540 - 270,
      drift: Math.random() * 50 - 25,
      tint: ['#e6cfa6', '#f7f0e6', '#c9a27a', accent][i % 4],
    })),
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className={cx('absolute -top-4 grid place-items-center leading-none', effect === 'snow' && 'rounded-full')}
          style={{
            left: `${b.left}%`,
            color: b.tint,
            fontSize: b.size + 5,
            ...(effect === 'stars' ? {} : { width: b.size, height: effect === 'snow' ? b.size : b.size * 1.7, background: effect === 'snow' ? '#fff' : b.tint }),
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: 440, x: b.drift, rotate: effect === 'snow' ? 0 : b.turn, opacity: [0, 0.6, 0.6, 0] }}
          transition={{ duration: b.time, delay: b.delay, ease: 'linear' }}
        >
          {effect === 'stars' && '✦'}
        </motion.span>
      ))}
    </div>
  )
}

/**
 * A little tie hanging in the corner. It greets the visitor once, and opens an invitation card
 * with the welcome and the running offer. Texts and looks: src/data/campaigns.json.
 */
export default function Welcome({ ready }) {
  const { t, L } = useLang()
  const { pathname } = useLocation()
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [teaser, setTeaser] = useState(false)
  const root = useRef(null)
  const button = useRef(null)

  // the greeting bubble: once per visit, for a few seconds
  useEffect(() => {
    if (!ready || wasSeen()) return
    const show = setTimeout(() => {
      setTeaser(true)
      markSeen()
    }, 3500)
    const hide = setTimeout(() => setTeaser(false), 10500)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [ready])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onDown = (e) => !root.current?.contains(e.target) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  if (!showWelcome || !ready || ['/o', '/order'].includes(pathname)) return null

  const { tie, card, effect } = campaign
  const toggle = () => {
    markSeen()
    setTeaser(false)
    setOpen((v) => !v)
  }

  return (
    <div ref={root} className="fixed bottom-4 left-4 z-250 md:bottom-[22px] md:left-[22px]">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={L(campaign, 'title')}
            className="absolute bottom-[calc(100%+34px)] left-0 w-[min(330px,calc(100vw-32px))] origin-bottom-left overflow-hidden text-center text-cream shadow-[0_30px_70px_-20px_rgba(0,0,0,0.65)]"
            style={{ background: `linear-gradient(160deg, ${card[0]}, ${card[1]})` }}
            initial={{ opacity: 0, scale: 0.3, rotate: -8, y: 30 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.4, y: 20 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div className="bg-grain pointer-events-none absolute inset-0 opacity-7" />
            <div className="pointer-events-none absolute inset-2 border border-gold/45" />
            <div className="pointer-events-none absolute inset-3 border border-gold/20" />
            {effect !== 'none' && !still && <Falling effect={effect} accent={tie.accent} />}
            <button className="absolute end-3.5 top-3.5 z-2 grid h-10 w-10 place-items-center text-gold-light transition-colors hover:text-cream" onClick={() => setOpen(false)} aria-label={t('close')}>
              <X size={18} strokeWidth={1.4} />
            </button>

            <div className="relative z-1 flex flex-col items-center px-8 pb-9 pt-9">
              <h2 className="font-serif text-[1.95rem] font-normal leading-[1.15] text-gold-light ar:leading-[1.4]">{L(campaign, 'title')}</h2>
              <p className="mt-2.5 text-[0.98rem] leading-relaxed text-cream/90">{L(campaign, 'text')}</p>

              {offer && (
                <div className="mt-5 w-full border-y border-gold/35 py-4">
                  <span className="text-[0.8rem] tracking-[0.12em] text-gold-light ar:text-[0.95rem]">{L(campaign, 'offerName')}</span>
                  <div className="mt-2 flex items-start justify-center">
                    {[
                      [offer.percent, t('offerAll')],
                      [offer.specialPercent, t('offerSpecials')],
                    ].map(([n, label], i) => (
                      <div key={label} className={cx('flex flex-1 flex-col items-center px-2', i > 0 && 'border-s border-gold/35')}>
                        <bdi dir="ltr" className="latin font-serif text-[2.5rem] font-light leading-none text-cream">
                          {n}%
                        </bdi>
                        <span className="mt-1.5 text-[0.82rem] leading-snug text-cream/80 ar:text-[0.9rem]">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Link
                to="/"
                state={{ scrollTo: 'catalog' }}
                onClick={() => setOpen(false)}
                className="mt-6 inline-flex w-full items-center justify-center bg-linear-135 from-[#f3dcb2] via-gold to-[#b98c5c] px-6 py-3.5 text-[0.95rem] text-burgundy-night transition hover:brightness-108"
              >
                {t('heroCta')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {teaser && !open && (
          <motion.button
            className="absolute bottom-3 left-[calc(100%+20px)] w-max max-w-[calc(100vw-186px)] bg-cream px-4 py-2.5 text-start text-[0.9rem] leading-snug text-burgundy-deep shadow-[0_14px_34px_-10px_rgba(0,0,0,0.5)] before:absolute before:-left-1.5 before:top-1/2 before:h-3 before:w-3 before:-translate-y-1/2 before:rotate-45 before:bg-cream"
            onClick={toggle}
            initial={{ opacity: 0, x: -14, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {L(campaign, 'teaser')}
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        ref={button}
        className="relative block h-[54px] w-[54px] rounded-full bg-[radial-gradient(circle_at_50%_30%,#fff,var(--color-cream)_55%,var(--color-cream-2))] shadow-[0_0_0_1px_var(--color-gold),0_0_0_4px_rgb(247_240_230/0.9),0_0_0_5px_var(--color-gold),0_14px_30px_-6px_rgba(0,0,0,0.45)] md:h-[60px] md:w-[60px]"
        onClick={toggle}
        aria-expanded={open}
        aria-label={L(campaign, 'title')}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4, type: 'spring', stiffness: 220, damping: 16 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* the tie hangs from its knot, above the disc, and swings */}
        <motion.span
          className="absolute -top-[24px] left-1/2 -ml-[17px] block w-[34px] origin-[50%_6%] md:-top-[27px] md:-ml-[19px] md:w-[38px]"
          animate={still ? {} : { rotate: [0, 9, -7, 5, -3, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 2.6, ease: 'easeInOut' }}
        >
          <TieArt {...tie} className="block h-auto w-full scale-x-150" />
        </motion.span>
        {offer && (
          <bdi dir="ltr" className="latin absolute -bottom-1.5 -right-3 rounded-full bg-burgundy px-1.5 py-1 text-[0.68rem] font-medium leading-none text-cream shadow-[0_0_0_1.5px_var(--color-gold-light)]">
            −{offer.percent}%
          </bdi>
        )}
      </motion.button>
    </div>
  )
}
