import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { findTie } from '../lib'
import { gaItem, track } from '../analytics'

const BagContext = createContext(null)
const KEY = 'bellmont-bag'

const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(v) ? v.filter((i) => findTie(i.slug)) : []
  } catch {
    return []
  }
}

export function BagProvider({ children }) {
  const [items, setItems] = useState(load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      /* storage unavailable */
    }
  }, [items])

  const value = useMemo(() => {
    const add = (slug, qty = 1) => {
      const tie = findTie(slug)
      if (tie) track('add_to_cart', { currency: 'ILS', value: tie.price * qty, items: [gaItem(tie, qty)] })
      setItems((prev) => {
        const found = prev.find((i) => i.slug === slug)
        if (found) return prev.map((i) => (i.slug === slug ? { ...i, qty: i.qty + qty } : i))
        return [...prev, { slug, qty }]
      })
      setOpen(true)
    }
    const setQty = (slug, qty) =>
      setItems((prev) => (qty <= 0 ? prev.filter((i) => i.slug !== slug) : prev.map((i) => (i.slug === slug ? { ...i, qty } : i))))
    const remove = (slug) => setItems((prev) => prev.filter((i) => i.slug !== slug))
    const clear = () => setItems([])
    const detailed = items.map((i) => ({ ...i, tie: findTie(i.slug) })).filter((i) => i.tie)
    const count = detailed.reduce((s, i) => s + i.qty, 0)
    const total = detailed.reduce((s, i) => s + i.qty * i.tie.price, 0)
    return { items: detailed, count, total, add, setQty, remove, clear, open, setOpen }
  }, [items, open])

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export const useBag = () => useContext(BagContext)
