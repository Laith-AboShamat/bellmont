import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Globe, Menu, ShoppingBag, X } from 'lucide-react'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { site } from '../lib'

const links = [
  { key: 'navCollection', hash: 'catalog' },
  { key: 'navBox', hash: 'experience' },
  { key: 'navOrder', hash: 'order' },
  { key: 'navContact', hash: 'contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const { count, setOpen } = useBag()
  const { t, toggle, isAr } = useLang()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (hash) => {
    setMenu(false)
    if (location.pathname !== '/') {
      navigate('/', { state: { scrollTo: hash } })
    } else {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const LangBtn = ({ className = '' }) => (
    <button className={`lang-btn ${isAr ? '' : 'lang-btn--ar'} ${className}`} onClick={toggle} aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}>
      <Globe size={15} strokeWidth={1.4} />
      <span>{t('langSwitch')}</span>
    </button>
  )

  return (
    <>
      <header className={`nav ${scrolled || location.pathname !== '/' ? 'nav--solid' : ''}`}>
        <div className="nav__inner">
          <button className="nav__icon nav__burger" onClick={() => setMenu(true)} aria-label={t('openMenu')}>
            <Menu size={22} strokeWidth={1.4} />
          </button>
          <nav className="nav__links">
            {links.slice(0, 2).map((l) => (
              <button key={l.hash} onClick={() => go(l.hash)}>{t(l.key)}</button>
            ))}
          </nav>
          <Link to="/" className="nav__logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className="nav__brand">{site.brand.toUpperCase()}</span>
            <span className="nav__sub">{t('subtitle')}</span>
          </Link>
          <nav className="nav__links nav__links--right">
            {links.slice(2).map((l) => (
              <button key={l.hash} onClick={() => go(l.hash)}>{t(l.key)}</button>
            ))}
          </nav>
          <div className="nav__end">
            <LangBtn className="nav__lang" />
            <button className="nav__icon nav__bag" onClick={() => setOpen(true)} aria-label={t('openBag')}>
              <ShoppingBag size={21} strokeWidth={1.4} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span key={count} className="nav__count" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <button className="nav__icon mobile-menu__close" onClick={() => setMenu(false)} aria-label={t('closeMenu')}>
              <X size={26} strokeWidth={1.3} />
            </button>
            {links.map((l, i) => (
              <motion.button
                key={l.hash}
                onClick={() => go(l.hash)}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
              >
                {t(l.key)}
              </motion.button>
            ))}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
              <LangBtn className="lang-btn--menu" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
