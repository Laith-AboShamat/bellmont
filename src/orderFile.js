import { formatPrice } from './lib'

/* ------------------------------------------------------------------ */
/* Order id + plain-text message                                        */
/* ------------------------------------------------------------------ */

export function makeOrderId(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  const stamp = `${String(date.getFullYear()).slice(2)}${p(date.getMonth() + 1)}${p(date.getDate())}`
  const rnd = Math.floor(1000 + Math.random() * 9000)
  return `BM-${stamp}-${rnd}`
}

export function formatDate(date, lang) {
  return date.toLocaleDateString(lang === 'ar' ? 'ar-PS-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Full order as text — used as the WhatsApp message / share caption. */
export function orderMessage({ orderId, items, total, customer, t, L }) {
  const lines = [
    t('orderIntro'),
    `${t('orderNo')}: ${orderId}`,
    '',
    ...items.map(({ tie, qty }) => `• ${L(tie, 'name')} (${tie.id}) × ${qty} — ${formatPrice(tie.price * qty)}`),
    '',
    `${t('total')}: ${formatPrice(total)}`,
    '',
    `${t('name')}: ${customer.name}`,
    `${t('phone')}: ${customer.phone}`,
  ]
  if (customer.city) lines.push(`${t('city')}: ${customer.city}`)
  if (customer.address) lines.push(`${t('address')}: ${customer.address}`)
  if (customer.notes) lines.push(`${t('notes')}: ${customer.notes}`)
  return lines.join('\n')
}

/* ------------------------------------------------------------------ */
/* Helpers for sending                                                  */
/* ------------------------------------------------------------------ */

export const canShareFile = (file) => {
  try {
    return !!(file && navigator.canShare && navigator.canShare({ files: [file] }))
  } catch {
    return false
  }
}

export function downloadFile(file) {
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = file.name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
