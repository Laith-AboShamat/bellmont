import data from './data/style.json'
import { catalog, ties } from './lib'
import { tokenize } from './search'

/**
 * Bell's sense of style: reads the suit, shirt, occasion and tie colour out of a message, and ranks the ties for them.
 * The advice itself (which colours go with which suit, and why) is in src/data/style.json.
 */

const key = (x) => tokenize(x).join(' ')
const norm = (list) => new Set(list.map(key))

// ── words ──────────────────────────────────────────────
const colorWords = new Map()
for (const c of catalog.colors) for (const w of [c.name, c.name_ar, ...(c.words ?? [])]) colorWords.set(key(w), c.id)
for (const c of data.colors) for (const w of [c.name, c.name_ar, ...c.words]) colorWords.set(key(w), c.id)
const patternWords = new Map(catalog.patterns.flatMap((p) => [p.name, p.name_ar, ...(p.words ?? [])].map((w) => [key(w), p.id])))
const occasionWords = new Map([
  ...catalog.occasions.flatMap((o) => (o.words ?? []).map((w) => [key(w), o.id])),
  ...Object.entries(data.occasionWords).flatMap(([id, list]) => list.map((w) => [key(w), id])),
])
const MOURNING = norm(data.mourning)

const GARMENTS = [
  ['suit', /^(?:و|ل|ب|ع)?(?:بدل(?:ه|تي|تو|ته|تك|ات)|طقم(?:ي|و|ه|ك)?|جاكيت(?:ي|و|ه)?|بليزر(?:ي)?|suits?|blazer|jacket|tuxedo)$/],
  ['shirt', /^(?:و|ل|ب|ع)?(?:قميص(?:ي|و|ه|ك)?|shirts?)$/],
  ['dress', /^(?:و|ل|ب|ع)?(?:فستان(?:ها)?|فساتين|dress|gown)$/],
  ['trousers', /^(?:و|ل|ب|ع)?(?:بنطلون(?:ي)?|بنطال|trousers|pants)$/],
  ['tie', /^(?:و|ل|ب|ع)?(?:ربط(?:ه|ات|تي)|كراف(?:ه|ات|ته|اته)|كرفات|ties?|necktie)$/],
]
const garment = (w) => GARMENTS.find(([, re]) => re.test(w))?.[0]
const MATCH = /^(?:ب|و|ي)?(?:[تي]?لبق|[تي]ليق|[تي]ناسب|[تي]نسق|تنسيق|[تي]مشي|[تي]زبط|احسن|افضل|match(?:es)?|goes?|best|pair)$/
const WEAR = /^(?:لابس|البس|بلبس|هلبس|wearing|wear)$/
const WITH = new Set(['مع', 'علي', 'ع', 'with'])
const MORE = norm(['غيرهم', 'غيرها', 'غيرو', 'غيره', 'غير', 'كمان', 'تانيين', 'ثانية', 'تانية', 'ثانيين', 'more', 'other', 'others', 'another', 'else', 'different', 'عجبتني', 'عجبوني', 'عجبني'])
const bare = (w) => (/^[ولبع]/.test(w) && w.length > 3 ? w.slice(1).replace(/^ال(?=.{3})/, '') : w)
const NOT = norm(['مش', 'مو', 'not'])
// "سودا" after "what colour is the shirt?" is about a tie: قميص is masculine
const FEMININE = norm(['سودا', 'سوداء', 'حمرا', 'حمراء', 'زرقا', 'زرقاء', 'خضرا', 'خضراء', 'بيضا', 'بيضاء'])
const isFeminine = (w) => FEMININE.has(w) || FEMININE.has(bare(w))
const ASKS_WHICH = norm(['شو', 'اي', 'ايش', 'what', 'which'])

const lookup = (map, w) => map.get(w) ?? map.get(bare(w))

export const colorOf = (id) => data.colors.find((c) => c.id === (id === 'light-grey' ? 'grey' : id))
const tieColor = (id) => (catalog.colors.some((c) => c.id === id) ? id : colorOf(id)?.like ?? (id === 'charcoal' ? 'grey' : id))
const suitColor = (id) => (data.suits[id] ? id : colorOf(id)?.like ?? id)
const shirtColor = (id) => (data.shirts[id] ? id : { 'light-grey': 'grey', charcoal: 'grey', silver: 'grey', beige: 'cream', gold: 'cream', navy: 'blue' }[id] ?? id)
const PALE = new Set(['white', 'cream', 'pink', 'light-blue'])

/** What the message says about clothes. `asked` is what Bell just asked for, so a lone "كحلي" can answer him. */
export function readOutfit(text, asked) {
  const words = tokenize(text)
  const raw = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const out = { tie: [], garments: new Set(), busy: false }
  const matching = words.some((w) => MATCH.test(w))
  const wearing = words.some((w) => WEAR.test(w))
  const loose = []
  let role = null
  const put = (where, id) => {
    if (where === 'with') where = PALE.has(id) ? 'shirt' : 'suit'
    if (where === 'tie') out.tie.push(id)
    else if (where === 'trousers') out.trousers = id
    else out[where] = id
  }
  for (let i = 0; i < words.length; i++) {
    const w = words[i]
    const g = garment(w)
    if (g) {
      out.garments.add(g)
      role = g
      continue
    }
    if (WITH.has(w) && matching) role = 'with'
    const two = i + 1 < words.length ? lookup(colorWords, `${w} ${words[i + 1]}`) : null
    const color = two ?? lookup(colorWords, w)
    if (color) {
      const before = words[i - 1]
      if (two) i++
      // "مش كحلي، رمادي": the next colour is the right one
      if (NOT.has(before)) {
        out.not = color
        continue
      }
      const next = words[i + 1] && garment(words[i + 1])
      if (next && /[a-z]/.test(words[i + 1])) put(next, color)
      // "شو أحسن ربطة للكحلي"
      else if (matching && /^لل/.test(raw[i] ?? '') && role !== 'suit' && role !== 'shirt') put('with', color)
      else if (role) put(role, color)
      else if (asked === 'shirt' && isFeminine(w)) out.tie.push(color)
      else loose.push(color)
      continue
    }
    const pattern = lookup(patternWords, w)
    if (pattern) {
      const next = words[i + 1] && garment(words[i + 1])
      const where = next && /[a-z]/.test(w) ? next : role
      if (where === 'suit' || where === 'shirt') out.busy = pattern !== 'solid'
      else out.pattern = pattern
    }
    const occasion = lookup(occasionWords, w)
    if (occasion) out.occasion = occasion
    if (MOURNING.has(w) || MOURNING.has(bare(w))) out.mourning = true
    if (MORE.has(w)) out.more = true
  }
  if (loose.length) {
    // "كحلي بدلتي": the colour came before its garment
    const open = [...out.garments].filter((g) => g !== 'tie' && !out[g])
    for (const id of loose) {
      if (open.length) put(open.shift(), id)
      else if (out.not && asked && !out.garments.has('tie')) put('suit', id)
      else if (wearing && !out.suit) put(PALE.has(id) ? 'shirt' : 'suit', id)
      else if (asked && !out[asked] && !out.garments.has('tie')) put(asked === 'suit' && PALE.has(id) && out.suit ? 'shirt' : asked, id)
      else out.tie.push(id)
    }
  }
  if (out.trousers && !out.suit) out.suit = out.trousers
  out.which = words.some((w) => ASKS_WHICH.has(w))
  out.matching = matching || wearing
  out.wearing = wearing
  out.code = words.find((w) => /^t\d{4}$/.test(w))?.toUpperCase()
  return out
}

// ── ranking ────────────────────────────────────────────
const lab = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b)
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b)
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b)
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s]
}
/** How different two colours look: 0 the same, 0.1 hard to tell apart in a photo, 1 black and white. */
const distance = (a, b) => {
  if (!a || !b) return 0.2
  const [x, y] = [lab(a), lab(b)]
  return Math.hypot(x[0] - y[0], 2 * (x[1] - y[1]), 2 * (x[2] - y[2]))
}

const rank = (suit, color) => data.suits[suitColor(suit)]?.ties[color]
/** 'great' | 'fine' | 'weak' for a tie colour with this suit */
export const verdict = (suit, color) => {
  const n = rank(suit, color)?.[0] ?? 2.5
  return n >= 3.6 ? 'great' : n >= 2.4 ? 'fine' : 'weak'
}

const LOUD = new Set(['stripe', 'check', 'medallion', 'floral', 'paisley', 'geometric'])
const echoes = (tie, suit) => suit && tie.color !== tieColor(suit) && (tie.accentColors ?? []).includes(tieColor(suit))

function points(tie, { suit, shirt, occasion, busy }) {
  let n = 0
  if (suit) {
    const r = rank(suit, tie.color)?.[0] ?? 2.5
    n += r * 2
    const d = distance(tie.palette?.base, colorOf(suitColor(suit))?.hex)
    n += Math.min(d, 0.25) * 6
    // the tie would vanish into the suit; black on black is meant to
    if (d < 0.11 && r < 4) n -= 5
    if (echoes(tie, suit)) n += 1.2
  }
  if (shirt) {
    n += (data.shirts[shirtColor(shirt)]?.[tie.color] ?? 0) * 1.5
    if (distance(tie.palette?.base, colorOf(shirt)?.hex) < 0.12) n -= 4
  }
  if (occasion) {
    if (tie.style?.occasions?.includes(occasion)) n += 3
    if (data.patterns[occasion]?.includes(tie.pattern)) n += 1
  }
  if (busy) n += LOUD.has(tie.pattern) ? -2.5 : 2
  return n
}

const MENTIONS = { pink: /pink|زهري|وردي/i, white: /white|ivory|cream|أبيض|بيضا|عاجي|كريمي/i, gold: /gold|ذهبي/i, silver: /silver|فضي/i, cream: /cream|ivory|كريمي|عاجي/i }

/** The best ties for an outfit, in different colours; `shown` are left out until there is nothing else. */
export function recommend(outfit, shown = [], count = 3) {
  const { color, pattern, code } = outfit
  let list = ties
  let near = false
  if (code && ties.some((x) => x.id === code)) list = ties.filter((x) => x.id === code)
  else {
    if (color) {
      const named = MENTIONS[color] && ties.filter((x) => MENTIONS[color].test(`${x.name} ${x.name_ar}`))
      list = named?.length ? named : ties.filter((x) => x.color === tieColor(color))
      near = Boolean(MENTIONS[color]) || !list.length
      if (!list.length) list = ties
    }
    if (pattern && list.some((x) => x.pattern === pattern)) list = list.filter((x) => x.pattern === pattern)
    const fits = outfit.occasion ? list.filter((x) => x.style?.occasions?.includes(outfit.occasion)) : list
    if (fits.length) list = fits
  }
  const fresh = list.filter((x) => !shown.includes(x.id))
  const sorted = (fresh.length ? fresh : list).map((x) => ({ x, n: points(x, outfit) })).sort((a, b) => b.n - a.n || (a.x.id < b.x.id ? -1 : 1))
  const picks = []
  for (const s of sorted) if (picks.length < count && !picks.some((p) => p.x.color === s.x.color)) picks.push(s)
  for (const s of sorted) if (picks.length < count && !picks.includes(s)) picks.push(s)
  return { ids: picks.sort((a, b) => b.n - a.n).map((p) => p.x.id), near }
}

/** Best tie colours for a suit, leaving out what isn't in the shop. */
export const bestColors = (suit, not) =>
  Object.entries(data.suits[suitColor(suit)]?.ties ?? {})
    .filter(([id]) => id !== not && ties.some((x) => x.color === id))
    .sort((a, b) => b[1][0] - a[1][0])
    .slice(0, 2)
    .map(([id]) => id)

/** Suits for a tie colour: "شو بدلة بتلبق مع ربطة عنابي" */
export const suitsFor = (color) =>
  catalog.suits
    .map((s) => ({ id: s.id, n: data.suits[s.id].ties[tieColor(color)]?.[0] ?? 0 }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((s) => s.id)

// ── texts ──────────────────────────────────────────────
export const suitTip = (suit, L) => L(data.suits[suitColor(suit)] ?? { tip: '' }, 'tip')

/** One short reason for one tie. */
export function whyThis(tie, { suit, color }, { L, t, isAr }) {
  const pattern = L(catalog.patterns.find((p) => p.id === tie.pattern), 'name')
  const reason = (suit && !color && rank(suit, tie.color)?.[isAr ? 2 : 1]) || pattern
  return echoes(tie, suit) ? `${reason}${t('bellEcho').replace('{color}', colorName(suit, isAr))}` : reason
}
export const pairReason = (suit, color, isAr) => rank(suit, tieColor(color))?.[isAr ? 2 : 1] ?? ''

/** Colour name; feminine in Arabic for بدلة and ربطة. */
export const colorName = (id, isAr, feminine) => {
  const c = colorOf(id)
  return c ? (isAr ? (feminine ? c.f_ar : c.name_ar) : c.name) : ''
}
