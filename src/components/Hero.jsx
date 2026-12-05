import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { InstagramIcon, Monogram } from './Icons'
import { instagramLink, site } from '../lib'
import { useLang } from '../i18n'
import '../hero.css'

const EASE = [0.22, 1, 0.36, 1]
const WORD = 'BELLMONT'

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
      const count = Math.round(Math.min(90, Math.max(35, w / 16)))
      parts = Array.from({ length: count }, () => make(true))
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

  return <canvas ref={ref} className="lux__dust" aria-hidden="true" />
}

/** Thin gold corner flourish for the invitation-style frame. */
const Corner = ({ className }) => (
  <svg viewBox="0 0 60 60" className={`lux__corner ${className}`} aria-hidden="true">
    <path d="M2 58 V14 Q2 2 14 2 H58" fill="none" stroke="currentColor" strokeWidth="1" />
    <path d="M8 58 V18 Q8 8 18 8 H58" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
    <circle cx="14" cy="14" r="2.2" fill="currentColor" />
  </svg>
)

export default function Hero({ ready }) {
  const ref = useRef(null)
  const { t } = useLang()

  // scroll parallax
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -160])
  const contentFade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])

  // cursor spotlight + subtle background drift
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.45)
  const sx = useSpring(mx, { stiffness: 60, damping: 20 })
  const sy = useSpring(my, { stiffness: 60, damping: 20 })
  const lightX = useTransform(sx, (v) => `${v * 100}%`)
  const lightY = useTransform(sy, (v) => `${v * 100}%`)
  const driftX = useTransform(sx, [0, 1], [18, -18])
  const driftY = useTransform(sy, [0, 1], [12, -12])
  const spotlight = useTransform([lightX, lightY], ([x, y]) => `radial-gradient(600px circle at ${x} ${y}, rgba(255, 214, 160, .13), transparent 60%)`)

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }

  const on = ready ? 'show' : 'hidden'
  const fadeUp = (delay) => ({
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 1.2, delay, ease: EASE } },
  })
  const pillars = t('marquee').slice(0, 3)

  return (
    <section className="lux" ref={ref} onMouseMove={onMove}>
      {/* Photograph */}
      <motion.div className="lux__bg-wrap" style={{ y: bgY }}>
        <motion.div
          className="lux__bg"
          style={{ x: driftX, y: driftY }}
          initial={{ scale: 1.25, opacity: 0 }}
          animate={ready ? { scale: 1.08, opacity: 1 } : {}}
          transition={{ duration: 4, ease: EASE }}
        />
      </motion.div>
      <div className="lux__shade" />
      <motion.div className="lux__spot" style={{ background: spotlight }} />
      <GoldDust />
      <div className="lux__grain" />

      {/* Gold frame */}
      <div className="lux__frame" aria-hidden="true">
        {['top', 'bottom'].map((s) => (
          <motion.span key={s} className={`lux__line lux__line--${s}`} initial={{ scaleX: 0 }} animate={ready ? { scaleX: 1 } : {}} transition={{ duration: 1.8, delay: 0.3, ease: EASE }} />
        ))}
        {['left', 'right'].map((s) => (
          <motion.span key={s} className={`lux__line lux__line--${s}`} initial={{ scaleY: 0 }} animate={ready ? { scaleY: 1 } : {}} transition={{ duration: 1.8, delay: 0.5, ease: EASE }} />
        ))}
        {['tl', 'tr', 'bl', 'br'].map((c, i) => (
          <motion.div key={c} className={`lux__corner-wrap lux__corner-wrap--${c}`} initial={{ opacity: 0, scale: 0.6 }} animate={ready ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 1, delay: 1 + i * 0.08, ease: EASE }}>
            <Corner />
          </motion.div>
        ))}
      </div>

      {/* Side captions */}
      <motion.span className="lux__side lux__side--start" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.8, duration: 1 }}>
        {t('heroEst')}
      </motion.span>
      <motion.a href={instagramLink()} target="_blank" rel="noreferrer" className="lux__side lux__side--end" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.8, duration: 1 }}>
        @{site.contact.instagram}
      </motion.a>

      {/* Centre composition */}
      <motion.div className="lux__content" style={{ y: contentY, opacity: contentFade }} initial="hidden" animate={on}>
        <motion.div className="lux__emblem" variants={fadeUp(0.2)}>
          <motion.svg viewBox="0 0 120 120" className="lux__emblem-ring" animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
            <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1 5" />
            <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </motion.svg>
          <Monogram size={52} />
        </motion.div>

        <motion.p className="lux__motto" variants={fadeUp(0.4)}>
          <span /> {t('motto')} <span />
        </motion.p>

        <h1 className="lux__word" aria-label={site.brand}>
          {WORD.split('').map((ch, i) => (
            <motion.span
              key={i}
              className="lux__letter"
              style={{ '--i': i }}
              initial={{ opacity: 0, y: 70, filter: 'blur(14px)' }}
              animate={ready ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
              transition={{ duration: 1.4, delay: 0.55 + i * 0.09, ease: EASE }}
            >
              {ch}
            </motion.span>
          ))}
        </h1>

        <motion.div className="lux__divider" variants={fadeUp(1.3)}>
          <i />
          <b>{t('subtitle')}</b>
          <i />
        </motion.div>

        <motion.p className="lux__tagline" variants={fadeUp(1.5)}>
          {t('heroTitle1')} <em>{t('heroTitle2')}</em>
        </motion.p>

        <motion.div className="lux__ctas" variants={fadeUp(1.7)}>
          <a href="#catalog" className="lux__btn lux__btn--gold">
            <span>{t('heroCta')}</span>
          </a>
          <a href={instagramLink()} target="_blank" rel="noreferrer" className="lux__btn lux__btn--line">
            <InstagramIcon size={16} /> <span>{t('heroFollow')}</span>
          </a>
        </motion.div>
      </motion.div>

      {/* Bottom */}
      <motion.div className="lux__bottom" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 2.1, duration: 1 }}>
        <span className="lux__pillars">
          {pillars.map((p, i) => (
            <span key={p}>
              {i > 0 && <i>✦</i>}
              {p}
            </span>
          ))}
        </span>
        <a href="#catalog" className="lux__scroll" aria-label={t('scroll')}>
          <span className="lux__scroll-line" />
          <small>{t('scroll')}</small>
        </a>
      </motion.div>
    </section>
  )
}
