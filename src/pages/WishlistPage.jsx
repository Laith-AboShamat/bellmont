import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, Heart, Share2, ShoppingBag } from 'lucide-react'
import TieCard from '../components/TieCard'
import QuickView from '../components/QuickView'
import { WhatsAppIcon } from '../components/Icons'
import { useWishlist } from '../context/WishlistContext'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { copyText, findTie, formatPrice } from '../lib'
import { btn, container, cx, eyebrow, sectionTitle } from '../ui'

const grid = 'grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-[26px] md:gap-y-11 xl:grid-cols-4'

export default function WishlistPage() {
  const { wishlist, saved, addMany, clear } = useWishlist()
  const { add } = useBag()
  const { t } = useLang()
  const [params, setParams] = useSearchParams()
  const [quick, setQuick] = useState(null)
  const [copied, setCopied] = useState(false)
  const closeQuick = useCallback(() => setQuick(null), [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // a wishlist someone shared with this visitor: /wishlist?ties=slug-a,slug-b
  const shared = useMemo(
    () => (params.get('ties') || '').split(',').map((s) => findTie(s.trim())).filter(Boolean),
    [params],
  )
  const sharedNew = shared.filter((x) => !saved.includes(x.slug))

  const shareUrl = `${window.location.origin}/wishlist?ties=${saved.join(',')}`
  const shareText = `${t('wishShareText')}\n${shareUrl}`
  const total = wishlist.reduce((s, x) => s + x.price, 0)

  const addAll = (list) => list.forEach((x, i) => setTimeout(() => add(x.slug), i * 40))

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Bellmont', text: t('wishShareText'), url: shareUrl })
        return
      } catch {
        /* cancelled → fall back to copying */
      }
    }
    if (await copyText(shareUrl)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <main className="min-h-[80vh] pb-[100px] pt-[130px]">
      <div className={container}>
        {shared.length > 0 && (
          <section className="mb-20 border border-gold/40 bg-cream p-6 md:p-10">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <span className={cx(eyebrow, 'text-gold-deep')}>{t('wishSharedEyebrow')}</span>
                <h1 className={sectionTitle}>{t('wishSharedTitle')}</h1>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {sharedNew.length > 0 && (
                  <button className={btn.outline} onClick={() => addMany(sharedNew.map((x) => x.slug))}>
                    <Heart size={16} strokeWidth={1.5} /> {t('wishSaveShared')}
                  </button>
                )}
                <button className={btn.burgundy} onClick={() => addAll(shared)}>
                  <ShoppingBag size={16} strokeWidth={1.5} /> {t('wishAddAll')}
                </button>
              </div>
            </div>
            <div className={grid}>
              {shared.map((x, i) => (
                <TieCard key={x.slug} tie={x} index={i} onQuickView={setQuick} />
              ))}
            </div>
            <button className="mt-8 text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-burgundy ar:text-[0.85rem]" onClick={() => setParams({})}>
              {t('close')}
            </button>
          </section>
        )}

        <div className="mb-11 flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-2">
            <span className={cx(eyebrow, 'text-gold-deep')}>{t('wishEyebrow')}</span>
            <h1 className={sectionTitle}>{t('wishTitle')}</h1>
            {wishlist.length > 0 && (
              <p className="text-muted">
                {wishlist.length} {t('wishCount')} · {formatPrice(total)}
              </p>
            )}
          </div>
          {wishlist.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              <button className={btn.burgundy} onClick={() => addAll(wishlist)}>
                <ShoppingBag size={16} strokeWidth={1.5} /> {t('wishAddAll')}
              </button>
              <button className={btn.outline} onClick={share}>
                {copied ? <Check size={16} /> : <Share2 size={16} strokeWidth={1.5} />} {copied ? t('linkCopied') : t('wishShare')}
              </button>
              <a className={btn.outline} href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer" aria-label={t('wishShareWa')}>
                <WhatsAppIcon />
              </a>
            </div>
          )}
        </div>

        {wishlist.length ? (
          <>
            <div className={grid}>
              {wishlist.map((x, i) => (
                <TieCard key={x.slug} tie={x} index={i} onQuickView={setQuick} />
              ))}
            </div>
            <button className="mt-12 text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-burgundy ar:text-[0.85rem]" onClick={clear}>
              {t('wishClear')}
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-5 border border-dashed border-line px-6 py-20 text-center">
            <Heart size={34} strokeWidth={1} className="text-gold" />
            <p className="max-w-[420px] text-muted">{t('wishEmpty')}</p>
            <Link to="/" state={{ scrollTo: 'catalog' }} className={btn.outline}>
              {t('browse')}
            </Link>
          </div>
        )}
      </div>
      <QuickView tie={quick} onClose={closeQuick} />
    </main>
  )
}
