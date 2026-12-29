/**
 * Bellmont tie tools.
 *
 *   npm run tie:add -- photo.png [second.png] --color navy --pattern stripe --name "Harbour Stripe" --name-ar "خطوط الميناء"
 *   npm run tie:photo -- T5601 photo.jpg [more.jpg]   adds secondary photos to an existing tie
 *   npm run ties:check    validates every tie file (also runs before each build)
 *   npm run ties:index    rebuilds TIE-CODES.md, the readable list of all codes
 *
 * Code = T + colour digit + pattern digit + two-digit number, e.g. T2201 = navy (2), stripe (2), no. 01.
 * The digits are the `code` fields in src/data/catalog.json.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TIES = path.join(ROOT, 'src/data/ties')
const PHOTOS = path.join(ROOT, 'public/ties')

export const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/catalog.json'), 'utf8'))
const ids = (list) => list.map((x) => x.id)
const byId = (list, id) => list.find((x) => x.id === id)

export const readTies = () =>
  fs
    .readdirSync(TIES)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ file: f, tie: JSON.parse(fs.readFileSync(path.join(TIES, f), 'utf8')) }))

/** Next free code for a colour + pattern. Never reuses a number while the old tie file exists. */
export function nextCode(color, pattern, taken) {
  const prefix = `T${byId(catalog.colors, color).code}${byId(catalog.patterns, pattern).code}`
  const used = taken.filter((c) => c.startsWith(prefix)).map((c) => Number(c.slice(3)))
  const n = Math.max(0, ...used) + 1
  if (n > 99) throw new Error(`All 99 codes starting with ${prefix} are used.`)
  return prefix + String(n).padStart(2, '0')
}

/** Saves web-sized photos (full, small for the grid, close-up of the fabric) and returns the paths for the JSON. */
export async function savePhotos(code, sources) {
  const { default: sharp } = await import('sharp')
  fs.mkdirSync(PHOTOS, { recursive: true })
  const images = []
  for (const [i, src] of sources.entries()) images.push(await savePhoto(sharp, code, i + 1, src))
  await sharp(sources[0]).rotate().resize({ width: 560, height: 700, fit: 'inside' }).webp({ quality: 80 }).toFile(path.join(PHOTOS, `${code}-small.webp`))
  return { images, thumb: `/ties/${code}-small.webp` }
}

async function savePhoto(sharp, code, n, src) {
  const name = `${code}-${n}.webp`
  await sharp(src).rotate().resize({ width: 1200, height: 1500, fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(PHOTOS, name))
  return `/ties/${name}`
}

/** Adds photos right after the main one. The main photo and the grid picture stay the same. */
export async function addPhotos(code, sources) {
  const tie = readTies().find((x) => x.tie.id === code)?.tie
  if (!tie) throw new Error(`No tie with the code "${code}"`)
  for (const p of sources) if (!fs.existsSync(p)) throw new Error(`Photo not found: ${p}`)
  const { default: sharp } = await import('sharp')
  let n = Math.max(0, ...tie.images.map((p) => Number(p.match(/-(\d+)\.\w+$/)?.[1] ?? 0)))
  const added = []
  for (const src of sources) added.push(await savePhoto(sharp, code, ++n, src))
  tie.images.splice(1, 0, ...added)
  tie.sourcePhotos = [...(tie.sourcePhotos ?? []), ...sources.map((p) => path.basename(p))]
  writeTie(tie)
}

export const writeTie = (tie) => fs.writeFileSync(path.join(TIES, `${tie.id}.json`), JSON.stringify(tie, null, 2) + '\n')

export function check() {
  const errors = []
  const slugs = new Set()
  const all = readTies()
  for (const { file, tie } of all) {
    const bad = (msg) => errors.push(`${file}: ${msg}`)
    const color = byId(catalog.colors, tie.color)
    const pattern = byId(catalog.patterns, tie.pattern)
    if (!/^T\d{4}$/.test(tie.id)) bad(`code "${tie.id}" must be T + 4 digits`)
    if (file !== `${tie.id}.json`) bad(`file name must match the code ${tie.id}`)
    if (!color) bad(`unknown color "${tie.color}"`)
    if (!pattern) bad(`unknown pattern "${tie.pattern}"`)
    if (color && pattern && !String(tie.id).startsWith(`T${color.code}${pattern.code}`)) bad(`code should start with T${color.code}${pattern.code} for ${tie.color} + ${tie.pattern}`)
    if (!byId(catalog.collections, tie.collection)) bad(`unknown collection "${tie.collection}"`)
    if (!tie.slug || slugs.has(tie.slug)) bad(`slug "${tie.slug}" is missing or used twice`)
    slugs.add(tie.slug)
    for (const f of ['name', 'name_ar', 'description', 'description_ar']) if (!tie[f]?.trim()) bad(`"${f}" is empty`)
    if (!(tie.price > 0)) bad('price must be a number above 0')
    if (tie.special !== undefined && typeof tie.special !== 'boolean') bad('special must be true or false')
    if (!Array.isArray(tie.tags)) bad('tags must be a list')
    const s = tie.style ?? {}
    for (const [key, list] of [['occasions', catalog.occasions], ['suits', catalog.suits], ['shirts', catalog.shirts]]) {
      if (!Array.isArray(s[key])) bad(`style.${key} must be a list`)
      else for (const v of s[key]) if (!ids(list).includes(v)) bad(`unknown style.${key} value "${v}"`)
    }
    if (!ids(catalog.seasons).includes(s.season)) bad(`unknown style.season "${s.season}"`)
    for (const c of tie.accentColors ?? []) if (!byId(catalog.colors, c)) bad(`unknown accent color "${c}"`)
    if (tie.active !== false && !tie.images?.length) bad('no photo')
    for (const p of [...(tie.images ?? []), tie.thumb].filter(Boolean)) if (!fs.existsSync(path.join(ROOT, 'public', p))) bad(`photo not found: public${p}`)
  }
  return { count: all.length, errors }
}

export function writeIndex() {
  const row = (x) => `| ${x.code} | ${x.name} | ${x.name_ar} |`
  const head = (a) => `| Digit | ${a} | |\n|---|---|---|`
  const lines = [
    '# Bellmont tie codes',
    '',
    '<!-- Generated by `npm run ties:index`. Edit the tie files, not this list. -->',
    '',
    '**T · colour · pattern · number.** Example: `T2801` = navy (2), paisley (8), number 01.',
    '',
    '## First digit: colour',
    '',
    head('Colour'),
    ...catalog.colors.map(row),
    '',
    '## Second digit: pattern',
    '',
    head('Pattern'),
    ...catalog.patterns.map(row),
    '',
    '## All ties',
    '',
    '| Code | Photo | Name | الاسم | Colour | Pattern |',
    '|---|---|---|---|---|---|',
    ...readTies().map(({ tie: t }) => `| **${t.id}** | ${t.images.length ? `<img src="public${t.thumb ?? t.images[0]}" width="70">` : '—'} | ${t.name}${t.active === false ? ' (hidden)' : ''} | ${t.name_ar} | ${byId(catalog.colors, t.color).name} | ${byId(catalog.patterns, t.pattern).name} |`),
    '',
  ]
  fs.writeFileSync(path.join(ROOT, 'TIE-CODES.md'), lines.join('\n'))
}

async function add(argv) {
  const { values: v, positionals: photos } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: Object.fromEntries(['color', 'pattern', 'name', 'name-ar', 'description', 'description-ar', 'price'].map((k) => [k, { type: 'string' }])),
  })
  const color = byId(catalog.colors, v.color)
  const pattern = byId(catalog.patterns, v.pattern)
  if (!photos.length || !color || !pattern || !v.name || !v['name-ar']) {
    throw new Error(
      `Usage: npm run tie:add -- photo.png --color <color> --pattern <pattern> --name "English name" --name-ar "الاسم"\n` +
        `  colors:   ${ids(catalog.colors).join(', ')}\n  patterns: ${ids(catalog.patterns).join(', ')}\n` +
        `  optional: more photos, --description, --description-ar, --price`,
    )
  }
  for (const p of photos) if (!fs.existsSync(p)) throw new Error(`Photo not found: ${p}`)
  const price = v.price === undefined ? 50 : Number(v.price)
  if (!(price > 0)) throw new Error('--price must be a number above 0')

  const id = nextCode(color.id, pattern.id, readTies().map((x) => x.tie.id))
  const photo = await savePhotos(id, photos)
  writeTie({
    id,
    slug: `${id.toLowerCase()}-${color.id}-${pattern.id}`,
    active: true,
    name: v.name,
    name_ar: v['name-ar'],
    description: v.description ?? `${color.name} tie, ${pattern.name.toLowerCase()} design.`,
    description_ar: v['description-ar'] ?? `ربطة عنق بلون ${color.name_ar}، النقشة: ${pattern.name_ar}.`,
    collection: color.id === 'black' && pattern.id !== 'stripe' ? 'evening' : pattern.collection,
    color: color.id,
    accentColors: [],
    pattern: pattern.id,
    price,
    compareAt: null,
    material: null,
    material_ar: null,
    width: null,
    width_ar: null,
    length: null,
    length_ar: null,
    style: { occasions: ['work'], suits: color.suits, shirts: color.shirts, season: 'all', knot: 'half-windsor' },
    featured: null,
    special: false,
    addedOn: new Date().toISOString().slice(0, 10),
    tags: ['new'],
    palette: { base: color.hex, accent: color.hex },
    ...photo,
    sourcePhotos: photos.map((p) => path.basename(p)),
  })
  writeIndex()
  console.log(`Added ${id}: ${v.name}\nReview its details in src/data/ties/${id}.json`)
}

async function main([cmd, ...rest]) {
  if (cmd === 'add') await add(rest)
  else if (cmd === 'photo') {
    if (rest.length < 2) throw new Error('Usage: npm run tie:photo -- T5601 photo.jpg [more.jpg]')
    await addPhotos(rest[0].toUpperCase(), rest.slice(1))
  } else if (cmd === 'index') writeIndex()
  else if (cmd !== 'check') throw new Error('Commands: add, photo, check, index')
  const { count, errors } = check()
  if (errors.length) throw new Error(`${errors.length} problem(s) in the tie files:\n  ${errors.join('\n  ')}`)
  console.log(`${count} tie files are valid.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((e) => {
    console.error(e.message)
    process.exit(1)
  })
}
