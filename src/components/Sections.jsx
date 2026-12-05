import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Gift, MessageCircle, Sparkles, Truck } from 'lucide-react'
import Reveal from './Reveal'
import TieVisual from './TieVisual'
import { InstagramIcon, Monogram, WhatsAppIcon } from './Icons'
import { formatPrice, instagramDmLink, instagramLink, site, ties, whatsappLink } from '../lib'
import { useLang } from '../i18n'

/* ---------- Signature spotlight ---------- */
export function Spotlight() {
  const { t, L } = useLang()
  const picks = ties.filter((x) => x.tags.includes('bestseller') || x.tags.includes('new')).slice(0, 3)
  return (
    <section className="spotlight">
      <div className="container">
        <Reveal className="section-head section-head--light">
          <span className="eyebrow">{t('mostWanted')}</span>
          <h2 className="section-title">{t('houseFavourites')}</h2>
        </Reveal>
        <div className="spotlight__row">
          {picks.map((x, i) => (
            <Reveal key={x.slug} delay={i * 0.12} className="spotlight__item">
              <Link to={`/tie/${x.slug}`}>
                <div className="spotlight__visual">
                  <span className="spotlight__num">0{i + 1}</span>
                  <TieVisual tie={x} alt={L(x, 'name')} />
                </div>
                <h3>{L(x, 'name')}</h3>
                <span>{formatPrice(x.price)}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Packaging experience ---------- */
export function Experience() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.15, 1])
  const icons = [Sparkles, Gift, Truck]

  return (
    <section className="experience" id="experience" ref={ref}>
      <div className="container experience__grid">
        <div className="experience__media">
          <motion.img src="/brand/packaging.jpg" alt="Bellmont" style={{ y, scale }} />
        </div>
        <div className="experience__text">
          <Reveal>
            <span className="eyebrow eyebrow--dark">{t('boxEyebrow')}</span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="section-title">{t('boxTitle')}</h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p>{t('boxText')}</p>
          </Reveal>
          <div className="features">
            {t('features').map(([title, text], i) => {
              const Icon = icons[i]
              return (
                <Reveal key={title} delay={0.25 + i * 0.1} className="feature">
                  <Icon size={22} strokeWidth={1.2} />
                  <strong>{title}</strong>
                  <span>{text}</span>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Banner ---------- */
export function Banner() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-15%', '15%'])
  return (
    <section className="banner" ref={ref}>
      <motion.div className="banner__bg" style={{ y, backgroundImage: 'url(/brand/coming.jpg)' }} />
      <div className="banner__shade" />
      <Reveal className="banner__content">
        <Monogram size={56} className="gold-text" />
        <h2>{t('motto')}.</h2>
        <p>{t('bannerSub')}</p>
      </Reveal>
    </section>
  )
}

/* ---------- How to order ---------- */
export function HowToOrder() {
  const { t } = useLang()
  const icons = [Sparkles, MessageCircle, Gift]
  return (
    <section className="order" id="order">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow eyebrow--dark">{t('ordering')}</span>
          <h2 className="section-title">{t('orderTitle')}</h2>
        </Reveal>
        <div className="steps">
          {t('steps').map(([title, text], i) => {
            const Icon = icons[i]
            return (
              <Reveal key={title} delay={i * 0.12} className="step">
                <span className="step__num">{String(i + 1).padStart(2, '0')}</span>
                <Icon size={26} strokeWidth={1.1} />
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="order__ctas" delay={0.2}>
          <a className="btn btn--burgundy" href={whatsappLink(t('hello'))} target="_blank" rel="noreferrer">
            <WhatsAppIcon /> {t('chatWhatsapp')}
          </a>
          <a className="btn btn--outline" href={instagramDmLink()} target="_blank" rel="noreferrer">
            <InstagramIcon /> {t('dmInstagram')}
          </a>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */
export function Footer() {
  const { t } = useLang()
  return (
    <footer className="footer" id="contact">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="footer__logo">{site.brand.toUpperCase()}</span>
          <span className="footer__sub">{t('subtitle')}</span>
          <p className="footer__tag">{t('tagline')}</p>
        </div>
        <div className="footer__cols">
          <div>
            <h4>{t('follow')}</h4>
            <a href={instagramLink()} target="_blank" rel="noreferrer"><InstagramIcon size={16} /> @{site.contact.instagram}</a>
          </div>
          <div>
            <h4>{t('contact')}</h4>
            <a href={whatsappLink(t('hello'))} target="_blank" rel="noreferrer">
              <WhatsAppIcon size={16} /> <bdi dir="ltr">{site.contact.whatsappDisplay}</bdi>
            </a>
            <a href="#order">{t('howToOrder')}</a>
          </div>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} {site.brand}. {t('rights')}</span>
        <span>{t('bannerSub')}</span>
      </div>
    </footer>
  )
}

/* ---------- Floating WhatsApp ---------- */
export function FloatingWhatsApp() {
  const { t } = useLang()
  return (
    <motion.a
      className="float-wa"
      href={whatsappLink(t('hello'))}
      target="_blank"
      rel="noreferrer"
      aria-label={t('floatChat')}
      initial={{ opacity: 0, scale: 0.4, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 4.8, type: 'spring', stiffness: 260, damping: 18 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
    >
      <span className="float-wa__pulse" />
      <span className="float-wa__label">{t('floatChat')}</span>
      <WhatsAppIcon size={28} />
    </motion.a>
  )
}
