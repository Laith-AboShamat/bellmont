/**
 * Catalog search, in English and Arabic.
 *
 * - A colour word ("burgundy", "عنابي", "خمرية") means the tie's MAIN colour, so a green tie with
 *   burgundy details is not a result for "burgundy". Two colours ("green burgundy") mean a tie in one with the other.
 * - A pattern word ("striped", "مقلمة") means the tie's pattern, or a tie with that word in its name.
 * - Anything else is looked up at the start of the words in the tie's name, description, occasions…
 * - A code ("T5601", "5601") or the start of a full name always finds its tie.
 *
 * The extra words customers may type are the `words` lists in src/data/catalog.json.
 */

/** One spelling for the many ways the same Arabic word is typed: أسود/اسود, سوداء/سودا, الكحلية/كحلي. */
const normalizeWord = (w) => {
  const s = w
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ء/g, '')
  const bare = s.replace(/^(?:وال|بال|ال|لل)(?=.{3})/, '')
  return bare.replace(/يه$/, 'ي')
}

export const tokenize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '') // vowel marks and stretched letters
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map(normalizeWord)

const IGNORED = new Set(['tie', 'ties', 'necktie', 'with', 'and', 'in', 'color', 'colour', 'ربطة', 'ربطات', 'عنق', 'كرافة', 'كرافات', 'كرافتة', 'لون', 'اللون', 'باللون', 'بلون', 'مع', 'و'].flatMap(tokenize))

/** Two-word colours that would otherwise read as two different colours. */
const PHRASES = [
  ['navy blue', 'navy'],
  ['dark blue', 'navy'],
  ['light blue', 'blue'],
  ['أزرق غامق', 'كحلي'],
  ['أزرق داكن', 'كحلي'],
  ['زرقاء غامقة', 'كحلي'],
  ['زرقاء داكنة', 'كحلي'],
  ['أزرق كحلي', 'كحلي'],
].map((pair) => pair.map((p) => tokenize(p).join(' ')))

const vocabulary = (list) => list.map((x) => ({ id: x.id, words: [x.name, x.name_ar, ...(x.words ?? [])].flatMap(tokenize) }))

/** Entries named by a typed word; from three letters on, an unfinished word counts too ("burg"). */
const named = (vocab, w) => {
  const exact = vocab.filter((v) => v.words.includes(w))
  if (exact.length || w.length < 3) return exact.map((v) => v.id)
  return vocab.filter((v) => v.words.some((x) => x.startsWith(w))).map((v) => v.id)
}

export function createSearch(ties, catalog) {
  const colorVocab = vocabulary(catalog.colors)
  const patternVocab = vocabulary(catalog.patterns)
  // only the `words` here: the label "شبه رسمية" (smart casual) must not match "رسمية" (formal)
  const occasionWords = Object.fromEntries(catalog.occasions.map((o) => [o.id, (o.words ?? [o.name, o.name_ar]).flatMap(tokenize)]))

  /** "وعنابي" (and burgundy) → "عنابي", when what follows the و is a colour or pattern. */
  const dropAnd = (w) => {
    const bare = normalizeWord(w.slice(1))
    const known = (x) => named(colorVocab, x).length || named(patternVocab, x).length
    return w.startsWith('و') && w.length > 3 && !known(w) && known(bare) ? bare : w
  }

  const index = new Map(
    ties.map((x) => {
      const name = [x.name, x.name_ar].map(tokenize)
      const text = [x.description, x.description_ar, x.material, x.material_ar].flatMap(tokenize)
      const occasions = (x.style?.occasions ?? []).flatMap((o) => occasionWords[o] ?? [])
      return [x.id, { names: name.map((n) => n.join(' ')), name: name.flat(), all: [...name.flat(), ...text, ...occasions] }]
    }),
  )

  /** Returns a test for ties: search("navy stripe")(tie) → true / false. */
  return function search(query) {
    const typed = tokenize(query).join(' ')
    let rest = ` ${typed} `
    for (const [phrase, color] of PHRASES) rest = rest.replace(` ${phrase} `, ` ${color} `)
    const words = rest.trim().split(' ').filter((w) => w && !IGNORED.has(w)).map(dropAnd)
    if (!words.length) return () => true

    const wantedColors = []
    const tests = []
    for (const w of words) {
      const code = w.match(/^t?(\d+)$/)
      const colors = named(colorVocab, w)
      const patterns = named(patternVocab, w)
      if (code) tests.push((x) => x.id.slice(1).startsWith(code[1]))
      else if (colors.length) wantedColors.push(colors)
      else if (patterns.length) tests.push((x) => patterns.includes(x.pattern) || index.get(x.id).name.some((n) => n.startsWith(w)))
      else tests.push((x) => index.get(x.id).all.some((n) => n.startsWith(w)))
    }
    if (wantedColors.length) {
      tests.push(
        (x) =>
          wantedColors.some((ids) => ids.includes(x.color)) &&
          wantedColors.every((ids) => [x.color, ...(x.accentColors ?? [])].some((c) => ids.includes(c))),
      )
    }
    const fullName = typed.includes(' ')
    return (x) => tests.every((ok) => ok(x)) || (fullName && index.get(x.id).names.some((n) => n.startsWith(typed)))
  }
}
