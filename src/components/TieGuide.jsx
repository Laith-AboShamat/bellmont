import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Clock, Pause, Play, Shirt, Sparkles } from 'lucide-react'
import guide from '../data/guide.json'
import { useLang } from '../i18n'
import { track } from '../analytics'
import Reveal from './Reveal'
import { container, cx, eyebrow, sectionHead } from '../ui'

const STEP_MS = 4500

/** Turns a YouTube / Instagram / video-file link into something playable. */
function media(url) {
  if (!url) return null
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/)
  if (yt) return { type: 'iframe', src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1`, tall: url.includes('/shorts/') }
  const ig = url.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/)
  if (ig) return { type: 'iframe', src: `https://www.instagram.com/reel/${ig[1]}/embed`, tall: true }
  return { type: 'video', src: url, tall: false }
}

function Level({ n }) {
  return (
    <span className="inline-flex gap-1" aria-hidden>
      {[1, 2, 3].map((i) => (
        <i key={i} className={cx('h-1.5 w-1.5 rounded-full', i <= n ? 'bg-gold' : 'bg-gold/25')} />
      ))}
    </span>
  )
}

export default function TieGuide() {
  const { t, L, lang } = useLang()
  const [active, setActive] = useState(guide.knots[0].id)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const knot = guide.knots.find((k) => k.id === active)
  const steps = (lang === 'ar' && knot.steps_ar) || knot.steps
  const video = media(knot.video)

  const choose = (id) => {
    setActive(id)
    setStep(0)
    setPlaying(false)
    track('tie_guide', { knot: id })
  }

  // step-by-step player (used while a knot has no video)
  useEffect(() => {
    if (!playing) return
    const tm = setTimeout(() => {
      if (step >= steps.length - 1) setPlaying(false)
      else setStep(step + 1)
    }, STEP_MS)
    return () => clearTimeout(tm)
  }, [playing, step, steps.length])

  const play = () => {
    if (step >= steps.length - 1) setStep(0)
    setPlaying((p) => !p)
  }

  return (
    <section id="guide" className="relative scroll-mt-10 overflow-hidden bg-burgundy-night py-[90px] text-cream md:py-[130px]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(107_20_36/0.55),transparent_65%)]" />
      <div className={cx(container, 'relative')}>
        <Reveal className={sectionHead}>
          <span className={cx(eyebrow, 'text-gold')}>{t('guideEyebrow')}</span>
          <h2 className="mt-4 font-serif text-[clamp(2.2rem,5vw,3.6rem)] font-normal leading-[1.05] text-cream ar:leading-[1.3]">{t('guideTitle')}</h2>
          <p className="mt-4 text-cream/65">{t('guideLead')}</p>
        </Reveal>

        {/* knot tabs */}
        <div className="no-scrollbar -mx-4 mb-10 flex gap-2 overflow-x-auto px-4 md:mx-0 md:justify-center md:px-0">
          {guide.knots.map((k) => (
            <button
              key={k.id}
              onClick={() => choose(k.id)}
              className={cx(
                'relative flex shrink-0 flex-col items-center gap-2 border px-5 py-3.5 transition-colors',
                k.id === active ? 'border-gold text-gold-light' : 'border-cream/15 text-cream/70 hover:border-cream/40 hover:text-cream',
              )}
            >
              <span className="font-serif text-[1.15rem]">{L(k, 'name')}</span>
              <Level n={k.level} />
            </button>
          ))}
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          {/* media */}
          <div className="relative overflow-hidden border border-gold/30 bg-black/30">
            {video ? (
              video.type === 'iframe' ? (
                <iframe
                  key={video.src}
                  src={video.src}
                  title={L(knot, 'name')}
                  className={cx('block w-full', video.tall ? 'mx-auto aspect-[9/16] max-h-[640px]' : 'aspect-video')}
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <video key={video.src} src={video.src} controls playsInline preload="metadata" className="block aspect-video w-full bg-black" />
              )
            ) : (
              <div className="relative flex aspect-[4/5] flex-col justify-between p-7 sm:aspect-[16/11] md:p-10">
                <div className="flex items-center justify-between text-[0.66rem] uppercase tracking-[0.3em] text-gold ar:text-[0.85rem]">
                  <span>{t('guideStep')} {step + 1} / {steps.length}</span>
                  <span className="text-cream/45">{t('guideVideoSoon')}</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${active}-${step}-${lang}`}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col gap-5"
                  >
                    <span className="latin font-caps text-[clamp(4.5rem,12vw,8rem)] leading-none text-gold/90">{String(step + 1).padStart(2, '0')}</span>
                    <p className="max-w-[520px] font-serif text-[clamp(1.35rem,2.6vw,1.9rem)] leading-snug text-cream">{steps[step]}</p>
                  </motion.div>
                </AnimatePresence>
                <div className="flex flex-col gap-4">
                  <div className="flex gap-1.5">
                    {steps.map((_, i) => (
                      <button key={i} onClick={() => setStep(i)} className="h-1 flex-1 overflow-hidden bg-cream/15" aria-label={`${t('guideStep')} ${i + 1}`}>
                        <motion.i
                          className="block h-full bg-gold"
                          initial={false}
                          animate={{ width: i < step ? '100%' : i === step ? (playing ? '100%' : '35%') : '0%' }}
                          transition={{ duration: i === step && playing ? STEP_MS / 1000 : 0.3, ease: 'linear' }}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="grid h-11 w-11 place-items-center border border-cream/20 hover:border-gold disabled:opacity-30" disabled={step === 0} onClick={() => setStep(step - 1)} aria-label={t('guidePrev')}>
                      <ChevronLeft size={18} className="rtl:-scale-x-100" />
                    </button>
                    <button className="flex h-11 flex-1 items-center justify-center gap-2 bg-gold text-[0.72rem] uppercase tracking-[0.25em] text-burgundy-night hover:bg-gold-light ar:text-[0.9rem]" onClick={play}>
                      {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? t('guidePause') : t('guidePlay')}
                    </button>
                    <button className="grid h-11 w-11 place-items-center border border-cream/20 hover:border-gold disabled:opacity-30" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)} aria-label={t('guideNext')}>
                      <ChevronRight size={18} className="rtl:-scale-x-100" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* details */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h3 className="font-serif text-[2.4rem] font-normal leading-tight text-gold-light">{L(knot, 'name')}</h3>
              <p className="text-cream/70">{L(knot, 'description')}</p>
            </div>
            <dl className="grid grid-cols-1 gap-3 border-y border-cream/12 py-5 text-[0.9rem] sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <Level n={knot.level} />
                <span className="text-cream/80">{t('guideLevels')[knot.level - 1]}</span>
              </div>
              <div className="flex items-center gap-3 text-cream/80">
                <Clock size={15} className="text-gold" /> {L(knot, 'time')}
              </div>
              <div className="flex items-start gap-3 text-cream/80 sm:col-span-2">
                <Sparkles size={15} className="mt-1 shrink-0 text-gold" /> {L(knot, 'occasion')}
              </div>
              <div className="flex items-start gap-3 text-cream/80 sm:col-span-2">
                <Shirt size={15} className="mt-1 shrink-0 text-gold" /> {L(knot, 'collar')}
              </div>
            </dl>
            <ol className="flex flex-col">
              {steps.map((s, i) => (
                <li key={i}>
                  <button
                    onClick={() => {
                      setStep(i)
                      setPlaying(false)
                    }}
                    className={cx(
                      'grid w-full grid-cols-[34px_1fr] gap-3 border-b border-cream/8 py-3 text-start transition-colors',
                      !video && i === step ? 'text-cream' : 'text-cream/55 hover:text-cream/85',
                    )}
                  >
                    <span className={cx('latin font-caps text-[0.95rem]', !video && i === step ? 'text-gold' : 'text-gold/50')}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="text-[0.93rem] leading-relaxed">{s}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* golden rules */}
        <div className="mt-20 grid gap-px bg-cream/10 sm:grid-cols-2 lg:grid-cols-4">
          {guide.rules.map((r, i) => (
            <Reveal key={r.title} delay={i * 0.08} className="flex flex-col gap-2.5 bg-burgundy-night p-7">
              <span className="latin font-caps text-[0.8rem] tracking-[0.3em] text-gold">{`0${i + 1}`}</span>
              <h4 className="font-serif text-[1.35rem] text-gold-light">{L(r, 'title')}</h4>
              <p className="text-[0.9rem] text-cream/60">{L(r, 'text')}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
