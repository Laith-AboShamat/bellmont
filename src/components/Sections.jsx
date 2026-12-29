import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Gift, MessageCircle, Palette, Sparkles, Truck } from 'lucide-react'
import TearVideo from './TearVideo'
import Reveal from './Reveal'
import TieVisual from './TieVisual'
import { InstagramIcon, WhatsAppIcon } from './Icons'
import { OfferBadge } from './Offer'
import { formatPrice, houseFavourites, instagramDmLink, instagramLink, site, whatsappLink } from '../lib'
import { useLang } from '../i18n'
import { btn, container, cx, eyebrow, sectionHead, sectionTitle } from '../ui'

/* ---------- House favourites ---------- */
export function Spotlight() {
  const { t, L } = useLang()
  return (
    <section className="bg-linear-to-b from-burgundy-night to-[#1c070b] py-[90px] text-cream md:pb-[120px] md:pt-[110px]">
      <div className={container}>
        <Reveal className={sectionHead}>
          <span className={cx(eyebrow, 'text-gold-light')}>{t('mostWanted')}</span>
          <h2 className={cx(sectionTitle, 'text-cream')}>{t('houseFavourites')}</h2>
        </Reveal>
        <div className="mx-auto grid max-w-[360px] grid-cols-1 gap-7 md:max-w-none md:grid-cols-3">
          {houseFavourites.map((x, i) => (
            <Reveal key={x.slug} delay={i * 0.12}>
              <Link to={`/tie/${x.slug}`} className="group flex flex-col items-center text-center">
                <div className="relative mb-[22px] grid aspect-[4/5] w-full place-items-center overflow-hidden border border-gold/20 bg-[radial-gradient(circle_at_50%_40%,rgb(201_162_122/0.16),transparent_65%)] transition-colors duration-500 group-hover:border-gold">
                  <span className="absolute start-[22px] top-[18px] z-1 font-serif text-[1.6rem] italic text-gold-deep ar:not-italic">0{i + 1}</span>
                  <OfferBadge tie={x} className="absolute end-[22px] top-[22px] z-1" />
                  <TieVisual
                    tie={x}
                    alt={L(x, 'name')}
                    artClass="h-[82%] w-auto transition-transform duration-1000 ease-lux group-hover:-translate-y-2.5 group-hover:-rotate-4 group-hover:scale-104"
                    photoClass="h-full w-full object-cover transition-transform duration-1000 ease-lux group-hover:scale-106"
                    sizes="(min-width: 768px) 400px, 360px"
                  />
                </div>
                <h3 className="mb-1 font-serif text-[1.6rem] font-normal">{L(x, 'name')}</h3>
                <span className="flex items-center gap-3 text-[0.8rem] tracking-[0.25em] text-gold-light">
                  {x.compareAt && <s className="opacity-55">{formatPrice(x.compareAt)}</s>}
                  {formatPrice(x.price)}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- The details (fabric and patterns) ---------- */
export function Experience() {
  const { t } = useLang()
  const icons = [Sparkles, Palette, Truck]

  return (
    <section className="scroll-mt-10 overflow-hidden bg-cream py-[90px] md:py-[130px]" id="experience">
      <div className={cx(container, 'grid items-center gap-11 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20')}>
        <div className="-mx-4 sm:mx-0">
          <TearVideo label={t('detailsAlt')} />
        </div>
        <div>
          <Reveal>
            <span className={cx(eyebrow, 'text-gold-deep')}>{t('boxEyebrow')}</span>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className={sectionTitle}>{t('boxTitle')}</h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mb-[30px] text-[1.08rem] text-muted">{t('boxText')}</p>
          </Reveal>
          <div className="grid grid-cols-1 gap-[18px] border-t border-line pt-7 md:grid-cols-3">
            {t('features').map(([title, text], i) => {
              const Icon = icons[i]
              return (
                <Reveal key={title} delay={0.25 + i * 0.1} className="flex flex-col gap-1.5 text-burgundy">
                  <Icon size={22} strokeWidth={1.2} />
                  <strong className="mt-1.5 font-serif text-[1.2rem] font-medium text-ink">{title}</strong>
                  <span className="text-[0.85rem] text-muted">{text}</span>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Banner crest ---------- */
/* Large BM crest: metallic gold monogram inside fine rings, with a slow light sweep */
function BannerCrest() {
  return (
    <div className="relative mb-2 h-[150px] w-[150px] sm:h-[200px] sm:w-[200px]" aria-hidden="true">
      <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgb(230_207_166/0.35),transparent_70%)] blur-xl" />
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full text-gold/60"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="1 6" strokeLinecap="round" />
      </motion.svg>
      <svg viewBox="0 0 200 200" className="latin absolute inset-0 h-full w-full drop-shadow-[0_6px_18px_rgba(0,0,0,0.6)]">
        <defs>
          <linearGradient id="crest-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f8e7c4" />
            <stop offset="0.45" stopColor="#d9b88a" />
            <stop offset="0.55" stopColor="#a87d4a" />
            <stop offset="1" stopColor="#e6cfa6" />
          </linearGradient>
          <linearGradient id="crest-sheen" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
            <animateTransform attributeName="gradientTransform" type="translate" values="-1.2 0; 1.2 0; 1.2 0" keyTimes="0; 0.4; 1" dur="6s" repeatCount="indefinite" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="86" fill="none" stroke="url(#crest-gold)" strokeWidth="1.4" />
        <circle cx="100" cy="100" r="80" fill="none" stroke="url(#crest-gold)" strokeWidth="0.5" opacity="0.8" />
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M100 9 l4 5 -4 5 -4 -5 Z" fill="url(#crest-gold)" transform={`rotate(${a} 100 100)`} />
        ))}
        {[45, 135, 225, 315].map((a) => (
          <circle key={a} cx="100" cy="14" r="1.3" fill="#e6cfa6" transform={`rotate(${a} 100 100)`} />
        ))}
        <g fontFamily="Cinzel, 'Cormorant Garamond', serif" fontSize="78" textAnchor="middle" letterSpacing="-18">
          <text x="91" y="121" fill="url(#crest-gold)">BM</text>
          <text x="91" y="121" fill="url(#crest-sheen)" style={{ mixBlendMode: 'overlay' }}>BM</text>
        </g>
        <path d="M70 140 h22 l8 -4 8 4 h22" fill="none" stroke="url(#crest-gold)" strokeWidth="0.8" />
        <path d="M100 133 l3 3 -3 3 -3 -3 Z" fill="#e6cfa6" />
      </svg>
    </div>
  )
}

/* ---------- Banner ---------- */
export function Banner() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-15%', '15%'])
  return (
    <section className="relative grid h-[80vh] min-h-[480px] place-items-center overflow-hidden text-center text-cream" ref={ref}>
      {/* designed backdrop: burgundy depth, gold glow, a faint twill like a woven tie, grain */}
      <div className="absolute inset-0 bg-[#120407]" />
      <motion.div
        className="absolute inset-x-0 -inset-y-[15%]"
        style={{
          y,
          background:
            'radial-gradient(ellipse 70% 55% at 50% 48%, rgb(122 26 42 / 0.85), transparent 70%), radial-gradient(ellipse 45% 30% at 50% 40%, rgb(201 162 122 / 0.22), transparent 70%), radial-gradient(ellipse 60% 40% at 85% 100%, rgb(90 18 30 / 0.7), transparent 70%), radial-gradient(ellipse 50% 40% at 10% 0%, rgb(90 18 30 / 0.55), transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgb(232 205 160) 0 1px, transparent 1px 7px)' }}
      />
      <div className="bg-grain pointer-events-none absolute inset-0 opacity-7" />
      <div className="absolute inset-0 bg-linear-to-b from-[rgb(20_5_8/0.75)] via-transparent to-[rgb(20_5_8/0.75)]" />
      <Reveal className="relative flex flex-col items-center gap-3 px-4">
        <BannerCrest />
        <h2 className="font-caps text-[clamp(1.8rem,5vw,3.8rem)] font-normal tracking-[0.14em] text-gold-light ar:font-serif">{t('motto')}.</h2>
        <p className="text-[0.76rem] uppercase tracking-[0.5em] opacity-80 ar:text-base">{t('bannerSub')}</p>
      </Reveal>
    </section>
  )
}

/* ---------- How to order ---------- */
export function HowToOrder() {
  const { t } = useLang()
  const icons = [Sparkles, MessageCircle, Gift]
  return (
    <section className="scroll-mt-10 bg-paper py-[90px] md:py-[130px]" id="order">
      <div className={container}>
        <Reveal className={sectionHead}>
          <span className={cx(eyebrow, 'text-gold-deep')}>{t('ordering')}</span>
          <h2 className={sectionTitle}>{t('orderTitle')}</h2>
        </Reveal>
        <div className="grid gap-[26px] md:grid-cols-3">
          {t('steps').map(([title, text], i) => {
            const Icon = icons[i]
            return (
              <Reveal
                key={title}
                delay={i * 0.12}
                className="relative border border-line bg-white px-[34px] py-11 text-burgundy transition-[translate,box-shadow] duration-500 ease-lux hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgba(74,12,24,0.35)]"
              >
                <span className="absolute end-[26px] top-[22px] font-serif text-[2.6rem] italic leading-none text-cream-2 ar:not-italic">{String(i + 1).padStart(2, '0')}</span>
                <Icon size={26} strokeWidth={1.1} />
                <h3 className="mb-2 mt-5 font-serif text-[1.6rem] font-medium text-ink">{title}</h3>
                <p className="text-muted">{text}</p>
              </Reveal>
            )
          })}
        </div>
        <Reveal className="mt-[54px] flex flex-wrap justify-center gap-3.5" delay={0.2}>
          <a className={btn.burgundy} href={whatsappLink(t('hello'))} target="_blank" rel="noreferrer">
            <WhatsAppIcon /> {t('chatWhatsapp')}
          </a>
          <a className={btn.outline} href={instagramDmLink()} target="_blank" rel="noreferrer">
            <InstagramIcon /> {t('dmInstagram')}
          </a>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */
const footLink = 'flex items-center gap-2.5 opacity-80 transition hover:text-gold-light hover:opacity-100'

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="bg-burgundy-night pb-[30px] pt-[90px] text-cream" id="contact">
      <div className={cx(container, 'flex flex-wrap justify-between gap-[50px] border-b border-gold/20 pb-[60px]')}>
        <div className="flex flex-col">
          <span className="latin font-caps text-[2.4rem] leading-none tracking-[0.2em] text-gold-light">{site.brand.toUpperCase()}</span>
          <span className="mt-2.5 text-[0.62rem] uppercase tracking-[0.6em] opacity-70 ar:text-[0.8rem]">{t('subtitle')}</span>
          <p className="mt-[26px] font-serif text-[1.3rem] italic text-cream/70 ar:not-italic">{t('tagline')}</p>
        </div>
        <div className="flex flex-wrap gap-[50px] md:gap-20">
          <div className="flex flex-col gap-3">
            <h4 className="mb-1.5 text-[0.66rem] font-normal uppercase tracking-[0.32em] text-gold ar:text-[0.85rem]">{t('follow')}</h4>
            <a className={footLink} href={instagramLink()} target="_blank" rel="noreferrer">
              <InstagramIcon size={16} /> <bdi dir="ltr">@{site.contact.instagram}</bdi>
            </a>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="mb-1.5 text-[0.66rem] font-normal uppercase tracking-[0.32em] text-gold ar:text-[0.85rem]">{t('contact')}</h4>
            <a className={footLink} href={whatsappLink(t('hello'))} target="_blank" rel="noreferrer">
              <WhatsAppIcon size={16} /> <bdi dir="ltr">{site.contact.whatsappDisplay}</bdi>
            </a>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="mb-1.5 text-[0.66rem] font-normal uppercase tracking-[0.32em] text-gold ar:text-[0.85rem]">{t('footHelp')}</h4>
            <Link className={footLink} to="/" state={{ scrollTo: 'order' }}>
              {t('howToOrder')}
            </Link>
            <Link className={footLink} to="/faq">
              {t('faqTitle')}
            </Link>
            <Link className={footLink} to="/privacy">
              {t('privacyTitle')}
            </Link>
          </div>
        </div>
      </div>
      <div className={cx(container, 'flex flex-wrap justify-between gap-2.5 pt-[26px] text-[0.72rem] uppercase tracking-[0.16em] opacity-60')}>
        <span>
          © {new Date().getFullYear()} {site.brand}. {t('rights')}
        </span>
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
      className="group fixed bottom-4 right-4 z-250 grid h-[54px] w-[54px] place-items-center rounded-full bg-wa text-white shadow-[0_14px_30px_-6px_rgba(37,211,102,0.55),0_6px_14px_rgba(0,0,0,0.2)] md:bottom-[22px] md:right-[22px] md:h-[60px] md:w-[60px]"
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
      <span className="absolute inset-0 animate-wa-pulse rounded-full bg-wa" />
      <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 hidden -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-md bg-burgundy-night px-3.5 py-2 text-[0.78rem] tracking-[0.06em] text-cream opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
        {t('floatChat')}
      </span>
      <span className="relative z-1">
        <WhatsAppIcon size={28} />
      </span>
    </motion.a>
  )
}
