import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Eye, Plus } from 'lucide-react'
import TieVisual from './TieVisual'
import { findCollection, formatPrice } from '../lib'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'

export default function TieCard({ tie, onQuickView, index = 0 }) {
  const { add } = useBag()
  const { t, L } = useLang()
  const tag = !tie.inStock ? 'soldout' : tie.tags?.[0]
  const name = L(tie, 'name')

  return (
    <motion.article
      layout
      className={`card ${!tie.inStock ? 'card--out' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="card__media">
        {tag && <span className={`card__tag card__tag--${tag}`}>{t('tags')[tag] ?? tag}</span>}
        <Link to={`/tie/${tie.slug}`} className="card__visual" aria-label={name}>
          <TieVisual tie={tie} alt={name} />
        </Link>
        <div className="card__actions">
          <button onClick={() => onQuickView(tie)} aria-label={`${t('quickView')} — ${name}`}>
            <Eye size={16} strokeWidth={1.4} /> {t('quickView')}
          </button>
          <button onClick={() => add(tie.slug)} disabled={!tie.inStock} aria-label={`${t('add')} — ${name}`}>
            <Plus size={16} strokeWidth={1.4} /> {t('add')}
          </button>
        </div>
      </div>
      <Link to={`/tie/${tie.slug}`} className="card__info">
        <span className="card__collection">{L(findCollection(tie.collection), 'name')}</span>
        <h3 className="card__name">{name}</h3>
        <div className="card__price">
          {tie.compareAt && <s>{formatPrice(tie.compareAt)}</s>}
          <span>{formatPrice(tie.price)}</span>
        </div>
      </Link>
    </motion.article>
  )
}
