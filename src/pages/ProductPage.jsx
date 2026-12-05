import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check } from 'lucide-react'
import TieVisual from '../components/TieVisual'
import TieCard from '../components/TieCard'
import QuickView from '../components/QuickView'
import { InstagramIcon, WhatsAppIcon } from '../components/Icons'
import { findCollection, findColor, findTie, formatPrice, instagramDmLink, tieOrderLine, ties, whatsappLink } from '../lib'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'

export default function ProductPage() {
  const { slug } = useParams()
  const tie = findTie(slug)
  const { add } = useBag()
  const { t, L } = useLang()
  const [img, setImg] = useState(0)
  const [quick, setQuick] = useState(null)
  const closeQuick = useCallback(() => setQuick(null), [])

  useEffect(() => {
    window.scrollTo(0, 0)
    setImg(0)
  }, [slug])

  if (!tie) {
    return (
      <div className="product product--missing container">
        <h1 className="section-title">{t('notFound')}</h1>
        <Link to="/" className="btn btn--outline">{t('back')}</Link>
      </div>
    )
  }

  const collection = findCollection(tie.collection)
  const color = findColor(tie.color)
  const related = ties.filter((x) => x.slug !== tie.slug && (x.collection === tie.collection || x.color === tie.color)).slice(0, 4)
  const gallery = tie.images.length ? tie.images : [null]
  const name = L(tie, 'name')

  return (
    <main className="product">
      <div className="container">
        <Link to="/" state={{ scrollTo: 'catalog' }} className="back">
          <ArrowLeft size={16} strokeWidth={1.3} className="flip-rtl" /> {t('back')}
        </Link>

        <div className="product__grid">
          <div className="product__gallery">
            <div className="product__stage">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slug + img}
                  className="product__visual"
                  initial={{ opacity: 0, y: -60, rotate: -6 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  exit={{ opacity: 0, y: 40 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                >
                  <TieVisual tie={tie} index={img} alt={name} />
                </motion.div>
              </AnimatePresence>
            </div>
            {gallery.length > 1 && (
              <div className="product__thumbs">
                {gallery.map((_, i) => (
                  <button key={i} className={img === i ? 'is-active' : ''} onClick={() => setImg(i)}>
                    <TieVisual tie={tie} index={i} alt={`${name} ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <motion.div className="product__info" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15 }}>
            <span className="eyebrow eyebrow--dark">{L(collection, 'name')}</span>
            <h1>{name}</h1>
            <div className="product__price">
              {tie.compareAt && <s>{formatPrice(tie.compareAt)}</s>}
              {formatPrice(tie.price)}
            </div>
            <p className="product__desc">{L(tie, 'description')}</p>

            <dl className="specs specs--large">
              <div><dt>{t('material')}</dt><dd>{L(tie, 'material')}</dd></div>
              <div><dt>{t('colour')}</dt><dd><i className="dot" style={{ background: color?.hex }} />{L(color, 'name')}</dd></div>
              <div><dt>{t('pattern')}</dt><dd>{t('patterns')[tie.pattern]}</dd></div>
              <div><dt>{t('width')}</dt><dd>{L(tie, 'width')}</dd></div>
              <div><dt>{t('length')}</dt><dd>{L(tie, 'length')}</dd></div>
              <div><dt>{t('reference')}</dt><dd>{tie.id}</dd></div>
            </dl>

            <div className="product__stock">
              {tie.inStock ? (<><Check size={15} /> {t('inStockMsg')}</>) : t('soldOutMsg')}
            </div>

            <div className="product__ctas">
              <button className="btn btn--burgundy" disabled={!tie.inStock} onClick={() => add(tie.slug)}>
                {t('addToOrder')}
              </button>
              <a className="btn btn--outline" href={whatsappLink(`${t('orderIntro')}\n${tieOrderLine(tie, 1, L)}`)} target="_blank" rel="noreferrer">
                <WhatsAppIcon /> {t('orderWhatsapp')}
              </a>
              <a className="btn btn--ghost-dark" href={instagramDmLink()} target="_blank" rel="noreferrer">
                <InstagramIcon /> {t('askInstagram')}
              </a>
            </div>

            <ul className="product__perks">
              {t('perks').map((p) => <li key={p}>{p}</li>)}
            </ul>
          </motion.div>
        </div>

        {related.length > 0 && (
          <section className="related">
            <h2 className="section-title">{t('related')}</h2>
            <div className="grid">
              {related.map((x, i) => (
                <TieCard key={x.slug} tie={x} index={i} onQuickView={setQuick} />
              ))}
            </div>
          </section>
        )}
      </div>
      <QuickView tie={quick} onClose={closeQuick} />
    </main>
  )
}
