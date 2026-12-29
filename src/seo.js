import { findColor, findTie, instagramLink, site, ties } from './lib'

/**
 * What Google and link previews read about each page. Used twice: when the site is built, each page gets its own
 * HTML file with these texts (scripts/seo.mjs), and the running site keeps them right while the visitor moves around.
 * The link picture is always the logo (index.html).
 */
export const ORIGIN = 'https://www.bellmontofficial.com'

const PAGES = {
  '/': {
    title: 'Bellmont | Men’s Ties in Palestine · ربطات عنق رجالية',
    title_ar: 'بيلمونت | ربطات عنق رجالية في فلسطين · Bellmont',
    text: 'Men’s ties for work, weddings and evenings, in every colour and pattern, delivered to your door in the Bellmont box. ربطات عنق رجالية للأعراس والدوام والسهرات، مع توصيل لباب البيت.',
    text_ar: 'ربطات عنق رجالية للأعراس والدوام والسهرات، سادة ومخططة ومنقوشة، مع علبة بيلمونت وتوصيل لباب البيت.',
  },
  '/faq': {
    title: 'Questions & Answers · أسئلة وأجوبة | Bellmont',
    title_ar: 'أسئلة وأجوبة | Bellmont بيلمونت',
    text: 'How to order a Bellmont tie, prices, delivery, payment, exchange and tie care. كيف تطلب ربطة من بيلمونت: الأسعار والتوصيل والدفع والتبديل.',
    text_ar: 'كيف تطلب ربطة من بيلمونت: الأسعار والتوصيل والدفع والتبديل والعناية بالربطة.',
  },
  '/privacy': {
    title: 'Privacy Policy · سياسة الخصوصية | Bellmont',
    title_ar: 'سياسة الخصوصية | Bellmont بيلمونت',
    text: 'What Bellmont does with your details, in simple words. شو بنعمل ببياناتك، بكلام بسيط.',
    text_ar: 'شو بنعمل ببياناتك، بكلام بسيط.',
  },
}

const shop = {
  '@context': 'https://schema.org',
  '@type': 'OnlineStore',
  name: 'Bellmont',
  alternateName: 'بيلمونت',
  url: `${ORIGIN}/`,
  logo: `${ORIGIN}/brand/share-logo.jpg`,
  sameAs: [instagramLink()],
}

const product = (tie, url) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: `${tie.name} Tie`,
  alternateName: tie.name_ar,
  description: tie.description,
  sku: tie.id,
  color: findColor(tie.color)?.name,
  category: 'Neckties',
  image: tie.images.map((x) => ORIGIN + x),
  brand: { '@type': 'Brand', name: 'Bellmont' },
  offers: { '@type': 'Offer', url, price: tie.price, priceCurrency: site.currencyCode },
})

/** { title, description, url, index, data } for an address; `index: false` keeps it out of Google. */
export function pageHead(pathname, isAr = false) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const url = ORIGIN + path
  const page = PAGES[path]
  if (page) return { title: isAr ? page.title_ar : page.title, description: isAr ? page.text_ar : page.text, url, index: true, data: path === '/' ? shop : null }
  const tie = path.startsWith('/tie/') && findTie(path.slice(5))
  if (tie) {
    return {
      title: isAr ? `${tie.name_ar} · ربطة عنق ${tie.id} | Bellmont` : `${tie.name} Tie ${tie.id} · ${tie.name_ar} | Bellmont`,
      description: isAr ? tie.description_ar : `${tie.description} ${tie.description_ar}`,
      url: `${ORIGIN}/tie/${tie.slug}`,
      index: tie.active !== false,
      data: tie.active !== false ? product(tie, `${ORIGIN}/tie/${tie.slug}`) : null,
    }
  }
  return { title: 'Bellmont', description: PAGES['/'][isAr ? 'text_ar' : 'text'], url, index: false, data: null }
}

/** Every page that should be found on Google. */
export const publicPages = () => [...Object.keys(PAGES).map((path) => ({ path, images: [] })), ...ties.map((x) => ({ path: `/tie/${x.slug}`, images: x.images }))]
