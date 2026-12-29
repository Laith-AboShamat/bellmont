import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import TieCard from './TieCard'
import QuickView from './QuickView'
import Reveal from './Reveal'
import { byFeatured, catalog, collections, colors, occasions, patterns, ties } from '../lib'
import { createSearch } from '../search'
import { readView, saveView } from '../catalogView'
import { useLang } from '../i18n'
import { btn, container, cx, eyebrow, linkUnderline, sectionHead, sectionTitle } from '../ui'

const SORTS = {
  featured: { key: 'sortFeatured', fn: byFeatured },
  new: { key: 'sortNew', fn: (a, b) => b.addedOn.localeCompare(a.addedOn) || byFeatured(a, b) },
  name: { key: 'sortName', fn: (a, b, L) => L(a, 'name').localeCompare(L(b, 'name')) },
}

const PAGE = 16
const usedPatterns = patterns.filter((p) => ties.some((t) => t.pattern === p.id))
const usedOccasions = occasions.filter((o) => ties.some((t) => t.style?.occasions.includes(o.id)))
const usedColors = colors.filter((c) => ties.some((t) => t.color === c.id))

const search = createSearch(ties, catalog)

const chip = (on) => cx('rounded-full border px-[15px] py-[7px] text-[0.78rem] transition', on ? 'border-burgundy bg-burgundy text-cream' : 'border-line hover:border-burgundy')
const toolBtn =
  'inline-flex flex-1 items-center justify-center gap-2 border px-[18px] py-2.5 text-[0.72rem] uppercase tracking-[0.18em] text-burgundy-deep transition-colors hover:border-burgundy md:flex-none ar:text-[0.85rem]'
const filterLabel = 'text-[0.66rem] uppercase tracking-[0.3em] text-muted ar:text-[0.85rem]'

export default function Catalog() {
  const { t, L } = useLang()
  const [saved] = useState(readView)
  const [collection, setCollection] = useState(saved.collection ?? 'all')
  const [color, setColor] = useState(saved.color ?? null)
  const [pattern, setPattern] = useState(saved.pattern ?? 'all')
  const [occasion, setOccasion] = useState(saved.occasion ?? 'all')
  const [limit, setLimit] = useState(saved.limit ?? PAGE)
  const [query, setQuery] = useState(saved.query ?? '')
  const [sort, setSort] = useState(SORTS[saved.sort] ? saved.sort : 'featured')
  const [quick, setQuick] = useState(null)
  const [panel, setPanel] = useState(false)
  const closeQuick = useCallback(() => setQuick(null), [])

  const results = useMemo(() => {
    const found = search(query)
    return ties
      .filter((x) => collection === 'all' || x.collection === collection)
      .filter((x) => !color || x.color === color)
      .filter((x) => pattern === 'all' || x.pattern === pattern)
      .filter((x) => occasion === 'all' || x.style?.occasions.includes(occasion))
      .filter(found)
      .sort((a, b) => SORTS[sort].fn(a, b, L))
  }, [collection, color, pattern, occasion, query, sort, L])

  // a new selection starts again from the first page; coming back to the same one doesn't
  const selection = JSON.stringify([collection, color, pattern, occasion, query, sort])
  const lastSelection = useRef(selection)
  useEffect(() => {
    if (lastSelection.current === selection) return
    lastSelection.current = selection
    setLimit(PAGE)
  }, [selection])

  useEffect(() => {
    saveView({ collection, color, pattern, occasion, query, sort, limit })
  }, [collection, color, pattern, occasion, query, sort, limit])

  const active = collection !== 'all' || color || pattern !== 'all' || occasion !== 'all' || query
  const reset = () => {
    setCollection('all')
    setColor(null)
    setPattern('all')
    setOccasion('all')
    setQuery('')
  }
  const current = collections.find((c) => c.id === collection)

  return (
    <section className="scroll-mt-10 bg-paper py-[90px] md:py-[120px]" id="catalog">
      <div className={container}>
        <Reveal className={sectionHead}>
          <span className={cx(eyebrow, 'text-gold-deep')}>{t('theCollection')}</span>
          <h2 className={sectionTitle}>{t('catalogTitle')}</h2>
          <p className="text-[1.05rem] text-muted">{current ? L(current, 'description') : t('catalogLead')}</p>
        </Reveal>

        <LayoutGroup>
          <div className="no-scrollbar -mx-4 mb-[30px] flex flex-nowrap justify-start gap-1.5 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:justify-center md:px-0" role="tablist">
            {[{ id: 'all', name: t('allTies') }, ...collections].map((c) => {
              const on = collection === c.id
              return (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={on}
                  className={cx(
                    'relative whitespace-nowrap px-[22px] py-[11px] text-[0.72rem] uppercase tracking-[0.22em] transition-colors ar:text-[0.9rem]',
                    on ? 'text-cream' : 'text-burgundy-deep',
                  )}
                  onClick={() => setCollection(c.id)}
                >
                  {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-burgundy" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span className="relative z-1">{L(c, 'name')}</span>
                </button>
              )
            })}
          </div>
        </LayoutGroup>

        <div className="flex flex-wrap items-stretch gap-3 border-y border-line py-3.5 md:flex-nowrap">
          <label className="flex min-w-0 flex-1 basis-full items-center gap-3 text-muted md:basis-auto">
            <Search size={17} strokeWidth={1.4} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPh')}
              className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none placeholder:text-[#b3a39d]"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label={t('clearSearch')}>
                <X size={15} />
              </button>
            )}
          </label>
          <button className={cx(toolBtn, panel ? 'border-burgundy' : 'border-line')} onClick={() => setPanel((v) => !v)}>
            <SlidersHorizontal size={16} strokeWidth={1.4} /> {t('filters')}
          </button>
          <div className="relative flex flex-1 md:flex-none">
            <select
              className={cx(toolBtn, 'w-full appearance-none border-line bg-transparent pe-9 font-[inherit]')}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label={t('sort')}
            >
              {Object.entries(SORTS).map(([k, s]) => (
                <option key={k} value={k}>
                  {t(s.key)}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-burgundy-deep" />
          </div>
        </div>

        <AnimatePresence initial={false}>
          {panel && (
            <motion.div
              className="overflow-hidden"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex flex-wrap gap-9 border-b border-line py-[26px]">
                <div className="flex flex-col gap-3">
                  <span className={filterLabel}>{t('colour')}</span>
                  <div className="flex flex-wrap gap-2">
                    {usedColors.map((c) => (
                      <button
                        key={c.id}
                        className={cx(chip(color === c.id), 'inline-flex items-center gap-2 ps-[9px]')}
                        onClick={() => setColor(color === c.id ? null : c.id)}
                        aria-pressed={color === c.id}
                      >
                        <i className="h-[18px] w-[18px] rounded-full shadow-[0_0_0_1px_rgb(255_255_255/0.5),0_0_0_2px_var(--color-line)]" style={{ background: c.hex }} />
                        {L(c, 'name')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <span className={filterLabel}>{t('pattern')}</span>
                  <div className="flex flex-wrap gap-2">
                    {[{ id: 'all', name: t('all') }, ...usedPatterns].map((p) => (
                      <button key={p.id} className={chip(pattern === p.id)} onClick={() => setPattern(p.id)} aria-pressed={pattern === p.id}>
                        {L(p, 'name')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <span className={filterLabel}>{t('occasion')}</span>
                  <div className="flex flex-wrap gap-2">
                    {[{ id: 'all', name: t('all') }, ...usedOccasions].map((o) => (
                      <button key={o.id} className={chip(occasion === o.id)} onClick={() => setOccasion(o.id)} aria-pressed={occasion === o.id}>
                        {L(o, 'name')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-between pb-[30px] pt-[22px] text-[0.78rem] uppercase tracking-[0.2em] text-muted ar:text-[0.9rem]">
          <span>
            {results.length} {results.length === 1 ? t('tie') : t('ties')}
          </span>
          {active && (
            <button className={linkUnderline} onClick={reset}>
              {t('clearAll')}
            </button>
          )}
        </div>

        <motion.div layout className="grid grid-cols-2 gap-x-3.5 gap-y-8 md:grid-cols-3 md:gap-x-[26px] md:gap-y-11 xl:grid-cols-4">
          {/* no exit animation: ties that don't match must disappear at once */}
          {results.slice(0, limit).map((x, i) => (
            <TieCard key={x.slug} id={`tie-${x.slug}`} tie={x} index={i % PAGE} onQuickView={setQuick} />
          ))}
        </motion.div>

        {results.length > limit && (
          <div className="mt-14 flex justify-center">
            <button className={btn.outline} onClick={() => setLimit((n) => n + PAGE)}>
              {t('showMore')} ({results.length - limit})
            </button>
          </div>
        )}

        {results.length === 0 && (
          <motion.div className="flex flex-col items-center gap-4 py-[60px] text-center text-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p>{t('noMatch')}</p>
            <button className={btn.outline} onClick={reset}>
              {t('resetFilters')}
            </button>
          </motion.div>
        )}
      </div>

      <QuickView tie={quick} onClose={closeQuick} />
    </section>
  )
}
