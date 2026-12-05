import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import TieCard from './TieCard'
import QuickView from './QuickView'
import Reveal from './Reveal'
import { collections, colors, PATTERNS, ties } from '../lib'
import { useLang } from '../i18n'

const SORTS = {
  featured: { key: 'sortFeatured', fn: (a, b) => b.tags.includes('bestseller') - a.tags.includes('bestseller') },
  new: { key: 'sortNew', fn: (a, b) => b.tags.includes('new') - a.tags.includes('new') },
  name: { key: 'sortName', fn: (a, b, L) => L(a, 'name').localeCompare(L(b, 'name')) },
}

const usedPatterns = PATTERNS.filter((p) => ties.some((t) => t.pattern === p))
const usedColors = colors.filter((c) => ties.some((t) => t.color === c.id))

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
    <section className="catalog" id="catalog">
      <div className="container">
        <Reveal className="section-head">
          <span className="eyebrow eyebrow--dark">{t('theCollection')}</span>
          <h2 className="section-title">{t('catalogTitle')}</h2>
          <p className="section-lead">{current ? L(current, 'description') : t('catalogLead')}</p>
        </Reveal>

        <LayoutGroup>
          <div className="tabs" role="tablist">
            {[{ id: 'all', name: t('allTies') }, ...collections].map((c) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={collection === c.id}
                className={`tabs__btn ${collection === c.id ? 'is-active' : ''}`}
                onClick={() => setCollection(c.id)}
              >
                {collection === c.id && <motion.span layoutId="tab-pill" className="tabs__pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span>{L(c, 'name')}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>

        <div className="toolbar">
          <label className="search">
            <Search size={17} strokeWidth={1.4} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchPh')} />
            {query && (
              <button onClick={() => setQuery('')} aria-label={t('clearSearch')}>
                <X size={15} />
              </button>
            )}
          </label>
          <button className={`toolbar__filter ${panel ? 'is-open' : ''}`} onClick={() => setPanel((v) => !v)}>
            <SlidersHorizontal size={16} strokeWidth={1.4} /> {t('filters')}
          </button>
          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('sort')}>
            {Object.entries(SORTS).map(([k, s]) => (
              <option key={k} value={k}>{t(s.key)}</option>
            ))}
          </select>
        </div>

        <AnimatePresence initial={false}>
          {panel && (
            <motion.div
              className="filters"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="filters__inner">
                <div className="filters__group">
                  <span className="filters__label">{t('colour')}</span>
                  <div className="swatches">
                    {usedColors.map((c) => (
                      <button
                        key={c.id}
                        className={`swatch ${color === c.id ? 'is-active' : ''}`}
                        style={{ '--sw': c.hex }}
                        onClick={() => setColor(color === c.id ? null : c.id)}
                        title={L(c, 'name')}
                        aria-label={L(c, 'name')}
                        aria-pressed={color === c.id}
                      />
                    ))}
                  </div>
                </div>
                <div className="filters__group">
                  <span className="filters__label">{t('pattern')}</span>
                  <div className="chips">
                    {['all', ...usedPatterns].map((p) => (
                      <button key={p} className={`chip ${pattern === p ? 'is-active' : ''}`} onClick={() => setPattern(p)}>
                        {p === 'all' ? t('all') : t('patterns')[p]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="filters__group">
                  <span className="filters__label">{t('availability')}</span>
                  <label className="toggle">
                    <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                    <span className="toggle__track" />
                    {t('inStockOnly')}
                  </label>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="results-bar">
          <span>
            {results.length} {results.length === 1 ? t('tie') : t('ties')}
          </span>
          {active && (
            <button className="link-underline" onClick={reset}>
              {t('clearAll')}
            </button>
          )}
        </div>

        <motion.div layout className="grid">
          <AnimatePresence mode="popLayout">
            {results.map((x, i) => (
              <TieCard key={x.slug} tie={x} index={i} onQuickView={setQuick} />
            ))}
          </AnimatePresence>
        </motion.div>

        {results.length === 0 && (
          <motion.div className="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <p>{t('noMatch')}</p>
            <button className="btn btn--outline" onClick={reset}>{t('resetFilters')}</button>
          </motion.div>
        )}
      </div>

      <QuickView tie={quick} onClose={closeQuick} />
    </section>
  )
}
