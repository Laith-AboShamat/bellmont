import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { BagProvider } from './context/BagContext'
import { WishlistProvider } from './context/WishlistContext'
import { LangProvider } from './i18n'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LangProvider>
        <BagProvider>
          <WishlistProvider>
            <App />
          </WishlistProvider>
        </BagProvider>
      </LangProvider>
    </BrowserRouter>
  </StrictMode>,
)
