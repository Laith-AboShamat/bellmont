import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import TieVisual from './TieVisual'
import { WhatsAppIcon } from './Icons'
import { findCollection, formatPrice, tieOrderLine, whatsappLink } from '../lib'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'

export default function QuickView({ tie, onClose }) {
  const { add } = useBag()
  const { t, L } = useLang()

  useEffect(() => {
    if (!tie) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [tie, onClose])

  return (
    <AnimatePresence>
      {tie && (
        <motion.div className="overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="quickview"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={L(tie, 'name')}
          >
            <button className="quickview__close" onClick={onClose} aria-label={t('close')}>
              <X size={22} strokeWidth={1.3} />
            </button>
            <div className="quickview__media">
              <TieVisual tie={tie} alt={L(tie, 'name')} />
            </div>
            <div className="quickview__body">
              <span className="eyebrow eyebrow--dark">{L(findCollection(tie.collection), 'name')}</span>
              <h2>{L(tie, 'name')}</h2>
              <div className="quickview__price">
                {tie.compareAt && <s>{formatPrice(tie.compareAt)}</s>}
                {formatPrice(tie.price)}
              </div>
              <p>{L(tie, 'description')}</p>
              <dl className="specs">
                <div><dt>{t('material')}</dt><dd>{L(tie, 'material')}</dd></div>
                <div><dt>{t('width')}</dt><dd>{L(tie, 'width')}</dd></div>
                <div><dt>{t('length')}</dt><dd>{L(tie, 'length')}</dd></div>
                <div><dt>{t('ref')}</dt><dd>{tie.id}</dd></div>
              </dl>
              <div className="quickview__ctas">
                <button className="btn btn--burgundy" disabled={!tie.inStock} onClick={() => { add(tie.slug); onClose() }}>
                  {tie.inStock ? t('addToOrder') : t('soldOut')}
                </button>
                <a
                  className="btn btn--outline"
                  href={whatsappLink(`${t('orderIntro')}\n${tieOrderLine(tie, 1, L)}`)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsAppIcon /> {t('orderNow')}
                </a>
              </div>
              <Link to={`/tie/${tie.slug}`} className="link-underline" onClick={onClose}>
                {t('viewDetails')}
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
