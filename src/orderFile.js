import { findTie, formatPrice } from './lib'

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

/** Full order as text — the message that lands in the Bellmont chat. */
export function orderMessage({ orderId, items, total, customer, link, t, L }) {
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
  if (link) lines.push('', `${t('orderFileLink')}: ${link}`)
  return lines.join('\n')
}

/* ------------------------------------------------------------------ */
/* Order link — the whole order is packed into the URL hash, so          */
/* Bellmont can open it from the chat and see / download the order file. */
/* The hash part of a URL is never sent to any server.                   */
/* ------------------------------------------------------------------ */

const toB64Url = (str) => {
  const bytes = new TextEncoder().encode(str)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromB64Url = (b64) => {
  const bin = atob(b64.replace(/-/g, '+').replace(/_/g, '/'))
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
}

export function encodeOrder({ orderId, date, lang, items, customer: c }) {
  return toB64Url(
    JSON.stringify({
      v: 1,
      i: orderId,
      d: date.getTime(),
      l: lang,
      t: items.map(({ tie, qty }) => [tie.slug, qty]),
      c: [c.name, c.phone, c.city, c.address, c.notes].map((x) => (x || '').trim()),
    }),
  )
}

/** Reads an order link hash → { orderId, date, lang, items, missing, total, customer } or null. */
export function decodeOrder(hash) {
  try {
    const o = JSON.parse(fromB64Url(hash.replace(/^#/, '')))
    if (o.v !== 1 || !o.i || !Array.isArray(o.t)) return null
    const all = o.t.map(([slug, qty]) => ({ slug, tie: findTie(slug), qty: Math.max(1, parseInt(qty, 10) || 1) }))
    const items = all.filter((x) => x.tie)
    const [name = '', phone = '', city = '', address = '', notes = ''] = o.c || []
    return {
      orderId: String(o.i),
      date: new Date(o.d || Date.now()),
      lang: o.l === 'ar' ? 'ar' : 'en',
      items,
      missing: all.filter((x) => !x.tie).map((x) => x.slug),
      total: items.reduce((s, { tie, qty }) => s + tie.price * qty, 0),
      customer: { name, phone, city, address, notes },
    }
  } catch {
    return null
  }
}

export const orderLink = (data) => `${window.location.origin}/order#${encodeOrder(data)}`

/* ------------------------------------------------------------------ */
/* Download helper                                                      */
/* ------------------------------------------------------------------ */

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
