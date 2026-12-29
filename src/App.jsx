import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import Curtain from './components/Curtain'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Bell from './components/Bell'
import Catalog from './components/Catalog'
import BagDrawer from './components/BagDrawer'
import { Banner, Experience, FloatingWhatsApp, Footer, HowToOrder, Spotlight } from './components/Sections'
import ProductPage from './pages/ProductPage'
import WishlistPage from './pages/WishlistPage'
import { FaqPage, PrivacyPage } from './pages/InfoPages'
import TieGuide from './components/TieGuide'
import RecentlyViewed from './components/RecentlyViewed'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import PageHead from './components/PageHead'
import { cleanVisit, initAnalytics, trackPage } from './analytics'
const OrderPage = lazy(() => import('./pages/OrderPage'))

function Home({ ready }) {
  const location = useLocation()
  const navType = useNavigationType()
  useEffect(() => {
    // the browser's own Back and Forward return to the old scroll position by themselves
    if (navType === 'POP') return
    const { scrollTo: target, tie } = location.state ?? {}
    if (!target) return
    requestAnimationFrame(() => {
      // back from a tie: straight to its card, if it's in the open list
      const card = tie && document.getElementById(`tie-${tie}`)
      if (card) card.scrollIntoView({ behavior: 'instant', block: 'center' })
      else document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
    })
  }, [location, navType])

  return (
    <main>
      <Hero ready={ready} />
      <Marquee />
      <Spotlight />
      <Catalog />
      <RecentlyViewed />
      <Experience />
      <TieGuide />
      <Banner />
      <HowToOrder />
    </main>
  )
}

export default function App() {
  // order links are opened by Bellmont from the chat — no curtain there
  const { pathname } = useLocation()
  const isOrderLink = ['/o', '/order'].includes(pathname)

  useEffect(() => {
    initAnalytics()
  }, [])
  useEffect(() => {
    trackPage(pathname)
  }, [pathname])
  const [ready, setReady] = useState(isOrderLink)
  const onOpened = useCallback(() => setReady(true), [])

  return (
    <>
      {!isOrderLink && <Curtain onOpened={onOpened} />}
      <PageHead />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home ready={ready} />} />
        <Route path="/tie/:slug" element={<ProductPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/order" element={<Suspense fallback={<main className="min-h-screen" />}><OrderPage /></Suspense>} />
        <Route path="/o" element={<Suspense fallback={<main className="min-h-screen" />}><OrderPage /></Suspense>} />
        <Route path="*" element={<Home ready={ready} />} />
      </Routes>
      <Footer />
      <FloatingWhatsApp />
      <Bell ready={ready} />
      <BagDrawer />
      <Analytics beforeSend={cleanVisit} />
      {/* all tie pages count as one page, so their speed is easy to read */}
      <SpeedInsights beforeSend={cleanVisit} route={pathname.startsWith('/tie/') ? '/tie/[slug]' : pathname} />
    </>
  )
}
