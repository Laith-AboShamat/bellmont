import faq from './data/faq.json'
import { campaign, catalog, formatPrice, offer, ties } from './lib'
import { createSearch, tokenize } from './search'

/** Bell's brain: finds the ready answer (src/data/faq.json) or the ties a visitor is asking about. Nothing leaves the browser. */

export { faq }
export const findAnswer = (id) => faq.items.find((x) => x.id === id)

/** "50 ₪", or "50 ₪ – 70 ₪" when prices differ */
const range = (list) => {
  if (!list.length) return ''
  const [a, b] = [Math.min(...list), Math.max(...list)]
  return a === b ? formatPrice(a) : `${formatPrice(a)} – ${formatPrice(b)}`
}
const normal = ties.filter((x) => !x.special)
const specials = ties.filter((x) => x.special)

/** The answer in the visitor's language, with today's prices and offer filled in. */
export function answerText(item, L) {
  const text = (!offer && L(item, 'aNoOffer')) || L(item, 'a')
  const values = {
    normal: range(ties.map((x) => x.compareAt ?? x.price)),
    price: range(normal.map((x) => x.price)),
    specialPrice: range((specials.length ? specials : normal).map((x) => x.price)),
    percent: offer?.percent,
    special: offer?.specialPercent,
    offerName: L(campaign, 'offerName'),
    code: ties[0]?.id,
  }
  return text.replace(/\{(\w+)\}/g, (_, k) => values[k] ?? '')
}

// every keyword as normalised words; "how much" stays a two-word phrase
const index = faq.items.map((item) => ({ item, keys: item.words.map(tokenize).filter((k) => k.length) }))

const score = (keys, words) => {
  let total = 0
  const used = new Set()
  for (const key of keys) {
    const id = key.join(' ')
    if (used.has(id)) continue
    if (key.length > 1) {
      if (` ${words.join(' ')} `.includes(` ${id} `)) (total += 5), used.add(id)
    } else if (words.includes(id)) (total += 2), used.add(id)
    else if (id.length >= 4 && words.some((w) => w.length >= 4 && (w.startsWith(id) || (w.length >= 5 && id.startsWith(w))))) (total += 1), used.add(id)
  }
  return total
}

const vocab = (list) => new Set(list.flatMap((x) => [x.name, x.name_ar, ...(x.words ?? [])].flatMap(tokenize)))
const looks = vocab([...catalog.colors, ...catalog.patterns])
const shades = new Set(['dark', 'light', 'غامق', 'غامقة', 'داكن', 'فاتح', 'فاتحة'].flatMap(tokenize))
const occasionKeys = catalog.occasions.map((o) => ({ id: o.id, words: new Set((o.words ?? []).flatMap(tokenize)) }))
const search = createSearch(ties, catalog)

const pickSome = (list, n = 3) => [...list].sort(() => Math.random() - 0.5).slice(0, n).map((x) => x.id)
export const tiesFor = (occasion) => pickSome(ties.filter((x) => x.style?.occasions?.includes(occasion)))

/** Ties named by code, colour, pattern or occasion; null when the message is about something else. */
function findTies(words) {
  const code = words.find((w) => /^t\d{4}$/.test(w))
  if (code) return ties.filter((x) => x.id.toLowerCase() === code).map((x) => x.id)
  const look = words.filter((w) => looks.has(w))
  const wanted = occasionKeys.filter((o) => words.some((w) => o.words.has(w))).map((o) => o.id)
  if (!look.length && !wanted.length) return null
  const shade = words.filter((w) => looks.has(w) || shades.has(w)).join(' ')
  let found = ties
  if (look.length) {
    found = ties.filter(search(shade))
    // nothing with all of it (red + striped): show the nearest, starting with the first word
    for (const q of [look.join(' '), ...look]) if (!found.length) found = ties.filter(search(q))
  }
  const both = wanted.length ? found.filter((x) => wanted.some((o) => x.style?.occasions?.includes(o))) : found
  return pickSome(both.length ? both : found)
}

const WITH_TIES = ['price', 'stock', 'choose', 'gift', 'hello', 'how-to-order']

const PLAIN = ['hello', 'how-to-order']
// "how much is delivery" is about delivery, "cancel my order" about cancelling: these two step back for a clearer topic
const weak = ({ item }) => ({ price: 3.5, 'how-to-order': 1.5 })[item.id] ?? 0

/** What Bell says back: a list of { kind: 'answer', id } | { kind: 'ties', ids } | { kind: 'unknown', text } */
export function reply(text) {
  const words = tokenize(text)
  const best = index
    .map(({ item, keys }) => ({ item, n: score(keys, words) }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - weak(b) - (a.n - weak(a)))[0] ?? { n: 0 }
  const found = findTies(words)
  const known = best.n >= 2 || (best.n === 1 && !found)
  if (known && (best.n >= 5 && PLAIN.includes(best.item.id) || !(found?.length && WITH_TIES.includes(best.item.id)))) return [{ kind: 'answer', id: best.item.id }]
  if (found?.length) return known && best.item.id === 'price' ? [{ kind: 'answer', id: 'price' }, { kind: 'ties', ids: found }] : [{ kind: 'ties', ids: found }]
  return [{ kind: 'unknown', text }]
}
