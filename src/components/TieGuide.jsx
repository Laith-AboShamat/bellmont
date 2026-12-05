import { useState } from 'react'
import { Clock, PlayCircle, Shirt, Sparkles } from 'lucide-react'
import guide from '../data/guide.json'
import { useLang } from '../i18n'
import { track } from '../analytics'
import Reveal from './Reveal'
import { container, cx, eyebrow, sectionHead } from '../ui'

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
  const { t, L } = useLang()
  const [active, setActive] = useState(guide.knots[0].id)
  const knot = guide.knots.find((k) => k.id === active)
  const video = media(knot.video)

  const choose = (id) => {
    setActive(id)
    track('tie_guide', { knot: id })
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

        <div className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          {/* video */}
          <div className="relative overflow-hidden border border-gold/30 bg-black/40">
            {video?.type === 'iframe' ? (
              <iframe
                key={video.src}
                src={video.src}
                title={L(knot, 'name')}
                className={cx('block w-full', video.tall ? 'mx-auto aspect-[9/16] max-h-[640px]' : 'aspect-video')}
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            ) : video ? (
              <video key={video.src} src={video.src} controls playsInline preload="metadata" className="block aspect-video w-full bg-black" />
            ) : (
              <div className="grid aspect-video place-items-center text-cream/40">
                <PlayCircle size={56} strokeWidth={1} />
              </div>
            )}
          </div>

          {/* details */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h3 className="font-serif text-[2.4rem] font-normal leading-tight text-gold-light">{L(knot, 'name')}</h3>
              <p className="text-cream/70">{L(knot, 'description')}</p>
            </div>
            <dl className="flex flex-col gap-3.5 border-t border-cream/12 pt-5 text-[0.92rem]">
              <div className="flex items-center gap-3">
                <Level n={knot.level} />
                <span className="text-cream/80">{t('guideLevels')[knot.level - 1]}</span>
              </div>
              <div className="flex items-center gap-3 text-cream/80">
                <Clock size={15} className="text-gold" /> {L(knot, 'time')}
              </div>
              <div className="flex items-start gap-3 text-cream/80">
                <Sparkles size={15} className="mt-1 shrink-0 text-gold" /> {L(knot, 'occasion')}
              </div>
              <div className="flex items-start gap-3 text-cream/80">
                <Shirt size={15} className="mt-1 shrink-0 text-gold" /> {L(knot, 'collar')}
              </div>
            </dl>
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
