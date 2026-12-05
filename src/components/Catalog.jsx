import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import TieCard from './TieCard'
import QuickView from './QuickView'
import Reveal from './Reveal'
import { collections, colors, PATTERNS, ties } from '../lib'
import { useLang } from '../i18n'
import { btn, container, cx, eyebrow, linkUnderline, sectionHead, sectionTitle } from '../ui'

const SORTS = {
  featured: { key: 'sortFeatured', fn: (a, b) => b.tags.includes('bestseller') - a.tags.includes('bestseller') },
  new: { key: 'sortNew', fn: (a, b) => b.tags.includes('new') - a.tags.includes('new') },
  name: { key: 'sortName', fn: (a, b, L) => L(a, 'name').localeCompare(L(b, 'name')) },
}

const usedPatterns = PATTERNS.filter((p) => ties.some((t) => t.pattern === p))
const usedColors = colors.filter((c) => ties.some((t) => t.color === c.id))

const toolBtn =
  'inline-flex flex-1 items-center justify-center gap-2 border px-[18px] py-2.5 text-[0.72rem] uppercase tracking-[0.18em] text-burgundy-deep transition-colors hover:border-burgundy md:flex-none ar:text-[0.85rem]'
const filterLabel = 'text-[0.66rem] uppercase tracking-[0.3em] text-muted ar:text-[0.85rem]'

export default function Catalog() {
  const { t, L } = useLang()
  const [collection, setCollection] = useState('all')
  const [color, setColor] = useState(null)
  const [pattern, setPattern] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [quick, setQuick] = useState(null)
  const [panel, setPanel] = useState(false)
  const closeQuick = useCallback(() => setQuick(null), [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ties
      .filter((x) => collection === 'all' || x.collection === collection)
      .filter((x) => !color || x.color === color)
      .filter((x) => pattern === 'all' || x.pattern === pattern)
      .filter((x) => !inStockOnly || x.inStock)
      .filter((x) => !q || [x.name, x.name_ar, x.description, x.description_ar, x.material, x.material_ar, x.id].join(' ').toLowerCase().includes(q))
      .sort((a, b) => SORTS[sort].fn(a, b, L))
  }, [collection, color, pattern, query, sort, inStockOnly, L])

  const active = collection !== 'all' || color || pattern !== 'all' || query || inStockOnly
  const reset = () => {
    setCollection('all')
    setColor(null)
    setPattern('all')
    setQuery('')
    setInStockOnly(false)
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
                  <div className="flex flex-wrap gap-2.5">
                    {usedColors.map((c) => (
                      <button
                        key={c.id}
                        className={cx(
                          'h-[30px] w-[30px] rounded-full bg-(--sw) transition hover:scale-110',
                          color === c.id
                            ? 'shadow-[0_0_0_2px_var(--color-paper),0_0_0_3px_var(--color-burgundy)]'
                            : 'shadow-[0_0_0_1px_var(--color-line)]',
                        )}
                        style={{ '--sw': c.hex }}
                        onClick={() => setColor(color === c.id ? null : c.id)}
                        title={L(c, 'name')}
                        aria-label={L(c, 'name')}
                        aria-pressed={color === c.id}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <span className={filterLabel}>{t('pattern')}</span>
                  <div className="flex flex-wrap gap-2">
                    {['all', ...usedPatterns].map((p) => (
                      <button
                        key={p}
                        className={cx(
                          'rounded-full border px-[15px] py-[7px] text-[0.78rem] transition',
                          pattern === p ? 'border-burgundy bg-burgundy text-cream' : 'border-line hover:border-burgundy',
                        )}
                        onClick={() => setPattern(p)}
                      >
                        {p === 'all' ? t('all') : t('patterns')[p]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <span className={filterLabel}>{t('availability')}</span>
                  <label className="flex cursor-pointer items-center gap-3 text-[0.9rem]">
                    <input type="checkbox" className="peer sr-only" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                    <span className="relative h-[22px] w-10 rounded-full border border-line bg-cream-2 transition-colors peer-checked:bg-burgundy peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold after:absolute after:start-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-[18px] rtl:peer-checked:after:-translate-x-[18px]" />
                    {t('inStockOnly')}
                  </label>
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
          <AnimatePresence mode="popLayout">
            {results.map((x, i) => (
              <TieCard key={x.slug} tie={x} index={i} onQuickView={setQuick} />
            ))}
          </AnimatePresence>
        </motion.div>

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
