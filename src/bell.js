import faq from './data/faq.json'
import places from './data/places.json'
import { campaign, catalog, formatPrice, offer, ties } from './lib'
import { createSearch, tokenize } from './search'
import { readOutfit, recommend, suitsFor } from './stylist'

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
export function answerText(item, L, city) {
  const text = (!offer && L(item, 'aNoOffer')) || L(item, 'a')
  const values = {
    city: city ? L(city, 'name') : '',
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

/** One letter missing, extra or different: "توصييل", "delivry". */
const nearly = (a, b) => {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  const [x, y] = [a.slice(i), b.slice(i)]
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1)
}

const score = (keys, words) => {
  let total = 0
  const used = new Set()
  for (const key of keys) {
    const id = key.join(' ')
    if (used.has(id)) continue
    if (key.length > 1) {
      if (` ${words.join(' ')} `.includes(` ${id} `)) (total += 5), used.add(id)
    } else if (words.includes(id)) (total += 2), used.add(id)
    else if (id.length >= 4 && words.some((w) => w.length >= 4 && (w.startsWith(id) || (w.length >= 5 && (id.startsWith(w) || (id.length >= 5 && nearly(w, id))))))) (total += 1), used.add(id)
  }
  return total
}

const vocab = (list) => new Set(list.flatMap((x) => [x.name, x.name_ar, ...(x.words ?? [])].flatMap(tokenize)))
const looks = vocab([...catalog.colors, ...catalog.patterns])
const shades = new Set(['dark', 'light', 'غامق', 'غامقة', 'داكن', 'فاتح', 'فاتحة'].flatMap(tokenize))
const occasionKeys = catalog.occasions.map((o) => ({ id: o.id, words: new Set((o.words ?? []).flatMap(tokenize)) }))
const search = createSearch(ties, catalog)

const pickSome = (list, n = 3) => [...list].sort(() => Math.random() - 0.5).slice(0, n).map((x) => x.id)

/** Ties chosen for an outfit { suit, shirt, occasion, color, pattern, busy }, and what Bell asks next. `before` is his styling message until now. */
export function styled(outfit, shown = [], before) {
  const { ids, near } = recommend(outfit, shown)
  const asks = !outfit.suit ? 'suit' : !outfit.shirt ? 'shirt' : !outfit.occasion ? 'occasion' : null
  // the same suit: no need to repeat the advice; the same ties too: no need to show them again
  const again = Boolean(before?.ids.length) && before.outfit.suit === outfit.suit
  const same = again && Boolean(asks) && ids.join() === before.ids.join()
  return { kind: 'style', outfit, ids, near, asks, again, same, shown: [...shown, ...ids] }
}

/** Is the message about matching clothes? `style` is his last styling message, `fresh` when it was the very last one. */
function styling(text, best, { last, style, fresh }) {
  const asked = fresh ? style.asks : last === 'choose' ? 'suit' : null
  const said = readOutfit(text, asked)
  const before = style?.outfit ?? {}
  const color = said.mourning ? 'black' : said.tie[said.tie.length - 1]
  const wears = said.suit || said.shirt || said.dress
  // a clear question about something else (price, delivery) wins, unless clothes are named
  const other = best.n >= 2 && !['choose', 'gift', 'how-to-order', 'stock', 'okay', 'hello', 'exchange'].includes(best.item.id)

  // "مساء الخير" is a greeting, not an evening out
  if (best.item?.id === 'hello' && best.n >= 2 && said.occasion === 'evening' && !said.garments.size && !color) return null
  // "which suit goes with a burgundy tie?"
  if (color && said.garments.has('suit') && !said.suit && said.which) return { kind: 'suits', color, ids: suitsFor(color) }
  if (wears) {
    const next = { ...before, ...pick(said, ['suit', 'shirt', 'occasion', 'pattern', 'code']), busy: said.busy || before.busy }
    if (said.dress && !color) Object.assign(next, { color: said.dress, dress: true })
    else if (color) Object.assign(next, { color, dress: false })
    // he showed navy ties, and the visitor meant a navy suit
    else if (said.suit && (before.color === said.suit || !fresh)) Object.assign(next, { color: undefined, dress: false })
    if (!said.code) delete next.code
    return styled(next, [], style)
  }
  if (other) return null
  if (style && (said.more && (fresh || best.item?.id !== 'exchange'))) return styled(before, style.shown, style)
  if (!color && ((said.wearing && said.which) || ((said.garments.has('suit') || said.garments.has('shirt')) && (said.matching || best.item?.id === 'choose')))) {
    const next = { ...before, ...pick(said, ['occasion', 'pattern']) }
    return next.suit ? styled(next, style?.shown) : { kind: 'style', outfit: next, ids: [], asks: 'suit', shown: [] }
  }
  if (said.code) return before.suit ? styled({ ...before, code: said.code }) : null
  if (said.occasion || (color && (before.suit || color === 'pink' || said.mourning)) || (said.pattern && before.suit)) {
    if (best.n >= 5 && best.item.id === 'how-to-order') return null
    return styled({ ...before, code: undefined, ...pick(said, ['occasion', 'pattern']), ...(color ? { color, dress: false } : {}), mourning: said.mourning }, [], style)
  }
  return null
}
const pick = (from, keys) => Object.fromEntries(keys.filter((k) => from[k]).map((k) => [k, from[k]]))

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

const placeList = ['deliver', 'ask'].flatMap((kind) =>
  places[kind].flatMap(([name, name_ar, ...more]) => [name, name_ar, ...more].map((x) => ({ kind, city: { name, name_ar }, key: tokenize(x).join(' ') }))),
)
/** A city in the message, also written with a letter in front (لنابلس، بنابلس، عنابلس) or with a small typo. The longest name wins. */
function findPlace(words) {
  const bare = words.map((w) => (/^[لبعوه]/.test(w) && w.length > 3 ? w.slice(1).replace(/^(?:ال|لل)(?=.{3})/, '') : w))
  const texts = [words, bare, bare.map((w) => w.replace(/^ل(?=.{3})/, ''))].map((list) => ` ${list.join(' ')} `)
  const exact = placeList.filter((p) => texts.some((x) => x.includes(` ${p.key} `))).sort((a, b) => b.key.length - a.key.length)[0]
  return exact ?? placeList.find((p) => p.key.length >= 5 && !p.key.includes(' ') && [...words, ...bare].some((w) => w.length >= 5 && nearly(w, p.key)))
}

const DELIVERY = ['delivery', 'city', 'city-ask', 'city-cost', 'area']
// little words that say nothing about the place itself: "على نابلس", "انا من عورتا"
const FILLER = new Set(['على', 'ع', 'من', 'انا', 'في', 'الى', 'لل', 'ل', 'ب', 'قرية', 'مدينة', 'منطقة', 'ساكن', 'طيب', 'و', 'i', 'am', 'in', 'from', 'to', 'im', 'the', 'live'].flatMap(tokenize))
const QUESTION = new Set(['شو', 'كيف', 'ليش', 'مين', 'وين', 'متى', 'هل', 'عندكم', 'بدي', 'في', 'what', 'how', 'why', 'who', 'where', 'when', 'do', 'does', 'is', 'can', 'have'].flatMap(tokenize))
const NOT_PLACE = new Set(['مش', 'مو', 'عارف', 'عارفة', 'بعرف', 'ولا', 'خلص', 'بعدين', 'بسرعة', 'سريع', 'لسا', 'اليوم', 'بكرا', 'بفكر', 'هلأ', 'فاهم', 'not', 'sure', 'later', 'never', 'mind', 'today', 'tomorrow', 'fast', 'know', 'dont', 'nothing', 'idk'].flatMap(tokenize))
// "قديش؟" or "how long?" right after talking about delivery is still about delivery
const COST_OR_TIME = new Set(['قديش', 'قديه', 'كم', 'بكم', 'سعر', 'سعره', 'السعر', 'تكلفة', 'تكلفته', 'بتكلف', 'بكلف', 'متى', 'ايمتى', 'امتى', 'وقت', 'ايام', 'much', 'cost', 'price', 'long', 'when', 'days', 'time'].flatMap(tokenize))

const WITH_TIES = ['price', 'stock', 'choose', 'gift', 'hello', 'how-to-order']

const PLAIN = ['hello', 'how-to-order']
// "how much is delivery" is about delivery, "cancel my order" about cancelling: these two step back for a clearer topic
const weak = ({ item }) => ({ price: 3.5, 'how-to-order': 1.5, okay: 4, hello: 1.5 })[item.id] ?? 0

/** What Bell says back; `last` is the answer he gave just before, `lastCity` the city in it, `place` the answer about the visitor's own city, `style` his latest styling message.
 * A list of { kind: 'answer', id, city? } | { kind: 'style', outfit, ids, asks } | { kind: 'suits', color, ids } | { kind: 'ties', ids } | { kind: 'unknown', text } */
export function reply(text, { last, lastCity, place: home, style, fresh } = {}) {
  // "توصيييييل" → "توصيل"
  const words = tokenize(text.replace(/(\p{L})\1{2,}/gu, '$1'))
  const best = index
    .map(({ item, keys }) => ({ item, n: score(keys, words) }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - weak(b) - (a.n - weak(a)))[0] ?? { n: 0 }
  const outfit = styling(text, best, { last, style, fresh })
  if (outfit) {
    const place = findPlace(words)
    return [outfit, ...(place ? [{ kind: 'answer', id: place.kind === 'deliver' ? 'city' : 'city-ask', city: place.city }] : [])]
  }
  const found = findTies(words)
  const talkingDelivery = DELIVERY.includes(last)
  const place = findPlace(words)
  const placeAnswer = place && { kind: 'answer', id: place.kind === 'deliver' ? 'city' : 'city-ask', city: place.city }
  if (place && !found?.length) {
    if (best.n < 2 || ['delivery', 'price', 'shop', 'contact', 'hello', 'okay'].includes(best.item.id)) return [placeAnswer]
    return [{ kind: 'answer', id: best.item.id }, placeAnswer]
  }
  if (talkingDelivery && !found?.length) {
    const onlyCost = words.some((w) => COST_OR_TIME.has(w)) && (!best.item || ['price', 'delivery', 'size', 'okay', 'hello'].includes(best.item.id))
    if (onlyCost) return [lastCity ? { kind: 'answer', id: 'city-cost', city: lastCity } : { kind: 'answer', id: 'delivery' }]
    // a short message with no other meaning is most likely a village or a street we don't know by name
    const rest = text.trim().split(/\s+/).filter((w) => !tokenize(w).every((x) => FILLER.has(x)))
    if (best.n < 2 && rest.length && rest.length <= 3 && !words.some((w) => QUESTION.has(w) || NOT_PLACE.has(w)) && /\p{L}{2}/u.test(text) && !/[?؟]/.test(text)) {
      const name = rest.join(' ')
      return [{ kind: 'answer', id: 'area', city: { name, name_ar: name } }]
    }
  }
  // he already knows the city: no need to ask again
  if (best.item?.id === 'delivery' && home && !found?.length) return [home]
  const known = best.n >= 2 || (best.n === 1 && !found)
  if (known && (best.n >= 5 && PLAIN.includes(best.item.id) || !(found?.length && WITH_TIES.includes(best.item.id)))) return [{ kind: 'answer', id: best.item.id }]
  if (found?.length) return known && best.item.id === 'price' ? [{ kind: 'answer', id: 'price' }, { kind: 'ties', ids: found }] : [{ kind: 'ties', ids: found }, ...(place ? [placeAnswer] : [])]
  return [{ kind: 'unknown', text }]
}
