import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import TieVisual from './TieVisual'
import HeartButton from './HeartButton'
import { WhatsAppIcon } from './Icons'
import { OfferBadge } from './Offer'
import { findCollection, findColor, findPattern, formatPrice, tieOrderLine, whatsappLink } from '../lib'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { Specs, btn, cx, eyebrow, linkUnderline, overlay } from '../ui'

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
        <motion.div className={cx(overlay, 'grid place-items-center p-4')} onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="relative grid max-h-[calc(100svh-32px)] w-[min(940px,100%)] overflow-auto bg-paper lg:grid-cols-[1fr_1.1fr]"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={L(tie, 'name')}
          >
            <button className="absolute end-3.5 top-3.5 z-2 grid h-10 w-10 place-items-center" onClick={onClose} aria-label={t('close')}>
              <X size={22} strokeWidth={1.3} />
            </button>
            <div className="grid min-h-[300px] place-items-center overflow-hidden bg-linear-160 from-cream to-cream-2 lg:min-h-[420px]">
              <TieVisual tie={tie} alt={L(tie, 'name')} artClass="h-[300px] max-h-[60vh] w-auto lg:h-[440px]" photoClass="aspect-[4/5] h-full w-full object-cover max-lg:max-h-[46vh]" sizes="(min-width: 1024px) 450px, 100vw" />
            </div>
            <div className="flex flex-col items-start gap-3.5 px-6 py-[30px] lg:px-10 lg:py-12">
              <span className={cx(eyebrow, 'text-gold-deep')}>{L(findCollection(tie.collection), 'name')}</span>
              <h2 className="font-serif text-[2.4rem] font-normal leading-[1.05] text-burgundy-deep ar:leading-[1.3]">{L(tie, 'name')}</h2>
              <div className="flex gap-3 text-[1.2rem] text-burgundy">
                {tie.compareAt && <s className="text-muted">{formatPrice(tie.compareAt)}</s>}
                {formatPrice(tie.price)}
                <OfferBadge tie={tie} className="self-center" />
              </div>
              <p className="text-muted">{L(tie, 'description')}</p>
              <Specs
                items={[
                  [t('colour'), L(findColor(tie.color), 'name')],
                  [t('pattern'), L(findPattern(tie.pattern), 'name')],
                  [t('material'), L(tie, 'material')],
                  [t('width'), L(tie, 'width')],
                  [t('length'), L(tie, 'length')],
                  [t('ref'), tie.id],
                ]}
              />
              <div className="my-1.5 flex flex-wrap gap-2.5">
                <button className={btn.burgundy} onClick={() => { add(tie.slug); onClose() }}>
                  {t('addToOrder')}
                </button>
                <HeartButton slug={tie.slug} variant="inline" />
                <a className={btn.outline} href={whatsappLink(`${t('orderIntro')}\n${tieOrderLine(tie, 1, L)}`)} target="_blank" rel="noreferrer">
                  <WhatsAppIcon /> {t('orderNow')}
                </a>
              </div>
              <Link to={`/tie/${tie.slug}`} className={linkUnderline} onClick={onClose}>
                {t('viewDetails')}
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
