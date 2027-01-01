import faq from './data/faq.json'
import places from './data/places.json'
import { campaign, catalog, formatPrice, offer, ties } from './lib'
import { createSearch, tokenize } from './search'
import { findGift, giftFor, partyTies, rankPair, readOutfit, recommend, similarTo, suitsFor, suitsForShoes } from './stylist'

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
    code2: ties[ties.length >> 1]?.id,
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

/** Occasions planned ahead: worth asking about the season and the hour. */
const bigDay = ({ occasion }) => occasion === 'wedding' || occasion === 'ceremony'

/** Ties chosen for an outfit { suit, shirt, shoes, belt, dress, occasion, color, pattern, busy }, and what Bell asks next. `before` is his styling message until now. */
export function styled(outfit, shown = [], before) {
  if (outfit.want) {
    // "شو لون الكندرة؟": the answer depends on the suit, so that comes first
    if (!outfit.suit && outfit.want.some((w) => w === 'shoes' || w === 'shirt')) return { kind: 'style', outfit, ids: [], asks: 'suit', shown }
    const { want, ...rest } = outfit
    return { kind: 'style', outfit: rest, want, ids: [], asks: null, shown }
  }
  const news = ['shoes', 'belt', 'dress', 'season', 'time'].filter((k) => outfit[k] && (outfit[k] !== before?.outfit[k] || (k === 'shoes' && outfit.suit !== before.outfit.suit)))
  if (outfit.party) {
    const asks = !outfit.suit && !outfit.wears ? 'partySuit' : !outfit.men ? 'menSuit' : null
    const ids = asks ? [] : partyTies(outfit, shown)
    return { kind: 'style', outfit, ids, asks, news, shown: [...shown, ...ids.slice(0, 1)] }
  }
  if (outfit.compare) {
    const ids = rankPair(outfit.compare, outfit)
    const asks = outfit.suit || outfit.wears ? null : outfit.gift ? 'giftWears' : 'compare'
    return { kind: 'style', outfit, ids, asks, shown }
  }
  if (outfit.gift) {
    const missing = outfit.gift === true ? 'giftTo' : !outfit.suit && !outfit.wears ? 'giftWears' : null
    if (missing) return { kind: 'style', outfit, ids: [], asks: missing, shown }
    return { kind: 'style', outfit, ...recommend(outfit, shown), asks: null, news, again: Boolean(before?.outfit.gift && before.ids.length), shown: [...shown, ...recommend(outfit, shown).ids] }
  }
  const { ids, near } = recommend(outfit, shown)
  const asks = !outfit.suit ? 'suit' : !outfit.shirt ? 'shirt' : !outfit.occasion ? 'occasion' : outfit.mourning ? null : !outfit.shoes ? 'shoes' : bigDay(outfit) && !outfit.season && !outfit.time && !outfit.when ? 'when' : null
  // the same suit: no need to repeat the advice; the same ties too: no need to show them again
  const again = Boolean(before?.ids.length) && before.outfit.suit === outfit.suit
  const same = again && Boolean(asks) && ids.join() === before.ids.join()
  // only the shoes are new: the advice about the tie was given already
  const repeat = again && news.length > 0 && before.outfit.color === outfit.color
  return { kind: 'style', outfit, ids, near, asks, again, same, news, repeat, shown: [...shown, ...ids] }
}

const DONT_KNOW = /مش عارف|مش متأكد|ما بعرف|مابعرف|بعرفش|لسا ما|not sure|don['’]?t know|no idea|idk/i

/** The outfit after a tap on one of the choices. */
export function chosen(outfit, type, id) {
  if (type === 'giftTo') return { ...outfit, gift: id, ...(findGift(id).occasion && { occasion: findGift(id).occasion }) }
  if (type === 'partySuit') return id === 'any' ? { ...outfit, wears: 'any' } : { ...outfit, suit: id, wears: undefined }
  if (type === 'menSuit') return { ...outfit, men: id }
  if (type === 'when') {
    const [season, time] = id.split('-')
    return id === 'any' ? { ...outfit, when: 'any' } : { ...outfit, season, time }
  }
  if (type === 'giftWears' || type === 'compare') return id === 'any' || id === 'casual' ? { ...outfit, ...wearsLike(outfit, id) } : { ...outfit, suit: id }
  return { ...outfit, [type]: id, ...(type === 'dress' && { color: undefined }) }
}
const wearsLike = (outfit, wears) => ({ wears, suit: undefined, ...(wears === 'casual' && !outfit.occasion && { occasion: 'casual' }) })
export const startGift = () => styled({ gift: true })
export const startParty = () => styled({ party: true, occasion: 'wedding' })

const GIFT = new Set(['هدية', 'هديه', 'هدايا', 'اهدي', 'اهديه', 'اهديها', 'عيد ميلاد', 'gift', 'gifts', 'present', 'birthday'].flatMap(tokenize).filter((w) => w !== 'عيد'))
const isGiftWord = (w) => GIFT.has(w) || GIFT.has(w.replace(/^[لبوع]/, ''))
// a tie for her: no question about his suits
const FOR_HER = /(?:^|\s)ل?(?:مرتي|زوجتي|خطيبتي|امي|أمي|إمي|اختي|أختي|بنتي|صاحبتي)(?=\s|$|[؟?.،])|\b(?:wife|fianc[eé]e|mom|mum|mother|sister|daughter|girlfriend)\b/i
const HE_WEARS = /(?:^|\s)(?:و|ب)?(?:هو\s+)?(?:بي?لبس|يلبس|لابس)|\bwears?\b|\bwearing\b/i
const CASUAL = /كاجوال|كاجول|جينز|سبور|بدون بدل|ما\s*ب?ي?لبس(?:ش)?\s+(?:ال)?بدل|casual|jeans|no suit|(?:doesn|don)['’]?t wear (?:a )?suit/i
const ANYTHING = /كل شي|كلشي|اي شي|أي شي|عادي|anything|everything|whatever/i
// about himself, not about who gets the gift
const MINE = /بدلتي|طقمي|قميصي|كندرتي|حذائي|(?:^|\s)(?:انا|أنا)\s+(?:لابس|بلبس)|\bmy (?:own |navy |black |grey |gray |blue |brown |beige |white )*(?:suit|shirt|shoes)|\bi['’]?m wearing/i

/** Codes in a message, also written "t 5702", "وT5702" or "T٥٧٠٢". */
const codesIn = (text) => {
  const latin = text.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  return [...new Set([...latin.matchAll(/(?<![a-z0-9])t[\s-]?(\d{4})(?!\d)/gi)].map((m) => `T${m[1]}`))]
}
const inShop = (id) => ties.some((x) => x.id === id)
const notComparing = (style) => (style?.outfit.compare ? { ...style, asks: style.asks === 'compare' ? null : style.asks, outfit: { ...style.outfit, compare: undefined } } : style)

/** "T5702 ولا T5203؟": the better of two ties (three at most) for what he wears, and what he adds right after. */
function comparing(text, codes, best, { style, fresh }) {
  const pair = codes.filter(inShop).slice(0, 3)
  // a question about delivery in between doesn't lose the thread, while he still has to say what he wears
  const now = style?.outfit.compare && (fresh || (style.asks && text.trim().split(/\s+/).length <= 3)) ? style : null
  if (pair.length < 2 && (!now || codes.length)) return null
  // the codes are out of the way, so "مع كحلي" is his suit
  const rest = codes.length ? text.replace(/t[\s-]?[\d٠-٩]{4}/gi, ' ') : text
  const said = readOutfit(rest, pair.length > 1 || now.asks ? 'suit' : null, style?.outfit.occasion)
  if (!pair.length && (said.more || said.tie.length || said.want.length)) return null
  // "بدلتي كحلي" after the choice was made: he moved on to his own outfit
  if (!pair.length && !now.asks && said.suit && MINE.test(text)) return null
  const clothes = said.suit || said.shirt || said.shoes || said.dress || said.season || said.time || CASUAL.test(text)
  if (!pair.length && !clothes && (!fresh || (best.n >= 2 && !['choose', 'okay'].includes(best.item.id)))) return null
  const before = style?.outfit.gift && (!fresh || MINE.test(text)) ? {} : style?.outfit ?? {}
  const next = { ...before, ...pick(said, ['suit', 'shirt', 'shoes', 'belt', 'dress', 'occasion', 'season', 'time']), busy: said.busy || before.busy }
  for (const k of ['color', 'pattern', 'code', 'want', 'mourning', 'party', 'men']) delete next[k]
  if (next.gift === true) delete next.gift
  if (pair.length > 1) next.compare = pair
  if (CASUAL.test(rest)) Object.assign(next, wearsLike(next, 'casual'))
  else if (now?.asks && !next.suit && (DONT_KNOW.test(rest) || ANYTHING.test(rest) || said.shirt || said.shoes || said.dress || said.occasion)) next.wears = 'any'
  if (!pair.length && JSON.stringify(next) === JSON.stringify({ ...now.outfit, busy: now.outfit.busy })) return null
  return styled(next)
}

// the men with the groom: "شباب العريس", "العريس وصحابه", "groomsmen". "مرحبا شباب" alone is only a greeting
const MEN = /شباب(?:ه|و|ي|نا|هم)?|[أا]?شابين(?:ه|ي)?|شبين(?:ه|ي)?|(?:ا|أ)?صحاب(?:ه|و|ي)?|(?:ا|أ)صدقا(?:ء|ئه|ئي)?|رفقات(?:ه|ي)|(?:ا|أ)?خوت(?:ه|ي)|بدلاتهم|بدلهم|groomsmen|groomsman|best m[ae]n|ushers|(?:his |my )?friends|the (?:men|guys|others)|theirs|their suits/gi
const GROOM = /عريس|\bgroom\b|عرسي/i
const PARTY = /[أا]شابين|شبين|groomsm[ae]n|best m[ae]n|\bushers\b/i
const EVERYONE = /كلهم|كلنا|الكل|everyone|all of (?:us|them)|we all|they all/i
const SAME = /نفس|زي(?:ه|ي|و| العريس)|مثل(?:ه|ي|و| العريس)|\bsame\b/i
const noParty = (style) => (style?.outfit.party ? undefined : style)

/** The groom and the men with him: his suit, their suits, then a special tie for him and matching ones for them. */
function partying(text, best, { style, fresh }) {
  const starts = PARTY.test(text) || (GROOM.test(text) && text.search(MEN) >= 0)
  const now = style?.outfit.party && (fresh || (style.asks && text.trim().split(/\s+/).length <= 3)) ? style : null
  if (!starts && !now) return null
  const asked = now?.asks
  const said = readOutfit(text, null, 'wedding')
  const next = { ...(now?.outfit ?? { party: true, occasion: 'wedding' }), ...pick(said, ['dress', 'season', 'time']) }
  // "ties for the groom in navy": the colour is his suit's, unless it stands right next to the word
  const suitIn = (part) => readOutfit(part.replace(/ربطات|كرافات|\bties\b/gi, ' '), 'suit', 'wedding').suit
  // "العريس كحلي والشباب رمادي": what comes after the men is theirs
  const at = [...text.matchAll(MEN)].map((m) => m.index)
  const split = at.reverse().find((i) => suitIn(text.slice(0, i)) && suitIn(text.slice(i)))
  // his tie's colour: "ربطة العريس خضرا"
  const beside = text.match(/(?:ربطات|كرافات)\s+(\S+)/)?.[1] ?? text.match(/(\S+)\s+ties\b/i)?.[1]
  const color = split !== undefined ? null : beside && readOutfit(beside).tie[0] ? readOutfit(beside).tie[0] : /ربط(?:ة|ته|تو)|كراف(?:ة|ته)|\btie\b/i.test(text) ? said.tie[said.tie.length - 1] : null
  if (color) next.color = color
  const dressed = said.dress && !said.suit && !said.garments.has('suit')
  const suit = color || dressed ? said.suit : suitIn(text)
  const dontKnow = DONT_KNOW.test(text) || ANYTHING.test(text)
  if (split !== undefined) Object.assign(next, { suit: suitIn(text.slice(0, split)), men: suitIn(text.slice(split)) })
  else if (suit && EVERYONE.test(text)) Object.assign(next, { suit, men: 'same' })
  else if (suit && (asked === 'menSuit' || (now && at.length))) next.men = suit
  else if (suit) next.suit = suit
  else if (asked === 'partySuit' && dontKnow) next.wears = 'any'
  else if (asked === 'menSuit' && (SAME.test(text) || dontKnow)) next.men = SAME.test(text) ? 'same' : 'any'
  if (next.suit) delete next.wears
  if (starts && SAME.test(text) && !next.men) next.men = 'same'
  if (now && said.more) return styled(now.outfit, now.shown)
  // nothing about the wedding: a question about something else
  if (!starts && JSON.stringify(next) === JSON.stringify(now.outfit)) return null
  if (!starts && !suit && best.n >= 2 && !['choose', 'okay', 'gift'].includes(best.item.id) && next.men === now.outfit.men) return null
  return styled(next, [], now)
}

/** The gift helper: who is it for, what does he wear, then three ties. Null when the message isn't about a gift. */
function gifting(text, words, best, { style, fresh }) {
  const isGift = words.some(isGiftWord)
  const to = giftFor(words)
  // a question about delivery in between doesn't lose the thread
  const now = style?.outfit.gift && (fresh || (to && style.asks === 'giftTo')) ? style : null
  if ((!isGift && !now) || (!isGift && MINE.test(text)) || words.some((w) => /^t\d{4}$/.test(w))) return null
  // "ما بيلبس بدلات" is about him, not about what the shop sells
  if (best.n >= 2 && !CASUAL.test(text) && !['gift', 'choose', 'how-to-order', 'hello', 'stock'].includes(best.item.id)) return null
  const asked = isGift && !now ? null : now.asks
  const heWears = asked === 'giftWears' || HE_WEARS.test(text)
  const said = readOutfit(text, heWears ? 'suit' : null, now?.outfit.occasion)
  const dontKnow = DONT_KNOW.test(text)
  const short = words.length <= 3 && best.n < 2
  const next = now && !(isGift && to) ? { ...now.outfit } : { gift: true }

  if (to) Object.assign(next, chosen(next, 'giftTo', to))
  else if (next.gift === true && FOR_HER.test(text)) Object.assign(next, { gift: 'other', wears: 'any' })
  else if (asked === 'giftTo' && !isGift && !said.suit && (dontKnow || short)) next.gift = 'other'
  const news = pick(said, ['suit', 'shirt', 'occasion', 'pattern', 'season', 'time'])
  const color = said.garments.has('tie') || !heWears ? said.tie[said.tie.length - 1] : null
  if (CASUAL.test(text)) Object.assign(next, wearsLike(next, 'casual'))
  else {
    Object.assign(next, news)
    if (asked === 'giftWears' && !said.suit && (dontKnow || ANYTHING.test(text) || said.shirt || said.occasion || (short && !color && !to))) next.wears = 'any'
  }
  if (color) next.color = color
  // nothing new about the gift: something else, or "show me others"
  if (!isGift && JSON.stringify(next) === JSON.stringify(now.outfit)) return null
  return styled(next, [], now)
}

/** Is the message about matching clothes? `style` is his last styling message, `fresh` when it was the very last one. */
function styling(text, best, { last, style, fresh }) {
  // the gift was for someone else: his own clothes start from the beginning
  if (style?.outfit.gift && (!fresh || MINE.test(text)) && !readOutfit(text).more) (style = undefined), (fresh = false)
  const asked = fresh ? style.asks : last === 'choose' ? 'suit' : null
  const before = style?.outfit ?? {}
  const said = readOutfit(text, asked, before.occasion)
  // "مش عارف" about the shoes: he suggests some
  if (asked === 'shoes' && style.outfit.suit && DONT_KNOW.test(text)) return styled({ ...style.outfit, want: ['shoes'] }, style.shown)
  if (asked === 'when' && !said.season && !said.time && (DONT_KNOW.test(text) || ANYTHING.test(text))) return styled({ ...before, when: 'any' }, [], style)
  const color = said.mourning ? 'black' : said.tie[said.tie.length - 1]
  const wears = said.suit || said.shirt || said.shoes || said.belt || said.dress
  // a clear question about something else (price, delivery) wins, unless clothes are named
  const other = best.n >= 2 && (!['choose', 'gift', 'how-to-order', 'stock', 'okay', 'hello', 'exchange'].includes(best.item.id) || (best.item.id === 'exchange' && best.n >= 5 && !said.suit && !said.shirt && !said.shoes))

  // "مساء الخير" is a greeting, not an evening out
  if (best.item?.id === 'hello' && best.n >= 2 && (said.occasion === 'evening' || said.time) && !said.garments.size && !color) return null
  // "which suit goes with a burgundy tie?"
  if (color && said.garments.has('suit') && !said.suit && said.which) return { kind: 'suits', color, ids: suitsFor(color) }
  const fromMessage = pick(said, ['suit', 'shirt', 'shoes', 'belt', 'dress', 'occasion', 'pattern', 'season', 'time', 'code'])
  // "which suit goes with brown shoes?"
  if (said.want.includes('suit') && said.shoes) return { kind: 'suits', shoes: said.shoes, ids: suitsForShoes(said.shoes) }
  const want = said.want.filter((w) => w !== 'suit')
  if (want.length && !color) return styled({ ...before, ...fromMessage, want }, style?.shown)
  // "شو بلبق مع فستان العروس؟", "بتعرف على لون الفستان؟"
  const open = !color && said.open.find((g) => g !== 'dress' ? !before[g] : true)
  if (open && !(open === 'suit' && !wears)) return { kind: 'style', outfit: { ...before, ...fromMessage }, ids: [], asks: open, shown: style?.shown ?? [] }
  if (wears) {
    const next = { ...before, ...fromMessage, busy: said.busy || before.busy }
    if (said.dress && !color) next.color = undefined
    else if (color) next.color = color
    // an old chat, where the dress was kept as the tie's colour
    if (next.dress === true) next.dress = undefined
    // he showed navy ties, and the visitor meant a navy suit
    else if (said.suit && !before.mourning && (before.color === said.suit || !fresh)) next.color = undefined
    if (!said.code) delete next.code
    return styled(next, [], style)
  }
  // "الجرابات سودا"
  if (said.extras.length && !color) return styled({ ...before, want: said.extras }, style?.shown)
  if (other) return null
  if (style && (said.more && (fresh || best.item?.id !== 'exchange'))) return styled(before, style.shown, style)
  if (!color && ((said.wearing && said.which) || ((said.garments.has('suit') || said.garments.has('shirt')) && (said.matching || best.item?.id === 'choose')))) {
    const next = { ...before, ...pick(said, ['occasion', 'pattern', 'season', 'time']) }
    return next.suit ? styled(next, style?.shown) : { kind: 'style', outfit: next, ids: [], asks: 'suit', shown: [] }
  }
  if (said.code) return before.suit ? styled({ ...before, code: said.code }, [], style) : null
  // "شي للصيف", "بالنهار": not "بتفتحوا بالليل؟"
  const when = (said.season || said.time) && (style || said.occasion || said.garments.has('tie') || said.matching || (said.season && text.trim().split(/\s+/).length <= 3))
  if (when || said.occasion || (color && (before.suit || color === 'pink' || said.mourning)) || (said.pattern && before.suit)) {
    if (best.n >= 5 && best.item.id === 'how-to-order') return null
    return styled({ ...before, code: undefined, ...pick(said, ['occasion', 'pattern', 'season', 'time']), ...(color ? { color } : {}), mourning: said.mourning }, [], style)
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

/** The language a message is written in; null when it doesn't tell ("T5601", "ok", one word like "navy"). */
export function languageOf(text) {
  if (/[\u0621-\u064A]/.test(text)) return 'ar'
  return (text.match(/(?<![\p{L}\p{N}])[a-z]{2,}(?![\p{L}\p{N}])/giu) ?? []).length >= 2 ? 'en' : null
}

/** What Bell says back; `last` is the answer he gave just before, `lastCity` the city in it, `place` the answer about the visitor's own city, `style` his latest styling message.
 * A list of { kind: 'answer', id, city? } | { kind: 'style', outfit, ids, asks } | { kind: 'suits', color | shoes, ids } | { kind: 'ties', ids, missing?, instead? } | { kind: 'unknown', text } */
export function reply(text, context) {
  const out = answer(text, context)
  const best = bestMatch(wordsOf(text))
  // a style question ("where should the tip land?", "what's black tie?"): the guide's answer first, even when it names colours or clothes
  if (best.item?.group !== 'style' || best.n < 4 || codesIn(text).length) return out
  const guide = { kind: 'answer', id: best.item.id }
  // ties picked for what he named come after it; a question about the rules themselves needs none
  const picks = best.item.id === 'style-basis' ? [] : out.filter((m) => (m.kind === 'style' && m.ids.length) || m.kind === 'suits')
  return [guide, ...picks]
}

// "توصيييييل" → "توصيل"
const wordsOf = (text) => tokenize(text.replace(/(\p{L})\1{2,}/gu, '$1'))
const bestMatch = (words) =>
  index
    .map(({ item, keys }) => ({ item, n: score(keys, words) }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - weak(b) - (a.n - weak(a)))[0] ?? { n: 0 }

function answer(text, { last, lastCity, place: home, style, fresh } = {}) {
  const words = wordsOf(text)
  // a code that isn't in the shop (any more): say so, and show the closest ones
  const codes = codesIn(text)
  if (codes.length && !codes.some(inShop)) return [{ kind: 'ties', ids: similarTo(codes[0]), missing: codes[0] }]
  const best = bestMatch(words)
  const compared = comparing(text, codes, best, { style, fresh })
  if (compared) return [compared]
  // two codes, but only one is in the shop: no comparing needed
  const gone = codes.find((c) => !inShop(c))
  if (gone) return [{ kind: 'ties', ids: codes.filter(inShop), missing: gone, instead: true }]
  style = notComparing(style)
  const party = codes.length ? null : partying(text, best, { style, fresh })
  if (party) return [party]
  if (style?.outfit.party) (style = noParty(style)), (fresh = false)
  const gift = gifting(text, words, best, { style, fresh })
  // "can I order a tie as a gift?": yes, and who is it for
  const canI = gift?.asks === 'giftTo' && /بقدر|بنقدر|ممكن|فيني|كيف|\bcan\b|\bhow\b/i.test(text)
  if (canI) return [{ kind: 'answer', id: 'gift' }, gift]
  const outfit = gift ?? styling(text, best, { last, style, fresh })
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
  // "ربطة" or "ties" with a word or two he didn't follow ("black ties" when none are in): help him choose
  if (words.length <= 2 && words.some((w) => TIE_WORDS.has(w))) return [{ kind: 'answer', id: 'choose' }]
  // only emoji or marks: a thumbs-up is "okay", a heart or a fire a thank-you
  if (!/[\p{L}\p{N}]/u.test(text)) return [{ kind: 'answer', id: /[👍👌✅]/u.test(text) ? 'okay' : /[❤♥😍🥰🔥👏🙏😘💯]/u.test(text) ? 'thanks' : 'lost' }]
  // a number alone, or one word of keyboard mash ("asdfgh"): there's nothing to send on to the team
  if (/^\s*\d+\s*$/.test(text) || /^\s*[a-z]{4,}\s*$/i.test(text) && !/[aeiouy]/i.test(text.replace(/^./, ''))) return [{ kind: 'answer', id: 'lost' }]
  return [{ kind: 'unknown', text }]
}

const TIE_WORDS = new Set(['ربطه', 'ربطة', 'ربطات', 'ربطتي', 'كرافه', 'كرافة', 'كرافات', 'tie', 'ties', 'necktie', 'neckties', 'rab6a', 'rabta'])
