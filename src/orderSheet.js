import { site } from './lib'
import { track } from './analytics'

const sent = new Set()

/**
 * Saves the order to the Bellmont Google Sheet (google-sheet/Code.gs) via its web-app URL.
 * Fire-and-forget: never blocks or breaks sending the order to the chat.
 */
export function saveOrderToSheet({ orderId, date, lang, items, total, customer, link, channel }) {
  const key = `${orderId}|${channel}`
  if (sent.has(key)) return
  sent.add(key)
  track('order_sent', { channel, value: total, currency: site.currencyCode, transaction_id: orderId })

  const url = site.ordersSheetUrl
  if (!url) return
  const body = JSON.stringify({
    orderId,
    date: date.toISOString(),
    lang,
    channel,
    total,
    link,
    customer,
    // the shop's own (English) names, whatever language the customer used
    items: items.map(({ tie, qty }) => ({ id: tie.id, name: tie.name, qty, price: tie.price })),
  })
  try {
    // text/plain + no-cors = a "simple" request Apps Script accepts without CORS preflight
    fetch(url, { method: 'POST', mode: 'no-cors', keepalive: body.length < 60000, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }).catch(() => {})
  } catch {
    /* offline etc. — the chat message still carries the order */
  }
}
