import catalog from './data/catalog.json'
import site from './data/site.json'

export { catalog, site }

export const ties = catalog.ties
export const collections = catalog.collections
export const colors = catalog.colors

export const findTie = (slug) => ties.find((t) => t.slug === slug)
export const findCollection = (id) => collections.find((c) => c.id === id)
export const findColor = (id) => colors.find((c) => c.id === id)

export const formatPrice = (n) => `${Number(n).toLocaleString('en')} ${site.currency}`

const waNumber = () => String(site.contact.whatsapp).replace(/\D/g, '')

/** Opens a WhatsApp chat with the shop, with the message already typed in. Works on phone (app) and desktop (WhatsApp Web / Desktop). */
export const whatsappLink = (text) =>
  `https://api.whatsapp.com/send?phone=${waNumber()}${text ? `&text=${encodeURIComponent(text)}` : ''}`

export const instagramLink = () => `https://www.instagram.com/${site.contact.instagram}/`

/** Opens a direct-message chat with the shop on Instagram (Instagram cannot pre-fill DM text). */
export const instagramDmLink = () => `https://ig.me/m/${site.contact.instagram}`

/** Copies text to the clipboard; must be called directly inside a click handler. */
export function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => legacyCopy(text))
      return true
    }
  } catch {
    /* fall through */
  }
  return legacyCopy(text)
}

function legacyCopy(text) {
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

/** One line of an order message, e.g. "• Grenadine Burgundy (BM-001) × 1 — 50 ₪" */
export const tieOrderLine = (tie, qty = 1, L = (o, f) => o[f]) =>
  `• ${L(tie, 'name')} (${tie.id}) × ${qty} — ${formatPrice(tie.price * qty)}`

export const PATTERNS = ['solid', 'weave', 'twill', 'stripe', 'dots', 'check', 'herringbone', 'foulard']
