import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { findTie } from '../lib'
import { gaItem, track } from '../analytics'

const WishlistContext = createContext(null)
const KEY = 'bellmont-wishlist'
const RECENT_KEY = 'bellmont-recent'
const RECENT_MAX = 8

const load = (key) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(v) ? v.filter((s) => typeof s === 'string' && findTie(s)) : []
  } catch {
    return []
  }
}
const store = (key, v) => {
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* storage unavailable */
  }
}

/** Wishlist (♥) and recently viewed ties — both kept on the customer's device. */
export function WishlistProvider({ children }) {
  const [saved, setSaved] = useState(() => load(KEY))
  const [recent, setRecent] = useState(() => load(RECENT_KEY))

  useEffect(() => {
    store(KEY, saved)
  }, [saved])
  useEffect(() => {
    store(RECENT_KEY, recent)
  }, [recent])

  const value = useMemo(() => {
    const has = (slug) => saved.includes(slug)
    const toggle = (slug) => {
      const adding = !saved.includes(slug)
      if (adding) {
        const tie = findTie(slug)
        if (tie) track('add_to_wishlist', { currency: 'ILS', value: tie.price, items: [gaItem(tie)] })
      }
      setSaved((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev]))
    }
    const addMany = (slugs) => setSaved((prev) => [...slugs.filter((s) => findTie(s) && !prev.includes(s)), ...prev])
    const remove = (slug) => setSaved((prev) => prev.filter((s) => s !== slug))
    const clear = () => setSaved([])
    const viewed = (slug) => setRecent((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, RECENT_MAX))
    const clearRecent = () => setRecent([])
    return {
      saved,
      wishlist: saved.map(findTie).filter(Boolean),
      count: saved.length,
      has,
      toggle,
      addMany,
      remove,
      clear,
      recent: recent.map(findTie).filter(Boolean),
      viewed,
      clearRecent,
    }
  }, [saved, recent])

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export const useWishlist = () => useContext(WishlistContext)
