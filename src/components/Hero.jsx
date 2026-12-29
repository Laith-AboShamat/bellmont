import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { InstagramIcon, Monogram } from './Icons'
import { instagramLink, offer, site } from '../lib'
import { useLang } from '../i18n'
import { cx } from '../ui'

const EASE = [0.22, 1, 0.36, 1]
const WORD = 'BELLMONT'
const LETTER_GRADIENT =
  'linear-gradient(110deg, #9c7748 0%, #c9a27a 22%, #f7e4bf 38%, #fff8e8 44%, #f2d9ac 50%, #c9a27a 64%, #8c6a3e 100%)'
const SHADE =
  'radial-gradient(ellipse 60% 55% at 50% 48%, rgb(18 4 7 / .78) 0%, rgb(18 4 7 / .45) 55%, rgb(18 4 7 / .2) 100%),' +
  'linear-gradient(180deg, rgb(18 4 7 / .92) 0%, rgb(18 4 7 / .35) 30%, rgb(18 4 7 / .35) 65%, rgb(18 4 7 / .95) 100%),' +
  'linear-gradient(90deg, rgb(42 10 16 / .55), transparent 30%, transparent 70%, rgb(42 10 16 / .55))'

/** Slowly rising, twinkling gold particles drawn on a canvas. */
function GoldDust() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let raf = 0
    let parts = []

    const make = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: Math.random() * 1.6 + 0.4,
      vy: Math.random() * 0.35 + 0.08,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: Math.random() * 0.01 + 0.004,
      tw: Math.random() * Math.PI * 2,
      twSpeed: Math.random() * 0.03 + 0.01,
    })

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      parts = Array.from({ length: Math.round(Math.min(90, Math.max(35, w / 16))) }, () => make(true))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        if (!reduce) {
          p.y -= p.vy
          p.sway += p.swaySpeed
          p.tw += p.twSpeed
          if (p.y < -10) Object.assign(p, make(false))
        }
        const x = p.x + Math.sin(p.sway) * 14
        const a = 0.25 + (Math.sin(p.tw) + 1) * 0.35
        const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 4)
        g.addColorStop(0, `rgba(255, 228, 180, ${a})`)
        g.addColorStop(0.4, `rgba(201, 162, 122, ${a * 0.5})`)
        g.addColorStop(1, 'rgba(201, 162, 122, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x, p.y, p.r * 4, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!reduce) raf = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 -z-1 h-full w-full" aria-hidden="true" />
}

/** Thin gold corner flourish for the invitation-style frame. */
const Corner = ({ className }) => (
  <svg viewBox="0 0 60 60" className={cx('h-full w-full', className)} aria-hidden="true">
    <path d="M2 58 V14 Q2 2 14 2 H58" fill="none" stroke="currentColor" strokeWidth="1" />
    <path d="M8 58 V18 Q8 8 18 8 H58" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
    <circle cx="14" cy="14" r="2.2" fill="currentColor" />
  </svg>
)

const corners = [
  { pos: '-top-px -left-px', flip: '' },
  { pos: '-top-px -right-px', flip: '-scale-x-100' },
  { pos: '-bottom-px -left-px', flip: '-scale-y-100' },
  { pos: '-bottom-px -right-px', flip: '-scale-100' },
]

const luxBtn =
  'group relative inline-flex w-full items-center justify-center gap-2.5 overflow-hidden px-5 py-4 text-[0.72rem] uppercase tracking-[0.3em] transition-all duration-500 ease-lux sm:w-auto sm:min-w-[230px] sm:px-[34px] sm:py-[17px] ar:text-[0.9rem]'

export default function Hero({ ready }) {
  const ref = useRef(null)
  const { t, isAr } = useLang()

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -160])
  const contentFade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])

  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.45)
  const sx = useSpring(mx, { stiffness: 60, damping: 20 })
  const sy = useSpring(my, { stiffness: 60, damping: 20 })
  const driftX = useTransform(sx, [0, 1], [18, -18])
  const driftY = useTransform(sy, [0, 1], [12, -12])
  const spotlight = useTransform(
    [sx, sy],
    ([x, y]) => `radial-gradient(600px circle at ${x * 100}% ${y * 100}%, rgb(255 214 160 / .13), transparent 60%)`,
  )

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }

  const fadeUp = (delay) => ({
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 1.2, delay, ease: EASE } },
  })
  const pillars = t('marquee').slice(0, 3)

  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      className="relative isolate grid min-h-svh grid-rows-[1fr_auto] place-items-center overflow-hidden bg-[#120407] px-[26px] pb-11 pt-[calc(110px+var(--offer-bar))] text-cream sm:px-4 sm:pb-14 sm:pt-[calc(130px+var(--offer-bar))]"
      style={{ '--offer-bar': offer ? '34px' : '0px' }}
    >
      {/* photograph */}
      <motion.div className="absolute inset-0 -z-4" style={{ y: bgY }}>
        <motion.div
          className="absolute -inset-10 bg-[url(/brand/coming.jpg)] bg-size-[300%_auto] bg-position-[68%_100%] bg-no-repeat lg:bg-size-[118%_auto] lg:bg-position-[62%_100%]"
          style={{ x: driftX, y: driftY }}
          initial={{ scale: 1.25, opacity: 0 }}
          animate={ready ? { scale: 1.08, opacity: 1 } : {}}
          transition={{ duration: 4, ease: EASE }}
        />
      </motion.div>
      <div className="absolute inset-0 -z-3" style={{ background: SHADE }} />
      <motion.div className="pointer-events-none absolute inset-0 -z-2 mix-blend-screen" style={{ background: spotlight }} />
      <GoldDust />
      <div className="bg-grain pointer-events-none absolute inset-0 -z-1 opacity-7" />

      {/* gold frame */}
      <div className="pointer-events-none absolute inset-x-3.5 top-[calc(78px+var(--offer-bar))] bottom-3.5 text-gold lg:inset-x-7 lg:top-[calc(92px+var(--offer-bar))] lg:bottom-7" aria-hidden="true">
        {['top-0', 'bottom-0'].map((p) => (
          <motion.span
            key={p}
            className={cx('absolute inset-x-10 h-px bg-linear-to-r from-transparent via-gold/55 to-transparent', p)}
            initial={{ scaleX: 0 }}
            animate={ready ? { scaleX: 1 } : {}}
            transition={{ duration: 1.8, delay: 0.3, ease: EASE }}
          />
        ))}
        {['left-0', 'right-0'].map((p) => (
          <motion.span
            key={p}
            className={cx('absolute inset-y-10 w-px bg-linear-to-b from-transparent via-gold/55 to-transparent', p)}
            initial={{ scaleY: 0 }}
            animate={ready ? { scaleY: 1 } : {}}
            transition={{ duration: 1.8, delay: 0.5, ease: EASE }}
          />
        ))}
        {corners.map((c, i) => (
          <motion.div
            key={c.pos}
            className={cx('absolute h-10 w-10 lg:h-14 lg:w-14', c.pos)}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={ready ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1, delay: 1 + i * 0.08, ease: EASE }}
          >
            <Corner className={c.flip} />
          </motion.div>
        ))}
      </div>

      {/* side captions */}
      <motion.span
        className="absolute left-[50px] top-1/2 z-2 hidden -translate-x-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap text-[0.62rem] uppercase tracking-[0.45em] text-gold-light/60 lg:block ar:text-[0.85rem]"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.8, duration: 1 }}
      >
        {t('heroEst')}
      </motion.span>
      <motion.a
        href={instagramLink()}
        target="_blank"
        rel="noreferrer"
        className="latin absolute right-[50px] top-1/2 z-2 hidden translate-x-1/2 -translate-y-1/2 rotate-90 whitespace-nowrap text-[0.62rem] tracking-[0.3em] text-gold-light/60 transition-colors hover:text-gold-light lg:block"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 1.8, duration: 1 }}
      >
        @{site.contact.instagram}
      </motion.a>

      {/* centre composition */}
      <motion.div
        className="relative z-3 flex max-w-full flex-col items-center text-center"
        style={{ y: contentY, opacity: contentFade }}
        initial="hidden"
        animate={ready ? 'show' : 'hidden'}
      >
        <motion.div className="relative mb-[18px] grid h-[84px] w-[84px] place-items-center text-gold sm:h-[104px] sm:w-[104px]" variants={fadeUp(0.2)}>
          <motion.svg
            viewBox="0 0 120 120"
            className="absolute inset-0 h-full w-full text-gold/70"
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          >
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1 5" />
            <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </motion.svg>
          <Monogram size={52} className="h-[42px] w-[42px] sm:h-[52px] sm:w-[52px]" />
        </motion.div>

        {/* Arabic keeps the first screen to the subtitle and slogan; its motto is in the banner lower down */}
        {!isAr && (
          <motion.p
            className="mb-2.5 flex items-center gap-2.5 ps-[0.55em] text-[0.62rem] uppercase tracking-[0.35em] text-gold-light sm:gap-4 sm:text-[0.7rem] sm:tracking-[0.55em] ar:text-[0.95rem]"
            variants={fadeUp(0.4)}
          >
            <span className="h-px w-6 bg-linear-to-r from-transparent to-gold sm:w-[46px]" />
            {t('motto')}
            <span className="h-px w-6 bg-linear-to-r from-gold to-transparent sm:w-[46px]" />
          </motion.p>
        )}

        <h1
          className="latin m-0 flex ps-[0.08em] font-caps text-[clamp(3.2rem,12.5vw,11.5rem)] font-normal leading-none tracking-[0.08em] drop-shadow-[0_10px_40px_rgba(0,0,0,0.55)] [direction:ltr]"
          aria-label={site.brand}
        >
          {WORD.split('').map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block animate-shimmer bg-clip-text bg-size-[400%_100%] bg-position-[100%_0] text-transparent"
              style={{ backgroundImage: LETTER_GRADIENT, animationDelay: `${2.4 + i * 0.11}s` }}
              initial={{ opacity: 0, y: 70, filter: 'blur(14px)' }}
              animate={ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
              transition={{ duration: 1.4, delay: 0.55 + i * 0.09, ease: EASE }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        <motion.div className="mb-[26px] mt-[18px] flex items-center gap-[18px]" variants={fadeUp(1.3)}>
          <i className="relative h-px w-[clamp(40px,10vw,120px)] bg-linear-to-r from-transparent to-gold after:absolute after:-right-[3px] after:-top-[3px] after:h-[7px] after:w-[7px] after:rotate-45 after:bg-gold" />
          <b className="ps-[0.6em] text-[0.62rem] font-normal uppercase tracking-[0.4em] text-cream sm:text-[0.74rem] sm:tracking-[0.6em] ar:text-[0.95rem]">
            {t('subtitle')}
          </b>
          <i className="relative h-px w-[clamp(40px,10vw,120px)] bg-linear-to-r from-gold to-transparent after:absolute after:-left-[3px] after:-top-[3px] after:h-[7px] after:w-[7px] after:rotate-45 after:bg-gold" />
        </motion.div>

        <motion.p
          className="mb-[38px] font-serif text-[clamp(1.35rem,2.6vw,2.1rem)] font-light text-cream/88 ar:text-[clamp(1.5rem,2.8vw,2.3rem)] ar:leading-[1.6]"
          variants={fadeUp(1.5)}
        >
          {t('heroTitle1')} <em className="text-gold-light italic ar:not-italic">{t('heroTitle2')}</em>
        </motion.p>

        <motion.div className="flex w-full max-w-[320px] flex-col flex-wrap justify-center gap-4 sm:w-auto sm:max-w-none sm:flex-row" variants={fadeUp(1.7)}>
          <a
            href="#catalog"
            className={cx(
              luxBtn,
              'bg-linear-135 from-[#f3dcb2] via-gold to-gold-deep text-burgundy-night shadow-[0_12px_40px_-12px_rgba(201,162,122,0.6)] hover:shadow-[0_16px_50px_-10px_rgba(201,162,122,0.8)]',
              'before:absolute before:inset-0 before:-translate-x-[120%] before:bg-linear-115 before:from-transparent before:from-30% before:via-white/55 before:to-transparent before:to-70% before:transition-transform before:duration-900 before:ease-lux hover:before:translate-x-[120%]',
            )}
          >
            <span className="relative z-1">{t('heroCta')}</span>
          </a>
          <a
            href={instagramLink()}
            target="_blank"
            rel="noreferrer"
            className={cx(
              luxBtn,
              'border border-gold/50 bg-[rgb(18_4_7/0.25)] text-gold-light backdrop-blur-[6px] hover:border-gold hover:text-burgundy-night',
              'before:absolute before:inset-0 before:origin-bottom before:scale-y-0 before:bg-gold before:transition-transform before:duration-600 before:ease-lux hover:before:scale-y-100',
            )}
          >
            <span className="relative z-1">
              <InstagramIcon size={16} />
            </span>
            <span className="relative z-1">{t('heroFollow')}</span>
          </a>
        </motion.div>
      </motion.div>

      {/* bottom */}
      <motion.div
        className="relative z-3 mt-9 flex flex-col items-center gap-[18px] sm:mt-11"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ delay: 2.1, duration: 1 }}
      >
        <span className="flex font-caps text-[0.58rem] uppercase tracking-[0.25em] text-gold-light/75 sm:text-[0.72rem] sm:tracking-[0.4em] ar:font-serif ar:text-base">
          {pillars.map((p, i) => (
            <span key={p}>
              {i > 0 && <i className="mx-[0.7em] text-[0.7em] not-italic text-gold sm:mx-[1.2em]">✦</i>}
              {p}
            </span>
          ))}
        </span>
        <a href="#catalog" className="flex flex-col items-center gap-2 text-gold-light" aria-label={t('scroll')}>
          <span className="relative h-[46px] w-px overflow-hidden bg-gold/25 after:absolute after:left-0 after:top-0 after:h-[40%] after:w-px after:animate-drop after:bg-linear-to-b after:from-transparent after:to-gold-light" />
          <small className="ps-[0.45em] text-[0.58rem] uppercase tracking-[0.45em] opacity-70 ar:text-[0.8rem]">{t('scroll')}</small>
        </a>
      </motion.div>
    </section>
  )
}
