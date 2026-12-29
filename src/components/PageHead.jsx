import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useLang } from '../i18n'
import { pageHead } from '../seo'

const put = (selector, make, attr, value) => {
  let el = document.head.querySelector(selector)
  if (!el) document.head.append((el = make()))
  el.setAttribute(attr, value)
}
const tag = (name, attrs) => () => Object.assign(document.createElement(name), attrs)

/** Keeps the tab title and the texts for Google right on every page and in both languages. */
export default function PageHead() {
  const { pathname } = useLocation()
  const { isAr } = useLang()
  useEffect(() => {
    const { title, description, url, index, data } = pageHead(pathname, isAr)
    document.title = title
    put('meta[name="description"]', tag('meta', { name: 'description' }), 'content', description)
    put('meta[name="robots"]', tag('meta', { name: 'robots' }), 'content', index ? 'index, follow' : 'noindex')
    const canonical = document.head.querySelector('link[rel="canonical"]')
    if (index) put('link[rel="canonical"]', tag('link', { rel: 'canonical' }), 'href', url)
    else canonical?.remove()
    document.getElementById('page-data')?.remove()
    if (data) document.head.append(tag('script', { id: 'page-data', type: 'application/ld+json', textContent: JSON.stringify(data) })())
  }, [pathname, isAr])
  return null
}
