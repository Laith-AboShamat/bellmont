import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Minus, Plus, Trash2, X } from 'lucide-react'
import TieVisual from './TieVisual'
import { InstagramIcon, WhatsAppIcon } from './Icons'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { copyText, formatPrice, instagramDmLink, tieOrderLine, whatsappLink } from '../lib'

export default function BagDrawer() {
  const { items, total, open, setOpen, setQty, remove, count } = useBag()
  const { t, L, isAr } = useLang()
  const off = isAr ? '-100%' : '100%'

  const message = [t('orderIntro'), ...items.map((i) => tieOrderLine(i.tie, i.qty, L)), `${t('total')}: ${formatPrice(total)}`].join('\n')

  const [toast, setToast] = useState(null)
  const timer = useRef()
  const flash = (text) => {
    setToast(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 6000)
  }

  // The link itself opens the Instagram chat (so the browser never blocks it as a popup);
  // the click only copies the order first so the customer can paste it.
  const onInstagram = () => {
    copyText(message)
    flash(t('copiedInstagram'))
  }
  const onCopy = () => {
    flash(copyText(message) ? t('copied') : t('copyFailed'))
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="overlay overlay--drawer" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            className="drawer"
            initial={{ x: off }}
            animate={{ x: 0 }}
            exit={{ x: off }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            aria-label={t('yourOrder')}
          >
            <div className="drawer__head">
              <h3>{t('yourOrder')} <span>({count})</span></h3>
              <button onClick={() => setOpen(false)} aria-label={t('close')}>
                <X size={22} strokeWidth={1.3} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="drawer__empty">
                <p>{t('emptyOrder')}</p>
                <button className="btn btn--outline" onClick={() => { setOpen(false); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }) }}>
                  {t('browse')}
                </button>
              </div>
            ) : (
              <>
                <ul className="drawer__list">
                  <AnimatePresence initial={false}>
                    {items.map(({ tie, qty }) => (
                      <motion.li key={tie.slug} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40, height: 0 }}>
                        <div className="drawer__thumb"><TieVisual tie={tie} alt={L(tie, 'name')} /></div>
                        <div className="drawer__info">
                          <strong>{L(tie, 'name')}</strong>
                          <span>{tie.id}</span>
                          <div className="qty">
                            <button onClick={() => setQty(tie.slug, qty - 1)} aria-label={t('decrease')}><Minus size={13} /></button>
                            <span>{qty}</span>
                            <button onClick={() => setQty(tie.slug, qty + 1)} aria-label={t('increase')}><Plus size={13} /></button>
                          </div>
                        </div>
                        <div className="drawer__right">
                          <span>{formatPrice(tie.price * qty)}</span>
                          <button onClick={() => remove(tie.slug)} aria-label={t('remove')}><Trash2 size={15} strokeWidth={1.4} /></button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="drawer__foot">
                  <div className="drawer__total">
                    <span>{t('total')}</span>
                    <strong>{formatPrice(total)}</strong>
                  </div>
                  <p className="drawer__note">{t('bagNote')}</p>
                  <a className="btn btn--burgundy btn--block" href={whatsappLink(message)} target="_blank" rel="noreferrer">
                    <WhatsAppIcon /> {t('sendWhatsapp')}
                  </a>
                  <a className="btn btn--outline btn--block" href={instagramDmLink()} target="_blank" rel="noreferrer" onClick={onInstagram}>
                    <InstagramIcon /> {t('copyInstagram')}
                  </a>
                  <button className="drawer__copy" onClick={onCopy}>
                    <Copy size={14} strokeWidth={1.4} /> {t('copyOrder')}
                  </button>
                  <AnimatePresence>
                    {toast && (
                      <motion.p className="drawer__toast" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        <Check size={14} /> {toast}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
