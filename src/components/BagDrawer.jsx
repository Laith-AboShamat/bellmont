import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, Download, FileImage, Loader2, Minus, Plus, Trash2, X } from 'lucide-react'
import TieVisual from './TieVisual'
import { InstagramIcon, WhatsAppIcon } from './Icons'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { copyText, formatPrice, instagramDmLink, whatsappLink } from '../lib'
import { canShareFile, downloadFile, makeOrderId, orderMessage } from '../orderFile'
import { btn, cx, overlay } from '../ui'

const CUSTOMER_KEY = 'bellmont-customer'
const emptyCustomer = { name: '', phone: '', city: '', address: '', notes: '' }

const loadCustomer = () => {
  try {
    return { ...emptyCustomer, ...JSON.parse(localStorage.getItem(CUSTOMER_KEY) || '{}') }
  } catch {
    return emptyCustomer
  }
}

const field =
  'w-full border border-line bg-white px-3.5 py-3 text-[0.95rem] text-ink outline-none transition-colors placeholder:text-[#b3a39d] focus:border-burgundy'
const fieldLabel = 'mb-1.5 block text-[0.62rem] uppercase tracking-[0.25em] text-gold-deep ar:text-[0.85rem]'

export default function BagDrawer() {
  const { items, total, open, setOpen, setQty, remove, count } = useBag()
  const { t, L, isAr, lang } = useLang()
  const [step, setStep] = useState('bag') // bag -> details
  const [customer, setCustomer] = useState(loadCustomer)
  const [orderId, setOrderId] = useState(null)
  const [orderDate, setOrderDate] = useState(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState(null)
  const timer = useRef()
  const off = isAr ? '-100%' : '100%'

  const valid = customer.name.trim().length > 1 && customer.phone.replace(/\D/g, '').length >= 7
  const message = useMemo(
    () => (orderId ? orderMessage({ orderId, items, total, customer, t, L }) : ''),
    [orderId, items, total, customer, t, L],
  )

  const flash = (text) => {
    setToast(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 9000)
  }

  // remember the customer's details on this device
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer))
    } catch {
      /* storage unavailable */
    }
  }, [customer])

  // back to the bag when it closes or empties
  useEffect(() => {
    if (!open || items.length === 0) setStep('bag')
  }, [open, items.length])

  const goDetails = () => {
    setOrderId(makeOrderId())
    setOrderDate(new Date())
    setStep('details')
  }

  // (re)build the order file whenever the order or details change
  useEffect(() => {
    if (step !== 'details' || !valid || !orderId) {
      setFile(null)
      return
    }
    let cancelled = false
    setBusy(true)
    const tm = setTimeout(async () => {
      try {
        const { renderOrderFile } = await import('../orderImage') // loaded only at checkout
        const f = await renderOrderFile({ orderId, date: orderDate, items, total, customer, lang, t, L })
        if (!cancelled) setFile(f)
      } catch (err) {
        console.error('Order file failed', err)
      } finally {
        if (!cancelled) setBusy(false)
      }
    }, 450)
    return () => {
      cancelled = true
      clearTimeout(tm)
    }
  }, [step, valid, orderId, orderDate, items, total, customer, lang, t, L])

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const shareable = canShareFile(file)
  const ready = valid && file && !busy

  /** Phones: open the share sheet with the file + text. Desktop: let the link open the chat, and download the file. */
  const send = (channel) => (e) => {
    if (!ready) {
      e.preventDefault()
      return
    }
    copyText(message)
    if (shareable) {
      e.preventDefault()
      navigator.share({ files: [file], text: message, title: `Bellmont — ${orderId}` }).catch(() => {})
      flash(t('shareHint'))
      return
    }
    downloadFile(file)
    flash(channel === 'wa' ? t('desktopHintWa') : t('desktopHintIg'))
  }

  const set = (k) => (e) => setCustomer((c) => ({ ...c, [k]: e.target.value }))

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className={overlay} onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            className={cx(
              'fixed inset-y-0 z-310 flex w-[min(460px,100%)] flex-col bg-paper shadow-[-30px_0_80px_rgba(0,0,0,0.25)]',
              isAr ? 'left-0' : 'right-0',
            )}
            initial={{ x: off }}
            animate={{ x: 0 }}
            exit={{ x: off }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            aria-label={t('yourOrder')}
          >
            <div className="flex items-center justify-between border-b border-line px-[26px] pb-5 pt-[26px]">
              {step === 'details' ? (
                <button className="inline-flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.2em] text-muted hover:text-burgundy ar:text-[0.9rem]" onClick={() => setStep('bag')}>
                  <ArrowLeft size={16} className="rtl:-scale-x-100" /> {t('backToBag')}
                </button>
              ) : (
                <h3 className="font-serif text-[1.8rem] font-normal text-burgundy-deep">
                  {t('yourOrder')} <span className="text-base text-muted">({count})</span>
                </h3>
              )}
              <button onClick={() => setOpen(false)} aria-label={t('close')}>
                <X size={22} strokeWidth={1.3} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-[18px] p-5 text-muted">
                <p>{t('emptyOrder')}</p>
                <button
                  className={btn.outline}
                  onClick={() => {
                    setOpen(false)
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  {t('browse')}
                </button>
              </div>
            ) : step === 'bag' ? (
              <>
                <ul className="flex-1 overflow-auto px-[26px]">
                  <AnimatePresence initial={false}>
                    {items.map(({ tie, qty }) => (
                      <motion.li
                        key={tie.slug}
                        layout
                        className="grid grid-cols-[72px_1fr_auto] gap-4 overflow-hidden border-b border-line py-5"
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40, height: 0 }}
                      >
                        <div className="grid aspect-[3/4] place-items-center overflow-hidden bg-linear-160 from-cream to-cream-2">
                          <TieVisual tie={tie} alt={L(tie, 'name')} artClass="h-[88%] w-auto" />
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <strong className="font-serif text-[1.2rem] font-medium">{L(tie, 'name')}</strong>
                          <span className="text-[0.7rem] tracking-[0.2em] text-muted">{tie.id}</span>
                          <div className="mt-2.5 inline-flex w-max items-center border border-line">
                            <button className="grid h-[30px] w-[30px] place-items-center hover:bg-cream-2" onClick={() => setQty(tie.slug, qty - 1)} aria-label={t('decrease')}>
                              <Minus size={13} />
                            </button>
                            <span className="min-w-[26px] text-center text-[0.9rem]">{qty}</span>
                            <button className="grid h-[30px] w-[30px] place-items-center hover:bg-cream-2" onClick={() => setQty(tie.slug, qty + 1)} aria-label={t('increase')}>
                              <Plus size={13} />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col items-end justify-between text-burgundy">
                          <span>{formatPrice(tie.price * qty)}</span>
                          <button className="text-muted hover:text-burgundy" onClick={() => remove(tie.slug)} aria-label={t('remove')}>
                            <Trash2 size={15} strokeWidth={1.4} />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="flex flex-col gap-2.5 border-t border-line bg-cream px-[26px] pb-[26px] pt-[22px]">
                  <Total label={t('total')} value={formatPrice(total)} />
                  <p className="mb-1.5 text-[0.82rem] text-muted">{t('bagNote')}</p>
                  <button className={cx(btn.burgundy, 'w-full')} onClick={goDetails}>
                    {t('checkout')}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col overflow-auto">
                <div className="flex flex-col gap-3.5 px-[26px] py-6">
                  <h4 className="font-serif text-[1.5rem] font-normal text-burgundy-deep">{t('customerDetails')}</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="col-span-2">
                      <span className={fieldLabel}>{t('name')} *</span>
                      <input className={field} value={customer.name} onChange={set('name')} autoComplete="name" />
                    </label>
                    <label className="col-span-2 sm:col-span-1">
                      <span className={fieldLabel}>{t('phone')} *</span>
                      <input className={field} value={customer.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" dir="ltr" />
                    </label>
                    <label className="col-span-2 sm:col-span-1">
                      <span className={fieldLabel}>{t('city')}</span>
                      <input className={field} value={customer.city} onChange={set('city')} autoComplete="address-level2" />
                    </label>
                    <label className="col-span-2">
                      <span className={fieldLabel}>{t('address')}</span>
                      <input className={field} value={customer.address} onChange={set('address')} autoComplete="street-address" />
                    </label>
                    <label className="col-span-2">
                      <span className={fieldLabel}>{t('notes')}</span>
                      <textarea className={cx(field, 'min-h-[70px] resize-y')} value={customer.notes} onChange={set('notes')} placeholder={t('notesPh')} />
                    </label>
                  </div>
                  {!valid && <p className="text-[0.82rem] text-burgundy">{t('required')}</p>}
                </div>

                <div className="mt-auto flex flex-col gap-2.5 border-t border-line bg-cream px-[26px] pb-[26px] pt-[22px]">
                  <Total label={t('total')} value={formatPrice(total)} />

                  {/* order file preview */}
                  <div className="flex items-center gap-3.5 border border-line bg-white p-2.5">
                    <div className="grid h-[72px] w-[54px] shrink-0 place-items-center overflow-hidden bg-cream-2 text-muted">
                      {preview && !busy ? <img src={preview} alt={t('yourOrderFile')} className="h-full w-full object-cover object-top" /> : busy ? <Loader2 size={18} className="animate-spin" /> : <FileImage size={18} />}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="text-[0.62rem] uppercase tracking-[0.25em] text-gold-deep ar:text-[0.85rem]">{t('yourOrderFile')}</span>
                      <span className="truncate text-[0.85rem] text-ink" dir="ltr">
                        {busy ? t('preparing') : file ? file.name : `${t('orderNo')} ${orderId}`}
                      </span>
                    </div>
                    <button
                      className="grid h-10 w-10 place-items-center text-burgundy transition hover:bg-cream-2 disabled:opacity-35"
                      disabled={!ready}
                      onClick={() => downloadFile(file)}
                      aria-label={t('downloadFile')}
                      title={t('downloadFile')}
                    >
                      <Download size={18} strokeWidth={1.4} />
                    </button>
                  </div>

                  <span className="mt-1 text-[0.62rem] uppercase tracking-[0.25em] text-muted ar:text-[0.85rem]">{t('sendOn')}</span>
                  <a
                    className={cx(btn.wa, 'w-full', !ready && 'pointer-events-none opacity-45')}
                    href={whatsappLink(message)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={send('wa')}
                    aria-disabled={!ready}
                  >
                    <WhatsAppIcon /> {t('sendWa')}
                  </a>
                  <a
                    className={cx(btn.burgundy, 'w-full bg-linear-120 from-[#833ab4] via-[#c13584] to-[#f77737] hover:brightness-95', !ready && 'pointer-events-none opacity-45')}
                    href={instagramDmLink()}
                    target="_blank"
                    rel="noreferrer"
                    onClick={send('ig')}
                    aria-disabled={!ready}
                  >
                    <InstagramIcon /> {t('sendIg')}
                  </a>
                  {valid && (
                    <a className="text-center text-[0.78rem] text-muted underline-offset-4 hover:text-burgundy hover:underline" href={whatsappLink(message)} target="_blank" rel="noreferrer">
                      {t('waTextOnly')}
                    </a>
                  )}

                  <AnimatePresence>
                    {toast && (
                      <motion.p
                        className="flex items-start gap-2 bg-burgundy-night px-3 py-2.5 text-[0.82rem] text-cream"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <Check size={14} className="mt-1 shrink-0" /> {toast}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function Total({ label, value }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-[0.72rem] uppercase tracking-[0.3em] ar:text-[0.9rem]">{label}</span>
      <strong className="font-serif text-[1.8rem] font-medium text-burgundy-deep">{value}</strong>
    </div>
  )
}
