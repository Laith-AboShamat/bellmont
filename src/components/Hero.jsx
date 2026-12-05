import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { Monogram, InstagramIcon } from './Icons'
import { instagramLink } from '../lib'
import { useLang } from '../i18n'

const EASE = [0.22, 1, 0.36, 1]

/** Circular rotating text seal with the BM monogram in the centre. */
function Seal({ text }) {
  const full = text.repeat(2)
  return (
    <div className="seal">
      <motion.svg viewBox="0 0 200 200" className="seal__ring" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}>
        <defs>
          <path id="seal-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text>
          <textPath href="#seal-circle" startOffset="0" textLength="488">{full}</textPath>
        </text>
      </motion.svg>
      <div className="seal__core">
        <Monogram size={58} />
      </div>
    </div>
  )
}

export default function Hero({ ready }) {
  const ref = useRef(null)
  const { t } = useLang()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])
  const frameY = useTransform(scrollYProgress, [0, 1], [0, 90])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -120])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  const show = ready ? 'show' : 'hidden'
  const item = (delay) => ({
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 1.1, delay, ease: EASE } },
  })

  return (
    <section className="hero" ref={ref}>
      <div className="hero__glow" />
      <div className="hero__grain" />

      <motion.div className="hero__content" style={{ y: textY, opacity: fade }} initial="hidden" animate={show}>
        <motion.p className="eyebrow hero__eyebrow" variants={item(0.15)}>
          <span className="hero__rule" /> {t('motto')}
        </motion.p>
        <motion.h1 className="hero__title" variants={item(0.3)}>
          {t('heroTitle1')}
          <em>{t('heroTitle2')}</em>
        </motion.h1>
        <motion.p className="hero__lead" variants={item(0.45)}>
          {t('heroLead')}
        </motion.p>
        <motion.div className="hero__ctas" variants={item(0.6)}>
          <a href="#catalog" className="btn btn--gold">{t('heroCta')}</a>
          <a href={instagramLink()} target="_blank" rel="noreferrer" className="btn btn--ghost">
            <InstagramIcon /> {t('heroFollow')}
          </a>
        </motion.div>
      </motion.div>

      <motion.div
        className="hero__visual"
        style={{ y: frameY }}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : {}}
        transition={{ duration: 1.2, delay: 0.1 }}
      >
        {/* offset gold outline */}
        <motion.div
          className="hero__outline"
          initial={{ opacity: 0, x: 20, y: 20 }}
          animate={ready ? { opacity: 1, x: 0, y: 0 } : {}}
          transition={{ duration: 1.4, delay: 0.6, ease: EASE }}
        />
        {/* arched window with the photograph */}
        <motion.div
          className="hero__arch"
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={ready ? { clipPath: 'inset(0% 0 0 0)' } : {}}
          transition={{ duration: 1.6, delay: 0.15, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div
            className="hero__photo"
            style={{ y: imgY }}
            initial={{ scale: 1.25 }}
            animate={ready ? { scale: 1.05 } : {}}
            transition={{ duration: 3.2, delay: 0.15, ease: EASE }}
          />
          <div className="hero__sheen" />
          <div className="hero__vignette" />
        </motion.div>

        <motion.div
          className="hero__seal-wrap"
          initial={{ opacity: 0, scale: 0.6, rotate: -40 }}
          animate={ready ? { opacity: 1, scale: 1, rotate: 0 } : {}}
          transition={{ duration: 1.3, delay: 1, ease: EASE }}
        >
          <Seal text={t('heroBadge')} />
        </motion.div>

        <motion.span
          className="hero__caption"
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ delay: 1.4, duration: 1 }}
        >
          {t('heroEst')}
        </motion.span>
      </motion.div>

      <motion.a href="#catalog" className="hero__scroll" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.4 }}>
        <span>{t('scroll')}</span>
        <ArrowDown size={16} strokeWidth={1.2} />
      </motion.a>
    </section>
  )
}
