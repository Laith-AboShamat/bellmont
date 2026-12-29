/*
 * What the visitor had open in the collection (how many ties, filters, search, sort),
 * so coming back from a tie shows the same list. Lasts for this tab only; a reload clears it.
 */
const KEY = 'bellmont-catalog-view'

export const readView = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '{}') ?? {}
  } catch {
    return {}
  }
}

export const saveView = (view) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(view))
  } catch {
    /* private mode */
  }
}

export const clearView = () => {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* private mode */
  }
}
