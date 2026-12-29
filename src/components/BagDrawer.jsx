import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, Download, FileImage, Loader2, Minus, Plus, Trash2, X } from 'lucide-react'
import TieVisual from './TieVisual'
import { InstagramIcon, WhatsAppIcon } from './Icons'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { copyText, formatPrice, instagramDmLink, whatsappLink } from '../lib'
import { downloadFile, makeOrderId, orderLink, orderMessage } from '../orderFile'
import { saveOrderToSheet } from '../orderSheet'
import { gaItem, track } from '../analytics'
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
  const [ig, setIg] = useState(null) // null | 'open' | 'copied' | 'failed'
  const timer = useRef()
  const off = isAr ? '-100%' : '100%'

  const valid = customer.name.trim().length > 1 && customer.phone.replace(/\D/g, '').length >= 7
  const link = useMemo(
    () => (orderId && orderDate ? orderLink({ orderId, date: orderDate, lang, items, customer }) : ''),
    [orderId, orderDate, lang, items, customer],
  )
  const message = useMemo(() => (link ? orderMessage({ orderId, items, total, customer, link, t, L }) : ''), [link, orderId, items, total, customer, t, L])
  // WhatsApp shows *text* in bold; Instagram would show the stars, so it gets the plain message
  const waMessage = useMemo(() => (link ? orderMessage({ orderId, items, total, customer, link, t, L, bold: true }) : ''), [link, orderId, items, total, customer, t, L])
  const save = (channel) => saveOrderToSheet({ orderId, date: orderDate, lang, items, total, customer, link, channel })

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
    track('begin_checkout', { value: total, currency: 'ILS', items: items.map(({ tie, qty }) => gaItem(tie, qty)) })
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

  const ready = valid && !!message

  /** The links open the Bellmont chat itself (never a share sheet). WhatsApp gets the order typed in; Instagram can't pre-fill, so the order is copied. */
  const sendWa = (e) => {
    if (!ready) return e.preventDefault()
    copyText(message)
    save('WhatsApp')
    flash(t('waSent'))
  }

  const copyForIg = async () => {
    save('Instagram')
    setIg((await copyText(message)) ? 'copied' : 'failed')
  }

  // a changed order needs copying again
  useEffect(() => {
    setIg((s) => (s ? 'open' : s))
  }, [message])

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
                        <div className="grid aspect-[4/5] place-items-center overflow-hidden bg-linear-160 from-cream to-cream-2">
                          <TieVisual tie={tie} alt={L(tie, 'name')} artClass="h-[88%] w-auto" sizes="72px" />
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
                          <span className="flex flex-col items-end">
                            {tie.compareAt && <s className="text-[0.82rem] text-muted">{formatPrice(tie.compareAt * qty)}</s>}
                            {formatPrice(tie.price * qty)}
                          </span>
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
                      disabled={!file || busy}
                      onClick={() => downloadFile(file)}
                      aria-label={t('downloadFile')}
                      title={t('downloadFile')}
                    >
                      <Download size={18} strokeWidth={1.4} />
                    </button>
                  </div>

                  <span className="mt-1 text-[0.62rem] uppercase tracking-[0.25em] text-muted ar:text-[0.85rem]">{t('sendOn')}</span>
                  <p className="-mt-1 text-[0.8rem] text-muted">{t('sendDirect')}</p>
                  <a
                    className={cx(btn.wa, 'w-full', !ready && 'pointer-events-none opacity-45')}
                    href={whatsappLink(waMessage)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={sendWa}
                    aria-disabled={!ready}
                  >
                    <WhatsAppIcon /> {t('sendWa')}
                  </a>
                  <button
                    className={cx(btn.burgundy, 'w-full bg-linear-120 from-[#833ab4] via-[#c13584] to-[#f77737] hover:brightness-95')}
                    disabled={!ready}
                    onClick={() => setIg((s) => (s ? null : 'open'))}
                    aria-expanded={!!ig}
                  >
                    <InstagramIcon /> {t('sendIg')}
                  </button>
                  <AnimatePresence initial={false}>
                    {ig && ready && (
                      <motion.div
                        className="overflow-hidden"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <div className="flex flex-col gap-2.5 border border-[#c13584]/30 bg-white p-3.5">
                          <p className="text-[0.82rem] text-muted">{t('igWhy')}</p>
                          <button
                            className={cx(btn.outline, 'w-full justify-start! gap-3 px-4!', ig === 'copied' && 'border-[#2e7d4f]! text-[#2e7d4f]!')}
                            onClick={copyForIg}
                          >
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-[0.7rem]">
                              {ig === 'copied' ? <Check size={13} /> : '1'}
                            </span>
                            {ig === 'copied' ? t('igStep1Done') : t('igStep1')}
                          </button>
                          <a
                            className={cx(btn.outline, 'w-full justify-start! gap-3 px-4!', ig !== 'copied' && 'opacity-50')}
                            href={instagramDmLink()}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-[0.7rem]">2</span>
                            <span className="whitespace-normal text-start">{t('igStep2')}</span>
                          </a>
                          {ig === 'copied' && <p className="text-[0.8rem] text-ink">{t('igPasteHint')}</p>}
                          {ig === 'failed' && (
                            <>
                              <p className="text-[0.8rem] text-burgundy">{t('igManual')}</p>
                              <textarea readOnly value={message} className={cx(field, 'h-32 text-[0.8rem]')} onFocus={(e) => e.target.select()} />
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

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
