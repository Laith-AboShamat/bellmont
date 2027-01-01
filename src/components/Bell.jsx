import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUp, Trash2, X } from 'lucide-react'
import BellActor from './BellActor'
import BellFace from './BellFace'
import { WhatsAppIcon } from './Icons'
import { answerText, chosen, faq, findAnswer, languageOf, reply, startGift, startParty, styled } from '../bell'
import { CHAT_KEY, loadChat, saveChat } from '../bellMemory'
import { bestColors, colorName, compareWhy, dressTip, extraTip, findGift, momentNames, momentTip, menSuit, optionsFor, pairReason, partyLink, sameShoeColor, shoeVerdict, suitTip, verdict, wearWith, whyThis } from '../stylist'
import { campaign, catalog, findTie, formatPrice, offer, showWelcome, whatsappLink } from '../lib'
import { speak, useLang } from '../i18n'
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

/** A soft bell "ding", made in the browser: no sound file. */
let sound
function ding() {
  try {
    sound ??= new (window.AudioContext || window.webkitAudioContext)()
    const now = sound.currentTime
    const out = sound.createGain()
    out.connect(sound.destination)
    out.gain.setValueAtTime(0.0001, now)
    out.gain.exponentialRampToValueAtTime(0.16, now + 0.01)
    out.gain.exponentialRampToValueAtTime(0.0001, now + 1.4)
    // a bell is a few tones at once, the high ones fading first
    for (const [freq, level] of [[1319, 1], [2637, 0.35], [3951, 0.12]]) {
      const tone = sound.createOscillator()
      const gain = sound.createGain()
      tone.frequency.value = freq
      gain.gain.value = level
      tone.connect(gain).connect(out)
      tone.start(now)
      tone.stop(now + 1.5)
    }
  } catch {
    /* no sound: nothing else changes */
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
  const { t, L, lang } = useLang()
  const { pathname } = useLocation()
  const still = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [teaser, setTeaser] = useState(false)
  // on every page load he walks in from the side, bows, straightens his tie and settles in his button (BellActor)
  const walks = !still
  const [entered, setEntered] = useState(false)
  const [walkedIn, setWalkedIn] = useState(false)
  // messages keep ids, not texts, so the whole chat follows the language switch; it is kept in this browser.
  // `lang` is the language the customer wrote in, while the site was in `site`: it counts until he switches the site
  const [chat, setChat] = useState(loadChat)
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const root = useRef(null)
  const button = useRef(null)
  const input = useRef(null)
  // the message box grows with what's typed in it
  useEffect(() => {
    const box = input.current
    if (!box) return
    box.style.height = 'auto'
    box.style.height = `${box.scrollHeight}px`
  }, [draft, open])
  const list = useRef(null)
  const timer = useRef()

  // with reduced motion there is no walk: a greeting bubble instead, once per visit, for a few seconds
  useEffect(() => {
    if (!ready || walks || wasSeen()) return
    const show = setTimeout(() => {
      setTeaser(true)
      markSeen()
    }, 3500)
    const hide = setTimeout(() => setTeaser(false), 10500)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [ready, walks])

  useEffect(() => {
    const show = () => {
      setTeaser(false)
      setOpen(true)
    }
    // the same chat in every open tab
    const sync = (e) => e.key === CHAT_KEY && setChat(loadChat())
    window.addEventListener('storage', sync)
    window.addEventListener('bell:open', show)
    return () => {
      window.removeEventListener('storage', sync)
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

  const style = [...chat].reverse().find((m) => m.kind === 'style')
  const langOf = (m) => (m?.lang && m.site === lang ? m.lang : lang)
  const talk = langOf(chat[chat.length - 1])
  const say = (mine, replies) => {
    clearTimeout(timer.current)
    const tongue = { lang: (mine.kind === 'text' && languageOf(mine.text)) || talk, site: lang }
    const answers = replies.map((m) => ({ ...m, ...tongue }))
    const asked = [...chat, { ...mine, ...tongue, me: true }]
    // saved with the answer already, in case the page is closed while he is "typing"
    saveChat([...asked, ...answers])
    setChat(asked)
    setTyping(true)
    timer.current = setTimeout(() => {
      setTyping(false)
      setChat([...asked, ...answers])
    }, still ? 0 : 650)
  }
  const forget = () => {
    clearTimeout(timer.current)
    setTyping(false)
    setChat([])
    saveChat([])
  }
  // the visitor's city, once he knows it
  const place = [...chat].reverse().find((m) => m.city && ['city', 'city-ask', 'area'].includes(m.id))
  const ask = (id) => say({ kind: 'question', id }, [id === 'delivery' && place ? place : { kind: 'answer', id }, ...(id === 'gift' ? [startGift()] : id === 'party' ? [startParty()] : [])])
  const pick = (id) => say({ kind: 'choice', type: 'occasion', id }, [style?.outfit.gift || style?.outfit.party ? styled({ occasion: id }) : styled({ ...style?.outfit, occasion: id }, [], style)])
  const choose = (type, id) => say({ kind: 'choice', type, id }, [styled(chosen(style.outfit, type, id), [], style)])
  const more = () => say({ kind: 'more', first: Boolean(style.want) }, [styled({ ...style.outfit, compare: undefined }, style.want ? [] : style.shown, style)])
  const send = (e) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text || typing) return
    setDraft('')
    // "okay" or a question he couldn't answer doesn't change the subject
    const last = [...chat].reverse().find((m) => !m.me && m.kind !== 'unknown' && m.id !== 'okay')
    say({ kind: 'text', text }, reply(text, { last: last?.id, lastCity: last?.city ?? place?.city, place, style, fresh: Boolean(style) && [...chat].reverse().find((m) => !m.me) === style }))
  }

  const toggle = () => {
    markSeen()
    setTeaser(false)
    if (!open) ding()
    setOpen((v) => !v)
  }
  const close = () => setOpen(false)

  const last = chat[chat.length - 1]
  const lastItem = last?.kind === 'answer' ? findAnswer(last.id) : null
  const chips = typing || last?.kind === 'style' ? [] : (!chat.length ? faq.start : lastItem?.next ?? ['how-to-order', 'delivery', 'contact']).map(findAnswer).filter((x) => x?.q)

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
                {chat.length > 0 && (
                  <button className="-me-4 grid h-11 w-11 shrink-0 place-items-center self-start text-gold-light/75 transition-colors hover:text-cream" onClick={forget} aria-label={t('bellForget')} title={t('bellForget')}>
                    <Trash2 size={17} strokeWidth={1.4} />
                  </button>
                )}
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
                <Message key={i} m={m} lang={langOf(m)} still={still} onLink={close} onPick={(id) => !typing && pick(id)} onChoose={choose} onMore={more} active={!typing && i === chat.length - 1} />
              ))}
              {typing && (
                <span className="flex w-max gap-1.5 self-start bg-cream-2 px-4 py-4" aria-label={t('bellTyping')}>
                  {[0, 1, 2].map((i) => (
                    <motion.i key={i} className="h-1.5 w-1.5 rounded-full bg-burgundy/60" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.7, delay: i * 0.12, repeat: Infinity }} />
                  ))}
                </span>
              )}
              {chips.length > 0 && (
                <div lang={talk} dir={talk === 'ar' ? 'rtl' : 'ltr'} className="bell-tongue mt-1.5 flex flex-wrap gap-2">
                  {chips.map((x) => (
                    <button key={x.id} className={chip} onClick={() => ask(x.id)}>
                      {speak[talk].L(x, 'q')}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form className="flex shrink-0 items-end gap-2 border-t border-line bg-white p-2.5" onSubmit={send}>
              {/* grows with the message up to five lines, then scrolls. Enter sends, Shift+Enter starts a new line */}
              <textarea
                ref={input}
                rows={1}
                className="max-h-[128px] min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2 py-[10px] text-[16px] leading-[24px] text-ink outline-none placeholder:text-muted"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e)
                }}
                placeholder={t('bellPlaceholder')}
                aria-label={t('bellPlaceholder')}
                maxLength={500}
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

      {walks && !walkedIn && (
        <BellActor
          tie={tie}
          onSettle={() => setEntered(true)}
          onDone={() => setWalkedIn(true)}
          onClick={() => {
            setEntered(true)
            setWalkedIn(true)
            toggle()
          }}
          className="absolute -bottom-2 -left-2 h-[170px] w-auto md:h-[215px]"
        />
      )}

      <motion.button
        ref={button}
        className="relative block h-[54px] w-[54px] rounded-full bg-[radial-gradient(circle_at_50%_30%,var(--color-burgundy),var(--color-burgundy-night))] shadow-[0_0_0_1.5px_var(--color-gold),0_14px_30px_-6px_rgba(0,0,0,0.5)] md:h-[60px] md:w-[60px]"
        onClick={toggle}
        aria-expanded={open}
        aria-label={t('bellTeaser')}
        {...(walks
          ? {
              // hidden while he walks in, then he pops into it
              initial: { opacity: 0, scale: 0.4 },
              animate: entered ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 },
              transition: { type: 'spring', stiffness: 320, damping: 15 },
              style: { pointerEvents: entered ? 'auto' : 'none' },
            }
          : {
              initial: { opacity: 0, y: 40 },
              animate: { opacity: 1, y: 0 },
              transition: { delay: 1.4, type: 'spring', stiffness: 220, damping: 16 },
            })}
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
function Action({ name, t, onLink, message }) {
  if (name === 'whatsapp') return <WhatsAppButton text={message ? `${t('hello')}\n${message}` : t('hello')} t={t} />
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

const optionName = (type, id, L) => L(optionsFor(type).find((o) => o.id === id), 'name')

const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1)

/** About the shoes, the belt and the dress he just heard of. */
function newAdvice(m, { t, L, isAr }) {
  const { suit, shoes, belt, dress, color, occasion } = m.outfit
  const out = []
  if (!color && (m.news?.includes('season') || m.news?.includes('time'))) out.push(momentTip(m.outfit, L))
  if (m.news?.includes('dress') && !color) out.push(dressTip(dress, L) || t('bellDress').replace('{color}', colorName(dress, isAr)))
  if (m.news?.includes('shoes')) {
    const level = suit ? shoeVerdict(suit, shoes) : 'only'
    const better = suit ? wearWith('shoes', suit, occasion).slice(0, 2).map((id) => colorName(id, isAr, true)).join(t('bellOr')) : ''
    out.push(
      t({ great: 'bellShoesGreat', fine: 'bellShoesFine', weak: 'bellShoesWeak', only: 'bellShoesOnly' }[level])
        .replace('{shoes}', colorName(shoes, isAr, true))
        .replace('{suit}', colorName(suit, isAr, true))
        .replace('{better}', better)
        .replace(/^.|\. ./g, (x) => x.toUpperCase()),
    )
  }
  if (m.news?.includes('belt') || (m.news?.includes('shoes') && belt)) out.push(shoes && sameShoeColor(shoes, belt) ? t('bellBeltGood') : extraTip('belt', L))
  return out
}

/** "What shoes go with it?": the best colours for the suit, or a tip about the belt, socks… */
const wantedAdvice = (m, { t, L, isAr }) =>
  m.want.map((w) => {
    if (w !== 'shoes' && w !== 'shirt') return extraTip(w, L)
    const { suit, occasion } = m.outfit
    const list = wearWith(w === 'shoes' ? 'shoes' : 'shirts', suit, occasion).map((id) => colorName(id, isAr, w === 'shoes'))
    return t(w === 'shoes' ? 'bellBestShoes' : 'bellBestShirts').replace('{suit}', colorName(suit, isAr, true)).replace('{list}', list.join(isAr ? '، ' : ', '))
  })

/** Two ties side by side: his choice, and what makes it the better one. */
function comparison(m, { t, L, isAr }) {
  const { suit, occasion } = m.outfit
  if (m.asks) return [t('bellCompareAsk')]
  const [win, lose] = m.ids.map(findTie)
  const { why, close, same, weak } = compareWhy(m.ids, m.outfit)
  const say = {
    suit: () => pairReason(suit, win.color, isAr) || t('bellWhy_suit').replace('{color}', colorName(suit, isAr, true)),
    suits: (list) => t('bellWhy_suits').replace('{list}', list.map((id) => colorName(id, isAr, true)).join(isAr ? '، ' : ', ')),
    vanish: () => t('bellWhy_vanish').replace('{lose}', lose.id),
    when: () => t('bellWhy_when').replace('{when}', momentNames(m.outfit, L).join(isAr ? '، ' : ', ')),
    occasion: () => t('bellWhy_occasion').replace('{occasion}', optionName('occasion', occasion, L)),
  }
  const text = (key, x) => say[key]?.(x) ?? t(`bellWhy_${key}`).replace('{color}', colorName(x, isAr, key === 'shoes'))
  const out = [t('bellCompare').replace('{win}', win.id), ...why.map(([key, x]) => `${text(key, x)}.`)]
  if (weak) out.push(t('bellCompareWeak').replace('{suit}', colorName(suit, isAr, true)).replace('{better}', bestColors(suit, win.color).map((id) => colorName(id, isAr, true)).join(t('bellOr'))).replace(/\. ./, (x) => x.toUpperCase()))
  else if (same) out.push(t('bellCompareSame'))
  else if (close) out.push(t('bellCompareClose'))
  return out
}

/** Bell as a stylist: what he understood, his advice, the ties with a reason each, and his next question. */
function Styled(props) {
  return props.m.outfit.party && props.m.ids.length ? <Party {...props} /> : <Outfit {...props} />
}

/** A tie with the reason it was chosen; `label` marks the one that stands out. */
function TieRow({ x, L, why, code, label, onLink }) {
  return (
    <Link to={`/tie/${x.slug}`} onClick={onLink} className={cx('group flex items-stretch gap-3 bg-white', label ? 'shadow-[0_0_0_1.5px_var(--color-gold)]' : 'shadow-[0_0_0_1px_var(--color-line)]')}>
      <img src={x.thumb} alt="" loading="lazy" className="h-[92px] w-[74px] shrink-0 object-cover" />
      <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 py-2 pe-3">
        {code && (
          <span className="text-[0.76rem] leading-snug text-gold-deep">
            <bdi>{x.id}</bdi>
            {label && ` · ${label}`}
          </span>
        )}
        <span className="text-[0.92rem] leading-snug text-ink group-hover:text-burgundy">{L(x, 'name')}</span>
        <span className="text-[0.8rem] leading-snug text-muted">{why}</span>
        <span className="text-[0.88rem] text-burgundy">{formatPrice(x.price)}</span>
      </span>
    </Link>
  )
}

/** The groom's tie, and matching ones for the men with him. */
function Party({ m, t, L, isAr, enter, onLink, onMore, active }) {
  const [groom, ...men] = m.ids.map(findTie)
  const { suit, dress, color } = m.outfit
  const theirs = menSuit(m.outfit)
  const parts = [
    suit && t('bellPartySuit').replace('{color}', colorName(suit, isAr, true)),
    theirs && t('bellMenSuit').replace('{color}', colorName(theirs, isAr, true)),
    dress && t('bellDressName').replace('{color}', colorName(dress, isAr)),
    ...momentNames(m.outfit, L),
  ].filter(Boolean)
  const why = (x) => {
    const link = partyLink(x, groom)
    return link ? t(`bellLink_${link}`) : whyThis(x, { suit: theirs, gift: true }, { L, t, isAr })
  }
  return (
    <motion.div className="flex w-full flex-col items-start gap-2" {...enter}>
      <p className={cx(bubble, 'bg-cream-2')}>
        <strong className="block font-medium text-burgundy">{[t('bellPartyFor'), ...parts].join(isAr ? '، ' : ', ')}</strong>
        {[...newAdvice(m, { t, L, isAr }), t('bellPartyTip')].filter(Boolean).join(' ')}
      </p>
      <div className="flex w-full flex-col gap-2">
        <TieRow x={groom} L={L} onLink={onLink} code label={t('bellForGroom')} why={whyThis(groom, { suit, dress, color, gift: true }, { L, t, isAr })} />
      </div>
      <p className={cx(bubble, 'bg-cream-2')}>{t('bellForMen')}</p>
      <div className="flex w-full flex-col gap-2">
        {men.map((x) => (
          <TieRow key={x.id} x={x} L={L} onLink={onLink} code why={why(x)} />
        ))}
      </div>
      <p className={cx(bubble, 'bg-cream-2')}>{t('bellPartyNote')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <WhatsAppButton t={t} text={`${t('hello')}\n${t('bellPartyOrder').replace('{groom}', groom.id).replace('{men}', men.map((x) => x.id).join(isAr ? ' أو ' : ' or '))}`} />
        {active && (
          <button className={cx(chip, 'mt-1 border-gold bg-cream')} onClick={onMore}>
            {t('bellMore')}
          </button>
        )}
      </div>
    </motion.div>
  )
}

function Outfit({ m, t, L, isAr, enter, onLink, onChoose, onMore, active }) {
  const { suit, shirt, shoes, occasion, busy, code } = m.outfit
  // chats from before the dress had its own place kept its colour as the tie's
  const oldDress = m.outfit.dress === true
  const dress = oldDress ? m.outfit.color : m.outfit.dress
  const color = m.outfit.color
  const wanted = code ? findTie(m.ids[0]).color : color
  const gift = findGift(m.outfit.gift)
  const parts = [
    suit && t('bellSuit').replace('{color}', colorName(suit, isAr, true)),
    shirt && t('bellShirt').replace('{color}', colorName(shirt, isAr)),
    shoes && t('bellShoes').replace('{color}', colorName(shoes, isAr, true)),
    dress && t('bellDressName').replace('{color}', colorName(dress, isAr)),
    occasion && optionName('occasion', occasion, L),
    // "evening" is said once
    ...momentNames(occasion === 'evening' ? { season: m.outfit.season } : m.outfit, L),
  ].filter(Boolean)
  const advice = newAdvice(m, { t, L, isAr })
  const pair = m.outfit.compare
  if (pair) advice.splice(0, advice.length, ...comparison(m, { t, L, isAr }))
  else if (gift && !m.again && !color) advice.push(L(gift, 'tip'))
  else if (m.repeat) advice.push(t(m.same ? 'bellSame' : 'bellPicked'))
  else if (m.outfit.mourning) advice.push(t('bellPicked'))
  else if (oldDress) advice.push(t('bellDress').replace('{color}', colorName(color, isAr)))
  else if (m.near) advice.push(t('bellNear').replace('{color}', colorName(color, isAr, true)))
  else if (suit && wanted) {
    const level = verdict(suit, wanted)
    const better = bestColors(suit, wanted).map((id) => colorName(id, isAr, true)).join(t('bellOr'))
    const text = t({ great: 'bellGreat', fine: 'bellFine', weak: 'bellWeak' }[level])
    advice.push(text.replace('{tie}', colorName(wanted, isAr, true)).replace('{suit}', colorName(suit, isAr, true)).replace('{better}', better))
    if (level === 'great' && pairReason(suit, wanted, isAr)) advice.push(`${pairReason(suit, wanted, isAr)}.`)
  } else if (m.same) advice.push(t('bellSame'))
  else if (suit && !m.again) advice.push(suitTip(suit, L))
  else if (m.again) advice.push(t('bellPicked'))
  if (busy) advice.push(t('bellBusy'))
  const options = m.asks && optionsFor(m.asks)
  return (
    <motion.div className="flex w-full flex-col items-start gap-2" {...enter}>
      {m.want && <p className={cx(bubble, 'bg-cream-2')}>{wantedAdvice(m, { t, L, isAr }).join(' ')}</p>}
      {m.ids.length > 0 && (
        <>
          <p className={cx(bubble, 'bg-cream-2')}>
            {(gift || parts.length > 0) && <strong className="block font-medium text-burgundy">{gift ? [L(gift, 'for'), ...parts].join(isAr ? '، ' : ', ') : t('bellFor').replace('{list}', parts.join(isAr ? '، ' : ', '))}</strong>}
            {advice.filter(Boolean).join(' ') || t('bellTies')}
          </p>
          <div className="flex w-full flex-col gap-2 empty:hidden">
            {(m.same ? [] : m.ids).map(findTie).map((x, i) => (
              <TieRow key={x.id} x={x} L={L} onLink={onLink} why={whyThis(x, m.outfit, { L, t, isAr })} code={Boolean(pair)} label={pair && !m.asks && !i ? t('bellChoice') : ''} />
            ))}
          </div>
        </>
      )}
      {gift && !pair && m.ids.length > 0 && !m.again && <p className={cx(bubble, 'bg-cream-2')}>{t('bellGiftNote')}</p>}
      {m.asks && <p className={cx(bubble, 'bg-cream-2')}>{t(`bellAsk_${m.asks}`)}</p>}
      {active && (
        <div className="flex flex-wrap gap-2">
          {options?.map((o) => (
            <button key={o.id} className={chip} onClick={() => onChoose(m.asks, o.id)}>
              {L(o, 'name')}
            </button>
          ))}
          {(m.ids.length > 0 || m.want) && !code && !(pair && m.asks) && (
            <button className={cx(chip, 'border-gold bg-cream')} onClick={onMore}>
              {t(m.want ? 'bellShowTies' : 'bellMore')}
            </button>
          )}
        </div>
      )}
    </motion.div>
  )
}

/** One message, in its own language. The sides stay as the site has them: the customer's on one, Bell's on the other. */
function Message({ lang, ...props }) {
  return (
    <div lang={lang} className="bell-tongue flex w-full flex-col">
      <Bubble {...props} {...speak[lang]} />
    </div>
  )
}

function Bubble({ m, t, L, isAr, still, onLink, onPick, onChoose, onMore, active }) {
  const enter = still ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, ease: EASE } }
  if (m.me) {
    const text = m.kind === 'text' ? m.text : m.kind === 'more' ? t(m.first ? 'bellShowTies' : 'bellMore') : m.kind === 'choice' ? optionName(m.type, m.id, L) : L(findAnswer(m.id), 'q')
    return (
      <motion.p data-asked className={cx(bubble, 'self-end break-words bg-burgundy text-cream')} dir="auto" {...enter}>
        {text}
      </motion.p>
    )
  }
  if (m.kind === 'style') return <Styled {...{ m, t, L, isAr, enter, onLink, onChoose, onMore, active }} />
  if (m.kind === 'suits') {
    const list = m.ids.map((id) => colorName(id, isAr, true)).join(isAr ? '، ' : ', ')
    return (
      <motion.p className={cx(bubble, 'self-start bg-cream-2')} {...enter}>
        {capital(t(m.shoes ? 'bellSuitsShoes' : 'bellSuits').replace('{tie}', colorName(m.shoes ?? m.color, isAr, true)).replace('{list}', list))}
      </motion.p>
    )
  }
  if (m.kind === 'ties') {
    return (
      <motion.div className="flex flex-col items-start gap-2" {...enter}>
        <p className={cx(bubble, 'bg-cream-2')}>{m.missing ? t(m.instead ? 'bellMissingOne' : 'bellMissing').replace('{code}', m.missing) : t('bellTies')}</p>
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
      <p className={cx(bubble, 'bg-cream-2')}>{answerText(item, L, m.city)}</p>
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
      {item.action && (
        <Action
          name={item.action}
          t={t}
          onLink={onLink}
          message={m.city ? t('bellAskCity').replace('{city}', L(m.city, 'name')) : m.id === 'delivery' ? t('bellAskDelivery') : ''}
        />
      )}
    </motion.div>
  )
}
