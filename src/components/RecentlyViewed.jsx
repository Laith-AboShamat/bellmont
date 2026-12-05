import { useCallback, useState } from 'react'
import TieCard from './TieCard'
import QuickView from './QuickView'
import { useWishlist } from '../context/WishlistContext'
import { useLang } from '../i18n'
import { container, cx, eyebrow, sectionTitle } from '../ui'

/** Row of the ties this visitor looked at last (kept on their device). */
export default function RecentlyViewed({ exclude, embedded = false }) {
  const { recent, clearRecent } = useWishlist()
  const { t } = useLang()
  const [quick, setQuick] = useState(null)
  const closeQuick = useCallback(() => setQuick(null), [])
  const list = recent.filter((x) => x.slug !== exclude).slice(0, 4)
  if (!list.length) return null

  return (
    <section className={cx(embedded ? 'mt-[110px]' : 'bg-cream py-[80px] md:py-[100px]')}>
      <div className={embedded ? '' : container}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className={cx(eyebrow, 'text-gold-deep')}>{t('recentEyebrow')}</span>
            <h2 className={sectionTitle}>{t('recentTitle')}</h2>
          </div>
          <button className="text-[0.7rem] uppercase tracking-[0.22em] text-muted underline-offset-4 hover:text-burgundy hover:underline ar:text-[0.85rem]" onClick={clearRecent}>
            {t('clearHistory')}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-[26px] xl:grid-cols-4">
          {list.map((x, i) => (
            <TieCard key={x.slug} tie={x} index={i} onQuickView={setQuick} />
          ))}
        </div>
      </div>
      <QuickView tie={quick} onClose={closeQuick} />
    </section>
  )
}
