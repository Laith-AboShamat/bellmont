import { site } from './lib'

/**
 * Optional visitor analytics with Google Analytics 4 — no backend needed.
 * Put your GA4 Measurement ID (G-XXXXXXX) in src/data/site.json → analytics.ga4.
 * With no ID nothing is loaded and every call here does nothing.
 */
const ID = site.analytics?.ga4?.trim()
let started = false

/**
 * Vercel Web Analytics and Speed Insights (two tabs in Vercel): what may be reported.
 * Order links are never reported, because the order and the customer's details are inside the link.
 * Other pages are sent as a plain address, without anything after ? or #.
 */
export function cleanVisit(event) {
  const { origin, pathname } = new URL(event.url, window.location.origin)
  if (/^\/(o|order)\/?$/.test(pathname)) return null
  return { ...event, url: origin + pathname }
}

export function initAnalytics() {
  if (!ID || started || typeof window === 'undefined') return
  started = true
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    window.dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', ID, { send_page_view: false, page_location: window.location.origin + window.location.pathname })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`
  document.head.appendChild(s)
}

export function track(event, params = {}) {
  // never report order-link pages: their address carries customer details
  if (!ID || !window.gtag || window.location.pathname.startsWith('/order')) return
  window.gtag('event', event, params)
}

export const trackPage = (path) => track('page_view', { page_path: path, page_location: window.location.origin + path })

/** GA4 ecommerce item from a tie. */
export const gaItem = (tie, qty = 1) => ({ item_id: tie.id, item_name: tie.name, item_category: tie.collection, price: tie.price, quantity: qty })
