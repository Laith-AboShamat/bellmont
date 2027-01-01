import { findBaseTie, formatPrice, site, tieOrderLine, withDiscount } from './lib'

// an order link carries each tie's discount. Anyone can edit a link, so no discount above the shop's biggest one is believed
const MAX_PERCENT = Math.max(site.offer?.percent || 0, site.offer?.specialPercent || 0)
const MAX_QTY = 20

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
export function orderMessage({ orderId, items, total, customer, link, t, L, bold = false }) {
  const b = (x) => (bold ? `*${x}*` : x)
  const lines = [
    t('orderIntro'),
    b(`${t('orderNo')}: ${orderId}`),
    '',
    ...items.map(({ tie, qty }) => tieOrderLine(tie, qty, L)),
    '',
    b(`${t('total')}: ${formatPrice(total)}`),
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

/*
 * Version 2 keeps the link short: plain fields joined by an invisible
 * separator, tie codes instead of page names, and the date read from the
 * order number. Old version 1 links (JSON) still open.
 * A tie bought on offer carries its discount (T0608-20 = 20% off), so the
 * order keeps its price after the offer ends.
 *   2 · 2612201927 · a · T0608,T0607*2 · name · phone · city · address · notes
 */
const SEP = '\u001f'

export function encodeOrder({ orderId, lang, items, customer: c }) {
  const fields = [
    '2',
    orderId.replace(/^BM-/, '').replace('-', ''),
    lang === 'ar' ? 'a' : 'e',
    items.map(({ tie, qty }) => `${tie.id}${tie.discount ? `-${tie.discount}` : ''}${qty > 1 ? `*${qty}` : ''}`).join(','),
    ...[c.name, c.phone, c.city, c.address, c.notes].map((x) => (x || '').replace(/[\u001f\r]/g, '').trim()),
  ]
  while (fields.length > 4 && !fields[fields.length - 1]) fields.pop()
  return toB64Url(fields.join(SEP))
}

/** yymmdd from a BM order number → Date (noon, so time zones can't shift the day). */
const dateFromId = (id) => {
  const m = /^BM-(\d{2})(\d{2})(\d{2})-/.exec(id)
  return m ? new Date(2000 + +m[1], +m[2] - 1, +m[3], 12) : new Date()
}

function readV2(text) {
  const [v, id, l, list, ...c] = text.split(SEP)
  if (v !== '2' || !/^\d{10}$/.test(id || '')) return null
  const orderId = `BM-${id.slice(0, 6)}-${id.slice(6)}`
  return {
    i: orderId,
    d: dateFromId(orderId).getTime(),
    l: l === 'a' ? 'ar' : 'en',
    t: (list || '').split(',').filter(Boolean).map((x) => {
      const [, code, percent, qty] = /^([^-*]+)(?:-(\d{1,2}))?(?:\*(\d+))?$/.exec(x) || [, x]
      return [code, qty, Number(percent) || 0]
    }),
    c,
  }
}


/** Reads an order link hash → { orderId, date, lang, items, missing, total, customer } or null. */
export function decodeOrder(hash) {
  try {
    const text = fromB64Url(hash.replace(/^#/, ''))
    const o = text.startsWith('{') ? JSON.parse(text) : readV2(text)
    if (!o || (o.v !== undefined && o.v !== 1) || !o.i || !Array.isArray(o.t)) return null
    let changed = false
    const all = o.t.slice(0, 50).map(([slug, qty, percent]) => {
      const asked = Math.max(0, Number(percent) || 0)
      const count = Math.max(1, parseInt(qty, 10) || 1)
      if (asked > MAX_PERCENT || count > MAX_QTY) changed = true
      return { slug, tie: findBaseTie(slug) && withDiscount(findBaseTie(slug), Math.min(asked, MAX_PERCENT)), qty: Math.min(count, MAX_QTY) }
    })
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
      // the link was edited by hand: a discount or a quantity the shop never gives
      changed,
    }
  } catch {
    return null
  }
}

export const orderLink = (data) => `${window.location.origin}/o#${encodeOrder(data)}`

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
