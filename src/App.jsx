import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Curtain from './components/Curtain'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Catalog from './components/Catalog'
import BagDrawer from './components/BagDrawer'
import { Banner, Experience, FloatingWhatsApp, Footer, HowToOrder, Spotlight } from './components/Sections'
import ProductPage from './pages/ProductPage'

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
      <Experience />
      <Banner />
      <HowToOrder />
    </main>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)
  const onOpened = useCallback(() => setReady(true), [])

  return (
    <>
      <Curtain onOpened={onOpened} />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home ready={ready} />} />
        <Route path="/tie/:slug" element={<ProductPage />} />
        <Route path="*" element={<Home ready={ready} />} />
      </Routes>
      <Footer />
      <FloatingWhatsApp />
      <BagDrawer />
    </>
  )
}
