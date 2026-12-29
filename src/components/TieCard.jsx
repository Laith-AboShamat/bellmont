import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Eye, Plus } from 'lucide-react'
import TieVisual from './TieVisual'
import HeartButton from './HeartButton'
import { OfferBadge } from './Offer'
import { findCollection, formatPrice } from '../lib'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { cx, tagStyles } from '../ui'

const actionBtn =
  'flex items-center justify-center gap-1.5 whitespace-nowrap bg-cream px-1 md:bg-paper/95 py-[9px] text-[0.56rem] uppercase tracking-[0.1em] text-burgundy-deep backdrop-blur-sm transition-colors hover:bg-burgundy hover:text-cream disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-paper/95 disabled:hover:text-burgundy-deep md:py-[11px] md:text-[0.64rem] md:tracking-[0.16em] ar:text-[0.75rem]'

export default function TieCard({ tie, onQuickView, index = 0, id }) {
  const { add } = useBag()
  const { t, L } = useLang()
  const tag = tie.tags?.[0]
  const name = L(tie, 'name')

  return (
    <motion.article
      layout
      id={id}
      className="group flex flex-col"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* phones: buttons sit under the photo; larger screens: they slide up over it on hover */}
      <div className="relative overflow-hidden">
        <div className="relative aspect-[4/5] overflow-hidden bg-linear-160 from-cream to-cream-2 before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_50%_35%,rgb(255_255_255/0.8),transparent_60%)]">
          <OfferBadge tie={tie} className="absolute start-2.5 top-2.5 z-2 md:start-3.5 md:top-3.5" />
          {tag && !tie.discount && (
            <span className={cx('absolute start-3.5 top-3.5 z-2 px-2.5 py-1.5 text-[0.6rem] uppercase tracking-[0.25em] ar:text-[0.75rem]', tagStyles[tag])}>
              {t('tags')[tag] ?? tag}
            </span>
          )}
          <HeartButton slug={tie.slug} className="absolute end-2.5 top-2.5 z-3 md:end-3 md:top-3" />
          <Link
            to={`/tie/${tie.slug}`}
            className="absolute inset-0 grid place-items-center"
            aria-label={name}
          >
            <TieVisual
              tie={tie}
              alt={name}
              artClass="h-[86%] w-auto transition-transform duration-900 ease-lux group-hover:-translate-y-2 group-hover:-rotate-5 group-hover:scale-105"
              photoClass="h-full w-full object-cover transition-transform duration-1200 ease-lux group-hover:scale-106"
            />
          </Link>
        </div>
        <div className="z-2 mt-1 grid grid-cols-2 gap-1 transition-transform duration-600 ease-lux md:absolute md:mt-0 md:inset-x-3 md:bottom-3 md:translate-y-[calc(100%+14px)] md:gap-1.5 md:group-focus-within:translate-y-0 md:group-hover:translate-y-0">
          <button className={actionBtn} onClick={() => onQuickView(tie)} aria-label={`${t('quickView')} — ${name}`}>
            <Eye size={16} strokeWidth={1.4} className="hidden md:block" /> {t('quickView')}
          </button>
          <button className={actionBtn} onClick={() => add(tie.slug)} aria-label={`${t('add')} — ${name}`}>
            <Plus size={16} strokeWidth={1.4} className="hidden md:block" /> {t('add')}
          </button>
        </div>
      </div>
      <Link to={`/tie/${tie.slug}`} className="flex flex-col gap-0.5 pt-4">
        <span className="text-[0.62rem] uppercase tracking-[0.28em] text-gold-deep ar:text-[0.85rem]">{L(findCollection(tie.collection), 'name')}</span>
        <h3 className="my-0.5 font-serif text-[1.35rem] font-medium text-ink">{name}</h3>
        <div className="flex gap-2.5 text-[0.9rem] tracking-[0.05em] text-burgundy">
          {tie.compareAt && <s className="text-muted">{formatPrice(tie.compareAt)}</s>}
          <span>{formatPrice(tie.price)}</span>
          <span className="ms-auto text-[0.75rem] tracking-[0.12em] text-muted">{tie.id}</span>
        </div>
      </Link>
    </motion.article>
  )
}
