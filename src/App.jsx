import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Curtain from './components/Curtain'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Catalog from './components/Catalog'
import BagDrawer from './components/BagDrawer'
import { Banner, Experience, FloatingWhatsApp, Footer, HowToOrder, Spotlight } from './components/Sections'
import ProductPage from './pages/ProductPage'
import WishlistPage from './pages/WishlistPage'
import TieGuide from './components/TieGuide'
import RecentlyViewed from './components/RecentlyViewed'
import { initAnalytics, trackPage } from './analytics'
const OrderPage = lazy(() => import('./pages/OrderPage'))

function Home({ ready }) {
  const location = useLocation()
  useEffect(() => {
    const target = location.state?.scrollTo
    if (target) {
      requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' }))
    }
  }, [location])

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
  const isOrderLink = pathname.startsWith('/order')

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
      <Navbar />
      <Routes>
        <Route path="/" element={<Home ready={ready} />} />
        <Route path="/tie/:slug" element={<ProductPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/order" element={<Suspense fallback={<main className="min-h-screen" />}><OrderPage /></Suspense>} />
        <Route path="/o" element={<Suspense fallback={<main className="min-h-screen" />}><OrderPage /></Suspense>} />
        <Route path="*" element={<Home ready={ready} />} />
      </Routes>
      <Footer />
      <FloatingWhatsApp />
      <BagDrawer />
    </>
  )
}
