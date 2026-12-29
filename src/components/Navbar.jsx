import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Globe, Heart, Menu, ShoppingBag, X } from 'lucide-react'
import { useWishlist } from '../context/WishlistContext'
import { useBag } from '../context/BagContext'
import { useLang } from '../i18n'
import { offer, site } from '../lib'
import { OfferBar } from './Offer'
import { container, cx } from '../ui'

const links = [
  { key: 'navCollection', hash: 'catalog' },
  { key: 'navGuide', hash: 'guide' },
  { key: 'navOrder', hash: 'order' },
  { key: 'navContact', hash: 'contact' },
]

const navLink =
  'relative whitespace-nowrap py-1.5 text-[0.7rem] uppercase tracking-[0.28em] opacity-85 transition-opacity hover:opacity-100 ar:text-[0.9rem] after:absolute after:bottom-0 after:start-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-gold after:transition-transform after:duration-400 after:ease-lux hover:after:origin-left hover:after:scale-x-100'

function LangButton({ menu = false }) {
  const { t, toggle, isAr } = useLang()
  return (
    <button
      onClick={toggle}
      aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
      className={cx(
        'inline-flex items-center gap-[7px] rounded-full text-gold-light transition hover:bg-gold-light/10',
        menu
          ? 'mt-[18px] border border-gold-light/35 px-[22px] py-2.5 text-base'
          : 'p-2 text-[0.78rem] xl:border xl:border-gold-light/35 xl:px-3 xl:py-[7px] xl:hover:border-gold-light',
      )}
    >
      <Globe size={15} strokeWidth={1.4} />
      <span className={cx(menu ? '' : 'hidden xl:inline', !isAr && 'font-[Tajawal] text-[0.9rem]')}>{t('langSwitch')}</span>
    </button>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const { count, setOpen } = useBag()
  const { count: wishCount } = useWishlist()
  const { t } = useLang()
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
    if (location.pathname !== '/') navigate('/', { state: { scrollTo: hash } })
    else document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
  }

  const solid = scrolled || location.pathname !== '/'

  const showOffer = offer && !['/o', '/order'].includes(location.pathname)

  return (
    <>
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-100 text-cream transition-all duration-500 ease-lux',
          solid ? 'bg-burgundy-night/92 pb-3 shadow-[0_10px_40px_rgba(0,0,0,0.18)] backdrop-blur-md' : 'pb-[22px]',
        )}
      >
        {showOffer && <OfferBar open={!scrolled} />}
        <div className={cx('transition-[padding] duration-500 ease-lux', solid ? 'pt-3' : 'pt-[22px]')}>
        <div className={cx(container, 'grid grid-cols-[1fr_auto_1fr] items-center gap-4')}>
          <button
            className="grid h-[42px] w-[42px] place-items-center justify-self-start lg:hidden"
            onClick={() => setMenu(true)}
            aria-label={t('openMenu')}
          >
            <Menu size={22} strokeWidth={1.4} />
          </button>
          <nav className="hidden gap-[22px] lg:flex xl:gap-[34px]">
            {links.slice(0, 2).map((l) => (
              <button key={l.hash} className={navLink} onClick={() => go(l.hash)}>
                {t(l.key)}
              </button>
            ))}
          </nav>

          <Link to="/" className="flex flex-col items-center leading-none" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className="latin ps-[0.22em] font-caps text-[1.45rem] tracking-[0.22em] text-gold-light">{site.brand.toUpperCase()}</span>
            <span className="mt-1.5 ps-[0.55em] text-[0.52rem] uppercase tracking-[0.55em] opacity-70 ar:text-[0.7rem]">{t('subtitle')}</span>
          </Link>

          <nav className="hidden justify-end gap-[22px] pe-[140px] lg:flex xl:gap-[34px] xl:pe-[225px]">
            {links.slice(2).map((l) => (
              <button key={l.hash} className={navLink} onClick={() => go(l.hash)}>
                {t(l.key)}
              </button>
            ))}
          </nav>

          <div className="flex items-center justify-self-end lg:absolute lg:end-[max(16px,calc((100%-1240px)/2))] lg:gap-1.5">
            <LangButton />
            <Link to="/wishlist" className="relative grid h-[42px] w-[42px] place-items-center" aria-label={t('wishTitle')} onClick={() => setMenu(false)}>
              <Heart size={20} strokeWidth={1.4} />
              {wishCount > 0 && (
                <span className="absolute end-0.5 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-cream px-[5px] text-[0.66rem] font-medium text-burgundy-night">
                  {wishCount}
                </span>
              )}
            </Link>
            <button className="relative grid h-[42px] w-[42px] place-items-center" onClick={() => setOpen(true)} aria-label={t('openBag')}>
              <ShoppingBag size={21} strokeWidth={1.4} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    className="absolute end-0.5 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-[5px] text-[0.66rem] font-medium text-burgundy-night"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 z-200 flex flex-col items-center justify-center gap-[22px] bg-burgundy-night"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <button
              className="absolute start-4 top-5 grid h-[42px] w-[42px] place-items-center text-cream"
              onClick={() => setMenu(false)}
              aria-label={t('closeMenu')}
            >
              <X size={26} strokeWidth={1.3} />
            </button>
            {links.map((l, i) => (
              <motion.button
                key={l.hash}
                className="font-serif text-[2.2rem] text-cream"
                onClick={() => go(l.hash)}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
              >
                {t(l.key)}
              </motion.button>
            ))}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
              <LangButton menu />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
