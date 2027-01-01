import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { BagProvider } from './context/BagContext'
import { WishlistProvider } from './context/WishlistContext'
import { LangProvider } from './i18n'
import App from './App'
import SafeArea from './components/SafeArea'
import { clearView } from './catalogView'
import './index.css'

/*
 * A reload starts at the top of the page (the hero, on the homepage), not where the visitor left off.
 * Only on reload: the Back button must still return to the same place in the collection.
 */
if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  window.history.scrollRestoration = 'manual'
  // drop "#catalog" and any remembered scroll target, which would scroll the page down again
  // (an order link keeps its hash: the whole order is in it)
  const orderHash = ['/o', '/order'].includes(window.location.pathname) ? window.location.hash : ''
  window.history.replaceState(null, '', window.location.pathname + window.location.search + orderHash)
  window.scrollTo(0, 0)
  clearView()
  window.addEventListener('load', () => setTimeout(() => (window.history.scrollRestoration = 'auto'), 500), { once: true })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SafeArea>
    <BrowserRouter>
      <LangProvider>
        <BagProvider>
          <WishlistProvider>
            <App />
          </WishlistProvider>
        </BagProvider>
      </LangProvider>
    </BrowserRouter>
    </SafeArea>
  </StrictMode>,
)
