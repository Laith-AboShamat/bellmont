import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Download, Loader2 } from 'lucide-react'
import { useLang } from '../i18n'
import { formatPrice } from '../lib'
import { decodeOrder, downloadFile, formatDate } from '../orderFile'
import { btn, container, cx, eyebrow, sectionTitle } from '../ui'

/** Opened by Bellmont from the link inside a customer's order message: shows the order file and lets it be downloaded. */
export default function OrderPage() {
  const { hash } = useLocation()
  const { t, L, lang } = useLang()
  const order = useMemo(() => decodeOrder(hash), [hash])
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (!order) return
    let cancelled = false
    setFile(null)
    import('../orderImage')
      .then(({ renderOrderFile }) => renderOrderFile({ ...order, lang, t, L }))
      .then((f) => !cancelled && setFile(f))
      .catch((err) => console.error('Order file failed', err))
    return () => {
      cancelled = true
    }
  }, [order, lang, t, L])

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  if (!order) {
    return (
      <main className={cx(container, 'flex min-h-[80vh] flex-col items-center justify-center gap-5 pt-[130px] text-center')}>
        <h1 className={sectionTitle}>{t('orderLinkInvalid')}</h1>
        <Link to="/" className={btn.outline}>
          {t('back')}
        </Link>
      </main>
    )
  }

  const { orderId, date, items, missing, total, customer, changed } = order
  const rows = [
    [t('name'), customer.name],
    [t('phone'), customer.phone, true],
    [t('city'), customer.city],
    [t('address'), customer.address],
    [t('notes'), customer.notes],
  ].filter(([, v]) => v)

  return (
    <main className="min-h-[80vh] pb-[100px] pt-[130px]">
      <div className={cx(container, 'grid items-start gap-10 lg:grid-cols-[1fr_420px] lg:gap-16')}>
        {/* the order file */}
        <div className="order-2 border border-line bg-white p-3 shadow-[0_30px_80px_-40px_rgba(74,12,24,0.35)] lg:order-1">
          {preview ? (
            <img src={preview} alt={`${t('orderFileTitle')} ${orderId}`} className="block h-auto w-full" />
          ) : (
            <div className="grid aspect-[3/4] place-items-center text-muted">
              <Loader2 className="animate-spin" />
            </div>
          )}
        </div>

        {/* summary */}
        <div className="order-1 flex flex-col gap-5 lg:order-2 lg:sticky lg:top-[120px]">
          <span className={eyebrow}>{t('orderFileTitle')}</span>
          <h1 className="latin font-serif text-[2.2rem] font-normal leading-tight text-burgundy-deep" dir="ltr">
            {orderId}
          </h1>
          <p className="-mt-3 text-[0.9rem] text-muted">{formatDate(date, lang)}</p>

          <ul className="border-y border-line">
            {items.map(({ tie, qty }) => (
              <li key={tie.slug} className="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-0">
                <span>
                  {L(tie, 'name')} <span className="text-[0.75rem] tracking-[0.15em] text-muted">{tie.id}</span> × {qty}
                </span>
                <span className="text-burgundy">{formatPrice(tie.price * qty)}</span>
              </li>
            ))}
            {missing.map((slug) => (
              <li key={slug} className="py-3 text-[0.85rem] text-muted">
                {slug} — {t('orderUnavailable')}
              </li>
            ))}
          </ul>
          {changed && <p className="border border-burgundy/40 bg-burgundy/5 px-3 py-2 text-[0.85rem] text-burgundy">{t('orderChanged')}</p>}
          <div className="flex items-baseline justify-between">
            <span className="text-[0.72rem] uppercase tracking-[0.3em] ar:text-[0.9rem]">{t('total')}</span>
            <strong className="font-serif text-[1.8rem] font-medium text-burgundy-deep">{formatPrice(total)}</strong>
          </div>

          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-[0.92rem]">
            {rows.map(([k, v, ltr]) => (
              <div key={k} className="contents">
                <dt className="text-[0.62rem] uppercase leading-6 tracking-[0.25em] text-gold-deep ar:text-[0.85rem]">{k}</dt>
                <dd className="break-words" dir={ltr ? 'ltr' : undefined} style={ltr ? { textAlign: 'start' } : undefined}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-2.5">
            <button className={cx(btn.burgundy, 'w-full')} disabled={!file} onClick={() => downloadFile(file)}>
              {file ? <Download size={17} strokeWidth={1.5} /> : <Loader2 size={17} className="animate-spin" />} {t('downloadFile')}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

