import data from './data/style.json'
import { catalog, findTie, ties } from './lib'
import { tokenize } from './search'

/**
 * Bell's sense of style: reads the suit, shirt, shoes, dress, occasion and tie colour out of a message, and ranks the ties for them.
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
const momentWords = new Map(Object.entries(data.moments).flatMap(([id, x]) => x.words.map((w) => [key(w), id])))
const isTime = (id) => id === 'day' || id === 'night'

// و، ل، ب، ع، ه in front of a word: "وكندرتي", "هالحزام"
const G = (list) => new RegExp(`^[ولبعه]?(?:ال)?(?:${list})$`)
const GARMENTS = [
  ['suit', /^(?:و|ل|ب|ع)?(?:بدل(?:ه|تي|تو|ته|تك|ات)|طقم(?:ي|و|ه|ك)?|جاكيت(?:ي|و|ه)?|بليزر(?:ي)?|suits?|blazer|jacket|tuxedo)$/],
  ['shirt', /^(?:و|ل|ب|ع)?(?:قميص(?:ي|و|ه|ك)?|shirts?)$/],
  ['dress', /^(?:و|ل|ب|ع)?(?:فستان(?:ها)?|فساتين|dress|gown)$/],
  ['shoes', G('كندر(?:ه|تي|تو|ته|تك)|كنادر|حذا(?:ي|ئي|ئه|ئك|ءي)?|احذيه|احذي|صرماي(?:ه|تي)|صرمي|صباط(?:ي|ه|و)?|سباط(?:ي|ه|و)?|جزم(?:ه|تي)|بوط(?:ي|ه|و)?|شوز|سنيكرز|shoes?|loafers?|oxfords|sneakers|boots')],
  ['belt', G('حزام(?:ي|ه|و|ك)?|احزمه|قشاط(?:ي|ه|و)?|belts?')],
  ['socks', G('جراب(?:ات|اتي|ين|ي)?|كلسات(?:ي)?|جوارب|socks?')],
  ['watch', G('ساع(?:ه|تي)|watch')],
  ['pocket', G('منديل(?:ي)?|pocket|handkerchief')],
  ['vest', G('جيلي(?:ه|ت)?|صديري|سديري|vest|waistcoat')],
  ['trousers', /^(?:و|ل|ب|ع)?(?:بنطلون(?:ي)?|بنطال|trousers|pants)$/],
  ['tie', /^(?:و|ل|ب|ع)?(?:ربط(?:ه|ات|تي)|كراف(?:ه|ات|ته|اته)|كرفات|ties?|necktie)$/],
]
const garment = (w) => GARMENTS.find(([, re]) => re.test(w))?.[0]
const MATCH = /^(?:ب|و|ي)?(?:[تي]?لبق|[تي]ليق|[تي]ناسب|[تي]نسق|تنسيق|[تي]مشي|[تي]زبط|احسن|افضل|match(?:es)?|goes?|best|pair)$/
const WEAR = /^(?:لابس|البس|بلبس|هلبس|wearing|wear)$/
/** Her dress, even without the word: "خطيبتي لابسة زهري", "العروس بالأحمر" */
const HER = G('عروس(?:ه|تي|تو|ته)?|خطيبت(?:ي|ه|و)|مرتي|مرته|زوجت(?:ي|ه)|حبيبتي|صاحبتي|bride|wife|fiancee?|girlfriend')
const ME = norm(['انا', 'وانا', 'i', 'im'])
const SHE_WEARS = norm(['لابسة', 'بتلبس', 'هتلبس', 'رح تلبس'])
const COLOR_WORD = /^[بو]?(?:لون(?:ها|ه|و|ي|ك)?|الوان(?:ها|ه)?|colou?rs?)$/
const SELLS = norm(['عندكم', 'عندكو', 'عندك', 'بتبيعوا', 'بتبيعو', 'تبيعوا', 'بتبيع', 'sell', 'selling'])
const EXTRAS = Object.keys(data.extras)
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
const shoeColor = (id) => ({ beige: 'tan', gold: 'tan', charcoal: 'grey', silver: 'grey', cream: 'white', 'light-blue': 'navy', blue: 'navy', red: 'burgundy' })[id] ?? id
const dressColor = (id) => (data.dresses.colors[id] ? id : colorOf(id)?.like ?? id)
const PALE = new Set(['white', 'cream', 'pink', 'light-blue'])

/** What the message says about clothes. `asked` is what Bell just asked for, so a lone "كحلي" can answer him; `known` is the occasion so far. */
export function readOutfit(text, asked, known) {
  // "a white dress shirt" is not a dress
  text = text.replace(/\bdress(?=\s+(?:shirt|shoe|pants|trousers|code))/gi, ' ')
  const words = tokenize(text)
  const raw = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const out = { tie: [], garments: new Set(), busy: false, open: [] }
  const matching = words.some((w) => MATCH.test(w))
  const wearing = words.some((w) => WEAR.test(w))
  const aboutColor = words.some((w) => COLOR_WORD.test(w))
  const loose = []
  let role = null
  let withAt = -9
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
      // "شو بلبق مع الكندرة": he has them already, we only don't know the colour
      if (i - withAt <= 3 || /^لل/.test(raw[i] ?? '')) out.open.push(g)
      withAt = -9
      continue
    }
    if (HER.test(w)) {
      out.her = true
      // "شو بلبق مع العروس"
      if (i - withAt <= 3) out.open.push('dress')
      role = 'dress'
    } else if (out.her && SHE_WEARS.has(w)) role = 'dress'
    else if (ME.has(w) && role === 'dress') role = null
    if (WITH.has(w)) {
      withAt = i
      if (matching || wearing || aboutColor) role = 'with'
    }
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
    const moment = lookup(momentWords, w)
    if (moment) out[isTime(moment) ? 'time' : 'season'] = moment
    // "عرس بالمسا" is still a wedding; "شي للمسا" alone is an evening out
    if (occasion && !(moment === 'night' && (out.occasion || known))) out.occasion = occasion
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
  // "كندرة وحزام بني": one colour for both
  if (out.garments.has('shoes') && out.garments.has('belt') && !(out.shoes && out.belt)) out.shoes = out.belt = out.shoes ?? out.belt
  out.which = words.some((w) => ASKS_WHICH.has(w))
  out.open = out.open.filter((g) => !out[g] && ['suit', 'shirt', 'shoes', 'dress'].includes(g))
  if (!out.open.includes('dress') && !out.dress && out.garments.has('dress') && (matching || aboutColor || out.which)) out.open.push('dress')
  // "شو لون الكندرة مع بدلة كحلي": what he wants to know the colour of. "عندكم كنادر؟" is about the shop
  const sells = words.some((w) => SELLS.has(w))
  out.want = sells || out.garments.has('tie') ? [] : [...out.garments].filter((g) => {
    if (out.open.includes(g) || !['suit', 'shirt', 'shoes', ...EXTRAS].includes(g) || out[g]) return false
    return matching || wearing || aboutColor || (out.which && g !== 'watch')
  })
  out.extras = EXTRAS.filter((g) => g !== 'belt' && out[g])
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

/** The ties in the shop that look most like one that isn't: a hidden tie, or an unknown code, read by its colour and pattern digits. */
export function similarTo(code, count = 3) {
  const [, c, p] = code
  const color = catalog.colors.find((x) => String(x.code) === c)
  const gone = findTie(code) ?? { color: color?.id, pattern: catalog.patterns.find((x) => String(x.code) === p)?.id, palette: { base: color?.hex } }
  const like = (x) =>
    (x.color === gone.color ? 3 : 0) +
    (x.pattern === gone.pattern ? 2 : 0) +
    (x.accentColors ?? []).filter((a) => gone.accentColors?.includes(a)).length * 0.7 -
    distance(x.palette?.base, gone.palette?.base) * 4
  return ties
    .map((x) => ({ id: x.id, n: like(x) }))
    .sort((a, b) => b.n - a.n || a.id.localeCompare(b.id))
    .slice(0, count)
    .map((x) => x.id)
}

const rank = (suit, color) => data.suits[suitColor(suit)]?.ties[color]
/** 'great' | 'fine' | 'weak' for a tie colour with this suit */
export const verdict = (suit, color) => {
  const n = rank(suit, color)?.[0] ?? 2.5
  return n >= 3.6 ? 'great' : n >= 2.4 ? 'fine' : 'weak'
}

/** 'great' | 'fine' | 'weak' for shoes with this suit */
export const shoeVerdict = (suit, shoes) => {
  const w = data.wear[suitColor(suit)]
  const id = shoeColor(shoes)
  return !w || w.shoes.includes(id) ? 'great' : w.fine.includes(id) ? 'fine' : 'weak'
}
export const sameShoeColor = (a, b) => shoeColor(a) === shoeColor(b)
const FORMAL = ['wedding', 'evening', 'ceremony']
/** Best 'shoes' or 'shirts' colours for a suit; black shoes first when the occasion is formal. */
export const wearWith = (type, suit, occasion) => {
  const list = data.wear[suitColor(suit)]?.[type] ?? []
  return type === 'shoes' && FORMAL.includes(occasion) && list.includes('black') ? ['black', ...list.filter((x) => x !== 'black')] : list
}
/** Suits for a shoe colour: "شو بدلة بتلبق مع كندرة بني" */
export const suitsForShoes = (shoes) => {
  const all = catalog.suits.map((s) => s.id)
  const great = all.filter((s) => shoeVerdict(s, shoes) === 'great')
  return (great.length ? great : all.filter((s) => shoeVerdict(s, shoes) === 'fine')).slice(0, 4)
}

const WHEN = [
  ...['warm-day', 'warm-night', 'cool-day', 'cool-night'].map((id) => {
    const [a, b] = id.split('-').map((x) => data.moments[x])
    return { id, name: `${a.name[0].toUpperCase()}${a.name.slice(1)}, ${b.name}`, name_ar: `${a.name_ar}، ${b.name_ar}` }
  }),
  { id: 'any', name: 'I don’t know yet', name_ar: 'لسّا مش عارف' },
]
/** "صيف، بالنهار" */
export const momentNames = ({ season, time }, L) => [season, time].filter(Boolean).map((x) => L(data.moments[x], 'name'))
export const momentTip = ({ season, time }, L) => L(data.momentTips[[season, time].filter(Boolean).join('-')], 'tip')

const GIFT_WEARS = [
  ...catalog.suits.map(({ id }) => ({ id, name: `${colorOf(id).name[0].toUpperCase()}${colorOf(id).name.slice(1)} suit`, name_ar: `بدلة ${colorOf(id).f_ar}` })),
  { id: 'casual', name: 'Casual, no suit', name_ar: 'كاجوال، بدون بدلة' },
  { id: 'any', name: 'I’m not sure', name_ar: 'مش عارف' },
]
const PARTY_SUITS = GIFT_WEARS.filter((x) => x.id !== 'casual')
const MEN_SUITS = [{ id: 'same', name: 'Same as the groom', name_ar: 'نفس لون العريس' }, ...PARTY_SUITS]
export const findGift = (id) => data.gifts.find((g) => g.id === id)
const giftWords = data.gifts.flatMap((g) => g.words.map((w) => ({ id: g.id, key: key(w) }))).sort((a, b) => b.key.length - a.key.length)
/** Who the gift is for: "لابوي", "my brother". A groom wins over "my brother, the groom". */
export function giftFor(words) {
  const texts = [words, words.map(bare)].map((list) => ` ${list.join(' ')} `)
  const found = giftWords.filter((g) => texts.some((x) => x.includes(` ${g.key} `)))
  return (found.find((g) => g.id === 'groom') ?? found[0])?.id
}

/** The choices Bell offers under a question. */
export function optionsFor(type) {
  const list = { suit: catalog.suits, shirt: catalog.shirts, occasion: catalog.occasions, giftTo: data.gifts, giftWears: GIFT_WEARS, compare: GIFT_WEARS, when: WHEN, partySuit: PARTY_SUITS, menSuit: MEN_SUITS }[type]
  if (list) return list
  const ids = { shoes: data.shoes, dress: data.dresses }[type]?.options ?? []
  return ids.map((id) => ({ id, name: colorOf(id).name[0].toUpperCase() + colorOf(id).name.slice(1), name_ar: type === 'shoes' ? colorOf(id).f_ar : colorOf(id).name_ar }))
}

const dressTies = (dress) => data.dresses.colors[dressColor(dress)]?.ties
const DRESS_POINTS = [7, 4.5, 3, 2, 1]
const dressPoints = (tie, dress) => {
  const i = dressTies(dress)?.indexOf(tie.color) ?? -1
  // a pink detail next to a pink dress
  return (i < 0 ? 0 : DRESS_POINTS[i]) + (MENTIONS[dress]?.test(`${tie.name} ${tie.name_ar}`) ? 2 : 0)
}

const LOUD = new Set(['stripe', 'check', 'medallion', 'floral', 'paisley', 'geometric'])
const echoes = (tie, suit) => suit && tie.color !== tieColor(suit) && (tie.accentColors ?? []).includes(tieColor(suit))

function points(tie, { suit, shirt, shoes, dress, color, occasion, busy, gift, season, time }) {
  let n = 0
  for (const id of [season, time].filter(Boolean)) {
    const { ties: colors, light } = data.moments[id]
    n += (colors[tie.color] ?? 0) + ((tie.palette?.base ? lab(tie.palette.base)[0] : 0.35) - 0.35) * light
  }
  // a tie made for the other season
  const made = tie.style?.season
  if (season && made && made !== 'all') n += made === season ? 1.2 : -2.5
  const to = findGift(gift)
  if (to) n += (to.colors[tie.color] ?? 0) + (to.patterns.includes(tie.pattern) ? 1.5 : 0)
  if (shoes) n += (data.shoes.ties[shoeColor(shoes)]?.[tie.color] ?? 0) * 1.5
  if (typeof dress === 'string' && !color) n += dressPoints(tie, dress)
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

/** The suit of the men with the groom; undefined when nobody knows yet. */
export const menSuit = ({ suit, men }) => (men === 'same' ? suit : men === 'any' ? undefined : men)

/** How a tie for the men belongs to the groom's: 'same' colour, a colour 'from' his tie, or a 'touch' of his colour. */
export function partyLink(tie, groom) {
  if (tie.color === groom.color) return 'same'
  if ((groom.accentColors ?? []).includes(tie.color)) return 'from'
  return (tie.accentColors ?? []).includes(groom.color) ? 'touch' : null
}
/** How much a pattern catches the eye, 0 to 3. */
const EYE = { solid: 0, weave: 0, dots: 1, stripe: 2, check: 2, geometric: 2 }
const eye = (tie) => EYE[tie.pattern] ?? 3
const LINK_POINTS = { same: 5, from: 4.5, touch: 3 }

/** The groom's tie first, then three for his men to choose one from: quieter than his, and in his colours. `shown` are the groom's ties so far. */
export function partyTies(outfit, shown = []) {
  const { suit, color, season, time } = outfit
  const best = (list, score) => list.map((x) => ({ x, n: score(x) })).sort((a, b) => b.n - a.n || (a.x.id < b.x.id ? -1 : 1))
  const wedding = ties.filter((x) => x.style?.occasions?.includes('wedding'))
  const wanted = color ? ties.filter((x) => x.color === tieColor(color)) : []
  const all = wanted.length ? wanted : wedding.filter((x) => !suit || verdict(suit, x.color) !== 'weak')
  const fresh = all.filter((x) => !shown.includes(x.id))
  const own = { ...outfit, color: undefined, occasion: 'wedding' }
  // his tie is the one people should notice
  const groom = best(fresh.length ? fresh : all, (x) => points(x, own) + (x.special ? 0.7 : 0) + eye(x))[0].x
  const theirs = menSuit(outfit)
  // theirs must not outshine his
  const quieter = (x) => eye(x) + (eye(x) && eye(x) >= eye(groom) ? 3 + 2 * (eye(x) - eye(groom)) : 0)
  const men = best(
    ties.filter((x) => x.id !== groom.id),
    (x) => {
      const link = partyLink(x, groom)
      const clash = theirs && verdict(theirs, x.color) === 'weak' ? 6 : 0
      return points(x, { suit: theirs, occasion: 'wedding', season, time }) + (LINK_POINTS[link] ?? -4) - quieter(x) - clash
    },
  )
  return [groom.id, ...men.slice(0, 3).map((s) => s.x.id)]
}

/** Suits a tie goes very well with. */
const goesWith = (tie) => catalog.suits.map((s) => s.id).filter((s) => verdict(s, tie.color) === 'great')
const total = (tie, outfit) => points(tie, { ...outfit, color: undefined }) + (outfit.suit ? 0 : goesWith(tie).length * 1.2 + (tie.style?.occasions?.length ?? 0) * 0.5)
const byCode = (id) => ties.find((x) => x.id === id)

/** The compared ties, the better one first. */
export const rankPair = (ids, outfit) =>
  ids
    .map(byCode)
    .filter(Boolean)
    .map((x) => ({ id: x.id, n: total(x, outfit) }))
    .sort((a, b) => b.n - a.n)
    .map((x) => x.id)

/**
 * Why the first of two ties is the better one, as [text key, colour or list]: only what really differs between them.
 * `close`: hardly any difference. `weak`: neither is a good match for the suit.
 */
export function compareWhy([a, b], outfit) {
  const [win, lose] = [byCode(a), byCode(b)]
  if (!win || !lose) return { why: [] }
  const { suit, shirt, shoes, dress, occasion, busy, gift, season, time } = outfit
  const only = (part) => points(win, part) - points(lose, part)
  const fits = (x) => Boolean(x.style?.occasions?.includes(occasion))
  const why = []
  if (suit) {
    const [r, s] = [win, lose].map((x) => rank(suit, x.color)?.[0] ?? 2.5)
    const base = colorOf(suitColor(suit))?.hex
    const [d, e] = [win, lose].map((x) => distance(x.palette?.base, base))
    if (r - s >= 0.4) why.push(['suit', win.color])
    if (e < 0.11 && s < 4 && d >= 0.11) why.push(['vanish'])
    else if (r - s < 0.4 && d - e > 0.05 && e < 0.25) why.push(['contrast'])
    if (echoes(win, suit) && !echoes(lose, suit)) why.push(['echo', suit])
  } else {
    const [g, h] = [goesWith(win), goesWith(lose)]
    if (g.length > h.length) why.push(['suits', g])
  }
  if (shirt && only({ shirt }) >= 0.7) why.push(['shirt', shirt])
  if (shoes && only({ shoes }) >= 0.7) why.push(['shoes', shoes])
  if (typeof dress === 'string' && only({ dress }) >= 1) why.push(['dress', dress])
  if (occasion && fits(win) && !fits(lose)) why.push(['occasion', occasion])
  if ((season || time) && only({ season, time }) >= 1) why.push(['when'])
  if (busy && only({ busy }) > 0) why.push(['calm'])
  if (findGift(gift) && only({ gift }) >= 1) why.push(['gift'])
  // the same for his clothes: what is left is the pattern, or how often he can wear it
  if (!why.length) {
    const [loud, other] = [win, lose].map((x) => LOUD.has(x.pattern))
    const [o, p] = [win, lose].map((x) => x.style?.occasions?.length ?? 0)
    if (o > p) why.push(['often'])
    else if (!loud && other) why.push(['quiet'])
    else if (loud && !other) why.push(['lively'])
  }
  return {
    why: why.slice(0, 3),
    same: !why.length,
    close: total(win, outfit) - total(lose, outfit) < 1.2,
    weak: Boolean(suit) && verdict(suit, win.color) === 'weak',
  }
}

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
    } else if (typeof outfit.dress === 'string' && dressTies(outfit.dress)) {
      // colours that go with her dress, without the ones that don't go with his suit
      const pair = ties.filter((x) => dressTies(outfit.dress).includes(x.color))
      const both = outfit.suit ? pair.filter((x) => verdict(outfit.suit, x.color) !== 'weak') : pair
      list = both.length ? both : pair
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
export const extraTip = (id, L) => L(data.extras[id], 'tip')
/** What the dress colour means for the tie; empty when there is nothing special to say. */
export const dressTip = (dress, L) => (data.dresses.colors[dressColor(dress)]?.tip ? L(data.dresses.colors[dressColor(dress)], 'tip') : '')
export const suitTip = (suit, L) => L(data.suits[suitColor(suit)] ?? { tip: '' }, 'tip')

/** One short reason for one tie. */
export function whyThis(tie, { suit, color, dress, gift }, { L, t, isAr }) {
  const pattern = L(catalog.patterns.find((p) => p.id === tie.pattern), 'name')
  if (typeof dress === 'string' && !color && tie.color === dressColor(dress)) return t('bellSameDress')
  const reason = (suit && !color && rank(suit, tie.color)?.[isAr ? 2 : 1]) || pattern
  return echoes(tie, suit) ? `${reason}${t(gift ? 'bellEchoGift' : 'bellEcho').replace('{color}', colorName(suit, isAr))}` : reason
}
export const pairReason = (suit, color, isAr) => rank(suit, tieColor(color))?.[isAr ? 2 : 1] ?? ''

/** Colour name; feminine in Arabic for بدلة and ربطة. */
export const colorName = (id, isAr, feminine) => {
  const c = colorOf(id)
  return c ? (isAr ? (feminine ? c.f_ar : c.name_ar) : c.name) : ''
}
