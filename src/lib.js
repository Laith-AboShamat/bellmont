import catalog from './data/catalog.json'
import site from './data/site.json'
import promo from './data/campaigns.json'

export { catalog, site }

/** One file per tie: src/data/ties/<code>.json */
const baseTies = Object.values(import.meta.glob('./data/ties/*.json', { eager: true, import: 'default' })).sort((a, b) => a.id.localeCompare(b.id))

/** A tie with a discount: `price` is what the customer pays (whole shekels, rounded down), `compareAt` the normal price. */
export const withDiscount = (tie, percent) =>
  percent ? { ...tie, price: Math.floor((tie.price * (100 - percent)) / 100), compareAt: tie.price, discount: percent } : tie

/** The opening offer. Switch it on or off with "on" in src/data/site.json; the normal prices stay in the tie files. */
export const offer = site.offer?.on ? site.offer : null

/** The season's texts and look (floating tie, invitation card, offer name). Choose it with "current" in src/data/campaigns.json. */
export const campaign = promo.campaigns[promo.current] ?? Object.values(promo.campaigns)[0]
export const showWelcome = promo.show

const allTies = baseTies.map((t) => (offer ? withDiscount(t, t.special ? offer.specialPercent : offer.percent) : t))

/** Ties shown in the shop. A tie with "active": false is hidden, but old order links to it keep working. */
export const ties = allTies.filter((t) => t.active !== false)
export const collections = catalog.collections
export const colors = catalog.colors
export const patterns = catalog.patterns
export const occasions = catalog.occasions

export const findTie = (key) => allTies.find((t) => t.slug === key || t.id === key)
/** The tie at its normal price, whatever offer is running. */
export const findBaseTie = (key) => baseTies.find((t) => t.slug === key || t.id === key)
export const findCollection = (id) => collections.find((c) => c.id === id)
export const findColor = (id) => colors.find((c) => c.id === id)
export const findPattern = (id) => patterns.find((p) => p.id === id)

/** Catalog entries for a tie's style ids, e.g. styleList('suits', ['navy']) */
export const styleList = (kind, ids = []) => ids.map((id) => catalog[kind].find((x) => x.id === id)).filter(Boolean)

/** The shop's picks first, in the order of their "featured" number. */
export const byFeatured = (a, b) => (a.featured ?? Infinity) - (b.featured ?? Infinity) || a.id.localeCompare(b.id)

const shuffled = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
/** Three of the "special" ties, picked again on every visit. They stay put while the visitor moves around the site. */
export const houseFavourites = [...shuffled(ties.filter((t) => t.special)), ...ties.filter((t) => !t.special).sort(byFeatured)].slice(0, 3)

export const formatPrice = (n) => `${Number(n).toLocaleString('en')} ${site.currency}`

const waNumber = () => String(site.contact.whatsapp).replace(/\D/g, '')

/** Opens a WhatsApp chat with the shop, with the message already typed in. Works on phone (app) and desktop (WhatsApp Web / Desktop). */
export const whatsappLink = (text) =>
  `https://api.whatsapp.com/send?phone=${waNumber()}${text ? `&text=${encodeURIComponent(text)}` : ''}`

export const instagramLink = () => `https://www.instagram.com/${site.contact.instagram}/`

/** Opens a direct-message chat with the shop on Instagram (Instagram cannot pre-fill DM text). */
export const instagramDmLink = () => `https://ig.me/m/${site.contact.instagram}`

/**
 * Copies text to the clipboard; call it directly inside a click handler.
 * The old execCommand route runs first because it is the one that works inside
 * in-app browsers (Instagram, Facebook), where navigator.clipboard is often blocked.
 * Resolves to true when the text was copied.
 */
export async function copyText(text) {
  if (legacyCopy(text)) return true
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

function legacyCopy(text) {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
    document.body.appendChild(ta)
    ta.focus()
    ta.select()
    ta.setSelectionRange(0, text.length)
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

/** One line of an order message, e.g. "• House Medallion (T5601) × 1 — 50 ₪" */
export const tieOrderLine = (tie, qty = 1, L = (o, f) => o[f]) =>
  `• ${L(tie, 'name')} (${tie.id}) × ${qty} — ${formatPrice(tie.price * qty)}${tie.discount ? ` (${L({ off: `${tie.discount}% off`, off_ar: `خصم ${tie.discount}%` }, 'off')})` : ''}`
