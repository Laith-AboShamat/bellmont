import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import TieVisual from '../components/TieVisual'
import TieCard from '../components/TieCard'
import QuickView from '../components/QuickView'
import HeartButton from '../components/HeartButton'
import RecentlyViewed from '../components/RecentlyViewed'
import { useWishlist } from '../context/WishlistContext'
import { gaItem, track } from '../analytics'
import { InstagramIcon, WhatsAppIcon } from '../components/Icons'
import { OfferBadge } from '../components/Offer'
import { findCollection, findColor, findPattern, findTie, styleList, formatPrice, instagramDmLink, tieOrderLine, ties, whatsappLink } from '../lib'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import guide from '../data/guide.json'
import { Specs, btn, container, cx, eyebrow, sectionTitle } from '../ui'

export default function ProductPage() {
  const { slug } = useParams()
  const tie = findTie(slug)
  const { add } = useBag()
  const { viewed } = useWishlist()
  const { t, L, isAr } = useLang()
  const [img, setImg] = useState(0)
  const [quick, setQuick] = useState(null)
  const closeQuick = useCallback(() => setQuick(null), [])

  useEffect(() => {
    window.scrollTo(0, 0)
    setImg(0)
  }, [slug])

  // remember for "Recently viewed" — after a short look, so quick bounces don't count
  useEffect(() => {
    const tie = findTie(slug)
    if (!tie) return
    track('view_item', { currency: 'ILS', value: tie.price, items: [gaItem(tie)] })
    const tm = setTimeout(() => viewed(slug), 1200)
    return () => clearTimeout(tm)
  }, [slug]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!tie) {
    return (
      <div className={cx(container, 'flex min-h-[80vh] flex-col items-center justify-center gap-5 pt-[130px] text-center')}>
        <h1 className={sectionTitle}>{t('notFound')}</h1>
        <Link to="/" className={btn.outline}>
          {t('back')}
        </Link>
      </div>
    )
  }

  const collection = findCollection(tie.collection)
  const color = findColor(tie.color)
  const closeness = (x) => (x.color === tie.color) * 3 + (x.pattern === tie.pattern) * 2 + (x.collection === tie.collection)
  const related = ties
    .filter((x) => x.slug !== tie.slug && closeness(x) > 0)
    .sort((a, b) => closeness(b) - closeness(a))
    .slice(0, 4)
  const names = (kind, ids) => styleList(kind, ids).map((x) => L(x, 'name')).join(isAr ? '، ' : ', ')
  const knot = guide.knots.find((k) => k.id === tie.style?.knot)
  const gallery = tie.images.length ? tie.images : [null]
  const name = L(tie, 'name')

  return (
    <main className="min-h-[80vh] pb-[100px] pt-[130px]">
      <div className={container}>
        <Link
          to="/"
          state={{ scrollTo: 'catalog', tie: tie.slug }}
          className="mb-[30px] inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.25em] text-muted transition-colors hover:text-burgundy ar:text-[0.85rem]"
        >
          <ArrowLeft size={16} strokeWidth={1.3} className="rtl:-scale-x-100" /> {t('back')}
        </Link>

        <div className="grid items-start gap-11 lg:grid-cols-2 lg:gap-[70px]">
          <div className="lg:sticky lg:top-[100px]">
            <div className="relative aspect-[4/5] overflow-hidden bg-[radial-gradient(circle_at_50%_35%,#fff,var(--color-cream)_50%,var(--color-cream-2))]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slug + img}
                  className="absolute inset-0 grid place-items-center"
                  initial={{ opacity: 0, y: -60, rotate: -6 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  exit={{ opacity: 0, y: 40 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  <TieVisual tie={tie} index={img} alt={name} artClass="h-[88%] w-auto" sizes="(min-width: 1024px) 590px, 100vw" />
                </motion.div>
              </AnimatePresence>
            </div>
            {gallery.length > 1 && (
              <div className="mt-3 flex gap-2.5">
                {gallery.map((_, i) => (
                  <button
                    key={i}
                    className={cx('grid aspect-[4/5] w-[74px] place-items-center overflow-hidden border bg-cream', img === i ? 'border-burgundy' : 'border-transparent')}
                    onClick={() => setImg(i)}
                  >
                    <TieVisual tie={tie} index={i} alt={`${name} ${i + 1}`} artClass="h-[85%] w-auto" sizes="74px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15 }}>
            <span className={cx(eyebrow, 'text-gold-deep')}>{L(collection, 'name')}</span>
            <h1 className="mb-3.5 mt-3 font-serif text-[clamp(2.4rem,4.5vw,3.8rem)] font-normal leading-[1.02] text-burgundy-deep ar:leading-[1.3]">{name}</h1>
            <div className="mb-5 flex gap-3.5 text-[1.4rem] text-burgundy">
              {tie.compareAt && <s className="text-muted">{formatPrice(tie.compareAt)}</s>}
              {formatPrice(tie.price)}
                <OfferBadge tie={tie} className="self-center" />
            </div>
            <p className="mb-6 text-[1.1rem] text-muted">{L(tie, 'description')}</p>

            <Specs
              large
              items={[
                [t('material'), L(tie, 'material')],
                [t('colour'), <><i className="inline-block h-3 w-3 rounded-full shadow-[0_0_0_1px_var(--color-line)]" style={{ background: color?.hex }} />{L(color, 'name')}</>],
                [t('pattern'), L(findPattern(tie.pattern), 'name')],
                [t('width'), L(tie, 'width')],
                [t('length'), L(tie, 'length')],
                [t('reference'), tie.id],
              ]}
            />

            {tie.style && (
              <div className="mt-[22px]">
                <h2 className="mb-3 font-serif text-[1.5rem] text-burgundy-deep">{t('howToWear')}</h2>
                <Specs
                  large
                  items={[
                    [t('suits'), names('suits', tie.style.suits)],
                    [t('shirts'), names('shirts', tie.style.shirts)],
                    [t('occasion'), names('occasions', tie.style.occasions)],
                    [t('season'), names('seasons', [tie.style.season])],
                    [
                      t('knot'),
                      knot && (
                        <Link to="/" state={{ scrollTo: 'guide' }} className="underline decoration-gold underline-offset-4 hover:text-burgundy">
                          {L(knot, 'name')}
                        </Link>
                      ),
                    ],
                  ]}
                />
              </div>
            )}

            <div className="mt-[26px] flex flex-wrap gap-2.5">
              <button className={btn.burgundy} onClick={() => add(tie.slug)}>
                {t('addToOrder')}
              </button>
              <HeartButton slug={tie.slug} variant="inline" />
              <a className={btn.outline} href={whatsappLink(`${t('orderIntro')}\n${tieOrderLine(tie, 1, L)}`)} target="_blank" rel="noreferrer">
                <WhatsAppIcon /> {t('orderWhatsapp')}
              </a>
              <a className={btn.ghostDark} href={instagramDmLink()} target="_blank" rel="noreferrer">
                <InstagramIcon /> {t('askInstagram')}
              </a>
            </div>

            <ul className="mt-[30px] flex flex-col gap-2.5">
              {t('perks').map((p) => (
                <li key={p} className="relative ps-[26px] text-muted before:absolute before:start-0 before:top-[3px] before:text-[0.8rem] before:text-gold before:content-['✦']">
                  {p}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {related.length > 0 && (
          <section className="mt-[120px]">
            <h2 className={cx(sectionTitle, 'mb-11 text-center')}>{t('related')}</h2>
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-[26px] md:gap-y-11 xl:grid-cols-4">
              {related.map((x, i) => (
                <TieCard key={x.slug} tie={x} index={i} onQuickView={setQuick} />
              ))}
            </div>
          </section>
        )}
        <RecentlyViewed exclude={tie.slug} embedded />
      </div>
      <QuickView tie={quick} onClose={closeQuick} />
    </main>
  )
}
