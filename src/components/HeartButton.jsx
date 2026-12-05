import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import { useLang } from '../i18n'
import { cx } from '../ui'

/** ♥ toggle for the wishlist. `variant="card"` = round button over a tie image. */
export default function HeartButton({ slug, variant = 'card', className }) {
  const { has, toggle } = useWishlist()
  const { t } = useLang()
  const on = has(slug)
  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(slug)
      }}
      aria-pressed={on}
      aria-label={on ? t('wishRemove') : t('wishAdd')}
      title={on ? t('wishRemove') : t('wishAdd')}
      className={cx(
        'grid place-items-center transition-colors',
        variant === 'card'
          ? 'h-9 w-9 rounded-full bg-paper/90 text-burgundy-deep shadow-sm backdrop-blur-sm hover:bg-paper'
          : 'h-[50px] w-[50px] border border-line text-burgundy-deep hover:border-burgundy',
        className,
      )}
    >
      <motion.span key={String(on)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
        <Heart size={variant === 'card' ? 17 : 20} strokeWidth={1.5} className={cx(on && 'fill-burgundy text-burgundy')} />
      </motion.span>
    </button>
  )
}
