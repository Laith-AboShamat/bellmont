import { Link } from 'react-router-dom'
import { campaign, offer } from '../lib'
import { useLang } from '../i18n'
import { cx } from '../ui'

/** "−20%" on a tie that is on offer; nothing otherwise. */
export function OfferBadge({ tie, className }) {
  if (!tie.discount) return null
  return (
    <span className={cx('latin bg-burgundy px-2 py-1 text-[0.72rem] leading-none tracking-[0.04em] text-cream', className)}>
      <bdi dir="ltr">−{tie.discount}%</bdi>
    </span>
  )
}

/** Announcement strip at the very top of the site; folds away once the visitor scrolls. */
export function OfferBar({ open }) {
  const { t, L } = useLang()
  const text = t('offerText').replace('{percent}', offer.percent).replace('{special}', offer.specialPercent)
  return (
    <Link
      to="/"
      state={{ scrollTo: 'catalog' }}
      className={cx(
        'flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap bg-gold px-3 text-[0.7rem] tracking-[0.04em] text-burgundy-night transition-[height] duration-500 ease-lux sm:text-[0.78rem] ar:text-[0.82rem] sm:ar:text-[0.92rem]',
        open ? 'h-[34px]' : 'h-0',
      )}
      tabIndex={open ? undefined : -1}
    >
      <strong className="font-medium">{L(campaign, 'offerName')}</strong>
      <span>{text}</span>
    </Link>
  )
}
