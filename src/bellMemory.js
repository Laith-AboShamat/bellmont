import { findAnswer } from './bell'
import { catalog, findTie } from './lib'

/** Bell's memory: the chat stays in this browser (localStorage) until the visitor clears it. Nothing is sent anywhere. */
export const CHAT_KEY = 'bellmont-bell-chat'
const MAX = 120

const LISTS = { suit: 'suits', shirt: 'shirts', occasion: 'occasions' }

/** An old message, checked against today's shop: a tie or an answer may be gone since then. Null when it can't be shown. */
function revive(m) {
  if (!m || typeof m !== 'object') return null
  const known = (list) => (Array.isArray(list) ? list.filter((id) => findTie(id)) : [])
  switch (m.kind) {
    case 'text':
    case 'unknown':
      return typeof m.text === 'string' ? m : null
    case 'question':
    case 'answer':
      return findAnswer(m.id) ? m : null
    case 'choice':
      return catalog[LISTS[m.type]]?.some((o) => o.id === m.id) ? m : null
    case 'more':
      return m
    case 'suits':
      return Array.isArray(m.ids) ? m : null
    case 'ties': {
      const ids = known(m.ids)
      return ids.length ? { ...m, ids } : null
    }
    case 'style': {
      const ids = known(m.ids)
      if (!m.outfit || typeof m.outfit !== 'object' || (!ids.length && !m.asks)) return null
      const outfit = m.outfit.code && !findTie(m.outfit.code) ? { ...m.outfit, code: undefined } : m.outfit
      return { ...m, outfit, ids, shown: known(m.shown) }
    }
    default:
      return null
  }
}

export function loadChat() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHAT_KEY) || '[]')
    return Array.isArray(saved) ? saved.map(revive).filter(Boolean) : []
  } catch {
    return []
  }
}

export function saveChat(chat) {
  try {
    if (chat.length) localStorage.setItem(CHAT_KEY, JSON.stringify(chat.slice(-MAX)))
    else localStorage.removeItem(CHAT_KEY)
  } catch {
    /* private mode or full: the chat still works, it just isn't kept */
  }
}
