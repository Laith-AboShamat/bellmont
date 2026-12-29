import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, X } from 'lucide-react'
import BellFace from './BellFace'
import { WhatsAppIcon } from './Icons'
import { answerText, faq, findAnswer, reply, tiesFor } from '../bell'
import { campaign, catalog, findTie, formatPrice, offer, showWelcome, whatsappLink } from '../lib'
import { useLang } from '../i18n'
import { cx } from '../ui'

const EASE = [0.22, 1, 0.36, 1]
const SEEN = 'bellmont-welcome-seen'

const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN) === '1'
  } catch {
    return false
  }
}
const markSeen = () => {
  try {
    sessionStorage.setItem(SEEN, '1')
  } catch {
    /* private mode */
  }
}

/** Opens Bell from anywhere on the site. */
export const openBell = () => window.dispatchEvent(new Event('bell:open'))

/** Small pieces falling through the header once: confetti, snow or stars, depending on the campaign. */
function Falling({ effect, accent }) {
  const [bits] = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      left: 3 + ((i * 41) % 94),
      delay: Math.random() * 0.9,
      time: 1.6 + Math.random() * 1.2,
      size: 3 + Math.random() * 4,
      turn: Math.random() * 540 - 270,
      tint: ['#e6cfa6', '#f7f0e6', '#c9a27a', accent][i % 4],
    })),
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className={cx('absolute -top-3 leading-none', effect === 'snow' && 'rounded-full')}
          style={{
            left: `${b.left}%`,
            color: b.tint,
            fontSize: b.size + 5,
            ...(effect === 'stars' ? {} : { width: b.size, height: effect === 'snow' ? b.size : b.size * 1.7, background: effect === 'snow' ? '#fff' : b.tint }),
          }}
          initial={{ y: 0, opacity: 0 }}
          animate={{ y: 170, rotate: effect === 'snow' ? 0 : b.turn, opacity: [0, 0.7, 0.7, 0] }}
          transition={{ duration: b.time, delay: b.delay, ease: 'linear' }}
        >
          {effect === 'stars' && '✦'}
        </motion.span>
      ))}
    </div>
  )
}

const bubble = 'max-w-[88%] whitespace-pre-line px-3.5 py-2.5 text-[0.95rem] leading-relaxed'
const chip =
  'border border-burgundy/30 bg-white px-3 py-2 text-start text-[0.88rem] leading-snug text-burgundy transition-colors hover:border-burgundy hover:bg-burgundy hover:text-cream'

/**
 * Bell, the shop's helper: answers questions from ready answers (src/data/faq.json), shows ties by colour,
 * pattern or occasion, and passes anything else to WhatsApp. His greeting and the offer follow the season (campaigns.json).
 */
export default function Bell({ ready }) {
  const { t, L } = useLang()
  const { pathname } = useLocation()
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [teaser, setTeaser] = useState(false)
  // messages keep ids, not texts, so the whole chat follows the language switch
  const [chat, setChat] = useState([])
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const root = useRef(null)
  const button = useRef(null)
  const input = useRef(null)
  const list = useRef(null)
  const timer = useRef()

  // the greeting bubble: once per visit, for a few seconds
  useEffect(() => {
    if (!ready || wasSeen()) return
    const show = setTimeout(() => {
      setTeaser(true)
      markSeen()
    }, 3500)
    const hide = setTimeout(() => setTeaser(false), 10500)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [ready])

  useEffect(() => {
    const show = () => {
      setTeaser(false)
      setOpen(true)
    }
    window.addEventListener('bell:open', show)
    return () => {
      window.removeEventListener('bell:open', show)
      clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    // no automatic focus on phones: the keyboard would cover the questions
    if (window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onDown = (e) => !root.current?.contains(e.target) && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  useEffect(() => {
    // the latest question goes to the top, with its whole answer under it
    const el = list.current
    const asked = el && [...el.querySelectorAll('[data-asked]')].pop()
    if (asked) el.scrollTop += asked.getBoundingClientRect().top - el.getBoundingClientRect().top - 14
  }, [chat, typing, open])

  if (!showWelcome || !ready || ['/o', '/order'].includes(pathname)) return null

  const { tie, card, effect } = campaign

  const say = (mine, answers) => {
    clearTimeout(timer.current)
    setChat((c) => [...c, { ...mine, me: true }])
    setTyping(true)
    timer.current = setTimeout(() => {
      setTyping(false)
      setChat((c) => [...c, ...answers])
    }, still ? 0 : 650)
  }
  const ask = (id) => say({ kind: 'question', id }, [{ kind: 'answer', id }])
  const pick = (id) => say({ kind: 'occasion', id }, [{ kind: 'ties', ids: tiesFor(id) }])
  const send = (e) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || typing) return
    setDraft('')
    say({ kind: 'text', text }, reply(text))
  }

  const toggle = () => {
    markSeen()
    setTeaser(false)
    setOpen((v) => !v)
  }
  const close = () => setOpen(false)

  const last = chat[chat.length - 1]
  const lastItem = last?.kind === 'answer' ? findAnswer(last.id) : null
  const chips = typing ? [] : (!chat.length ? faq.start : lastItem?.next ?? ['how-to-order', 'delivery', 'contact']).map(findAnswer).filter((x) => x?.q)

  return (
    <div ref={root} className="fixed bottom-4 left-4 z-250 md:bottom-[22px] md:left-[22px]">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t('bellName')}
            className="absolute bottom-[calc(100%+30px)] left-0 flex h-[min(600px,calc(100dvh-190px))] w-[min(380px,calc(100vw-32px))] origin-bottom-left flex-col overflow-hidden bg-paper text-ink shadow-[0_30px_70px_-20px_rgba(0,0,0,0.65),0_0_0_1px_rgb(201_162_122/0.5)]"
            initial={{ opacity: 0, scale: 0.4, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: 20 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <div className="relative shrink-0 text-cream" style={{ background: `linear-gradient(150deg, ${card[0]}, ${card[1]})` }}>
              <div className="bg-grain pointer-events-none absolute inset-0 opacity-7" />
              {effect !== 'none' && !still && <Falling effect={effect} accent={tie.accent} />}
              <div className="relative flex items-center gap-3.5 px-4 py-3">
                <BellFace tie={tie} lively className="h-[68px] w-auto shrink-0" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-serif text-[1.65rem] leading-tight text-gold-light">{t('bellName')}</h2>
                  <p className="text-[0.85rem] leading-snug text-cream/85">{t('bellRole')}</p>
                </div>
                <button className="-me-2 grid h-11 w-11 shrink-0 place-items-center self-start text-gold-light transition-colors hover:text-cream" onClick={close} aria-label={t('close')}>
                  <X size={20} strokeWidth={1.4} />
                </button>
              </div>
              {offer && (
                <button className="relative w-full border-t border-gold/35 bg-black/15 px-4 py-2 text-start text-[0.85rem] text-gold-light transition-colors hover:bg-black/30" onClick={() => !typing && ask('offer')}>
                  <strong className="font-medium">{L(campaign, 'offerName')}</strong> · {t('offerText').replace('{percent}', offer.percent).replace('{special}', offer.specialPercent)}
                </button>
              )}
            </div>

            <div ref={list} className="no-scrollbar flex min-h-0 flex-1 flex-col [&>*]:shrink-0 gap-2.5 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
              <p className={cx(bubble, 'self-start bg-cream-2')}>{`${L(campaign, 'title')}! ${t('bellIntro')}`}</p>
              {chat.map((m, i) => (
                <Message key={i} m={m} t={t} L={L} still={still} onLink={close} onPick={(id) => !typing && pick(id)} />
              ))}
              {typing && (
                <span className="flex w-max gap-1.5 self-start bg-cream-2 px-4 py-4" aria-label={t('bellTyping')}>
                  {[0, 1, 2].map((i) => (
                    <motion.i key={i} className="h-1.5 w-1.5 rounded-full bg-burgundy/60" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.7, delay: i * 0.12, repeat: Infinity }} />
                  ))}
                </span>
              )}
              {chips.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {chips.map((x) => (
                    <button key={x.id} className={chip} onClick={() => ask(x.id)}>
                      {L(x, 'q')}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form className="flex shrink-0 items-center gap-2 border-t border-line bg-white p-2.5" onSubmit={send}>
              <input
                ref={input}
                className="h-11 min-w-0 flex-1 bg-transparent px-2 text-[16px] text-ink outline-none placeholder:text-muted"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t('bellPlaceholder')}
                aria-label={t('bellPlaceholder')}
                maxLength={200}
                enterKeyHint="send"
              />
              <button className="grid h-11 w-11 shrink-0 place-items-center bg-burgundy text-cream transition-colors hover:bg-burgundy-deep disabled:opacity-35" disabled={!draft.trim() || typing} aria-label={t('bellSend')}>
                <ArrowUp size={19} strokeWidth={1.6} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {teaser && !open && (
          <motion.button
            className="absolute bottom-1.5 left-[calc(100%+20px)] w-max max-w-[calc(100vw-186px)] bg-cream px-4 py-2.5 text-start text-[0.9rem] leading-snug text-burgundy-deep shadow-[0_14px_34px_-10px_rgba(0,0,0,0.5)] before:absolute before:-left-1.5 before:top-1/2 before:h-3 before:w-3 before:-translate-y-1/2 before:rotate-45 before:bg-cream"
            onClick={toggle}
            initial={{ opacity: 0, x: -14, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            {L(campaign, 'teaser')}
            <span className="block text-[0.82rem] text-muted">{t('bellTeaser')}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <motion.button
        ref={button}
        className="relative block h-[54px] w-[54px] rounded-full bg-[radial-gradient(circle_at_50%_30%,var(--color-burgundy),var(--color-burgundy-night))] shadow-[0_0_0_1.5px_var(--color-gold),0_14px_30px_-6px_rgba(0,0,0,0.5)] md:h-[60px] md:w-[60px]"
        onClick={toggle}
        aria-expanded={open}
        aria-label={t('bellTeaser')}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4, type: 'spring', stiffness: 220, damping: 16 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
      >
        <BellFace tie={tie} lively className="absolute -top-[17px] left-1/2 h-[72px] w-auto -translate-x-1/2 drop-shadow-[0_5px_8px_rgba(0,0,0,0.4)] md:-top-[19px] md:h-[80px]" />
        {offer && (
          <bdi dir="ltr" className="latin absolute -bottom-1.5 -right-3 rounded-full bg-burgundy px-1.5 py-1 text-[0.68rem] font-medium leading-none text-cream shadow-[0_0_0_1.5px_var(--color-gold-light)]">
            −{offer.percent}%
          </bdi>
        )}
      </motion.button>
    </div>
  )
}

const actionClass = 'mt-1 inline-flex w-max items-center gap-2 bg-burgundy px-4 py-2.5 text-[0.88rem] text-cream transition-colors hover:bg-burgundy-deep'

function WhatsAppButton({ text, t }) {
  return (
    <a className={cx(actionClass, 'bg-[#128c4b]! hover:brightness-95')} href={whatsappLink(text)} target="_blank" rel="noreferrer">
      <WhatsAppIcon size={17} /> {t('chatWhatsapp')}
    </a>
  )
}

/** The button under an answer: "action" in faq.json. */
function Action({ name, t, onLink }) {
  if (name === 'whatsapp') return <WhatsAppButton text={t('hello')} t={t} />
  const [to, state, label] =
    {
      catalog: ['/', { scrollTo: 'catalog' }, t('heroCta')],
      guide: ['/', { scrollTo: 'guide' }, t('navGuide')],
      wishlist: ['/wishlist', null, t('wishTitle')],
      privacy: ['/privacy', null, t('privacyTitle')],
    }[name] ?? []
  return to ? (
    <Link className={actionClass} to={to} state={state} onClick={onLink}>
      {label}
    </Link>
  ) : null
}

function Message({ m, t, L, still, onLink, onPick }) {
  const enter = still ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, ease: EASE } }
  if (m.me) {
    const text = m.kind === 'text' ? m.text : m.kind === 'occasion' ? L(catalog.occasions.find((o) => o.id === m.id), 'name') : L(findAnswer(m.id), 'q')
    return (
      <motion.p data-asked className={cx(bubble, 'self-end break-words bg-burgundy text-cream')} dir="auto" {...enter}>
        {text}
      </motion.p>
    )
  }
  if (m.kind === 'ties') {
    return (
      <motion.div className="flex flex-col items-start gap-2" {...enter}>
        <p className={cx(bubble, 'bg-cream-2')}>{t('bellTies')}</p>
        <div className="grid w-full grid-cols-3 gap-2">
          {m.ids.map(findTie).map((x) => (
            <Link key={x.id} to={`/tie/${x.slug}`} onClick={onLink} className="group flex flex-col bg-white text-[0.8rem] leading-snug shadow-[0_0_0_1px_var(--color-line)]">
              <img src={x.thumb} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
              <span className="flex flex-1 flex-col justify-between gap-1 p-2">
                <span className="text-ink group-hover:text-burgundy">{L(x, 'name')}</span>
                <span className="text-burgundy">{formatPrice(x.price)}</span>
              </span>
            </Link>
          ))}
        </div>
        <Action name="catalog" t={t} onLink={onLink} />
      </motion.div>
    )
  }
  if (m.kind === 'unknown') {
    return (
      <motion.div className="flex flex-col items-start gap-1.5" {...enter}>
        <p className={cx(bubble, 'bg-cream-2')}>{t('bellUnknown')}</p>
        <WhatsAppButton text={`${t('hello')}\n${m.text}`} t={t} />
      </motion.div>
    )
  }
  const item = findAnswer(m.id)
  return (
    <motion.div className="flex flex-col items-start gap-1.5" {...enter}>
      <p className={cx(bubble, 'bg-cream-2')}>{answerText(item, L)}</p>
      {item.pick && (
        <>
          <p className={cx(bubble, 'bg-cream-2')}>{t('bellPick')}</p>
          <div className="flex flex-wrap gap-2">
            {catalog.occasions.map((o) => (
              <button key={o.id} className={chip} onClick={() => onPick(o.id)}>
                {L(o, 'name')}
              </button>
            ))}
          </div>
        </>
      )}
      {item.action && <Action name={item.action} t={t} onLink={onLink} />}
    </motion.div>
  )
}
