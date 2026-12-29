import { useEffect } from 'react'
import { Link, useLocation, useNavigationType } from 'react-router-dom'
import { Plus } from 'lucide-react'
import BellFace from '../components/BellFace'
import { openBell } from '../components/Bell'
import { InstagramIcon, WhatsAppIcon } from '../components/Icons'
import { answerText, faq } from '../bell'
import { campaign, instagramDmLink, showWelcome, whatsappLink } from '../lib'
import { useLang } from '../i18n'
import privacy from '../data/privacy.json'
import { btn, container, cx, eyebrow, sectionTitle } from '../ui'

function Page({ eyebrowText, title, lead, children }) {
  const { key } = useLocation()
  const navType = useNavigationType()
  useEffect(() => {
    // Back and Forward return to the old position by themselves
    if (navType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [key, navType])
  useEffect(() => {
    const before = document.title
    document.title = `${title} · Bellmont`
    return () => {
      document.title = before
    }
  }, [title])
  return (
    <main className="min-h-[80vh] pb-[100px] pt-[130px]">
      <div className={cx(container, 'max-w-[820px]')}>
        <span className={cx(eyebrow, 'text-gold-deep')}>{eyebrowText}</span>
        <h1 className={sectionTitle}>{title}</h1>
        <p className="mb-12 max-w-[62ch] text-[1.08rem] text-muted">{lead}</p>
        {children}
      </div>
    </main>
  )
}

function Contact({ t }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a className={btn.burgundy} href={whatsappLink(t('hello'))} target="_blank" rel="noreferrer">
        <WhatsAppIcon /> {t('chatWhatsapp')}
      </a>
      <a className={btn.outline} href={instagramDmLink()} target="_blank" rel="noreferrer">
        <InstagramIcon /> {t('dmInstagram')}
      </a>
    </div>
  )
}

/** Questions and answers: src/data/faq.json, the same ones Bell uses. */
export function FaqPage() {
  const { t, L } = useLang()
  return (
    <Page eyebrowText={t('faqEyebrow')} title={t('faqTitle')} lead={t('faqLead')}>
      {faq.groups.map((g) => (
        <section key={g.id} className="mb-11">
          <h2 className="mb-2 font-serif text-[1.7rem] text-burgundy">{L(g, 'name')}</h2>
          <div className="border-t border-line">
            {faq.items
              .filter((x) => x.group === g.id)
              .map((x) => (
                <details key={x.id} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-4 text-[1.08rem] text-ink transition-colors hover:text-burgundy [&::-webkit-details-marker]:hidden">
                    {L(x, 'q')}
                    <Plus size={18} strokeWidth={1.3} className="shrink-0 text-gold-deep transition-transform duration-300 group-open:rotate-45" />
                  </summary>
                  <p className="max-w-[62ch] whitespace-pre-line pb-5 text-[1.02rem] text-muted">{answerText(x, L)}</p>
                </details>
              ))}
          </div>
        </section>
      ))}
      <div className="mt-14 flex flex-col items-start gap-5 bg-cream p-7 sm:flex-row sm:items-center">
        {showWelcome && <BellFace tie={campaign.tie} lively className="h-[96px] w-auto shrink-0" />}
        <div>
          <h2 className="font-serif text-[1.6rem] text-burgundy-deep">{t('faqMore')}</h2>
          <p className="mb-5 text-muted">{t('faqMoreText')}</p>
          <div className="flex flex-wrap gap-3">
            {showWelcome && (
              <button className={btn.burgundy} onClick={openBell}>
                {t('faqAskBell')}
              </button>
            )}
            <a className={btn.outline} href={whatsappLink(t('hello'))} target="_blank" rel="noreferrer">
              <WhatsAppIcon /> {t('chatWhatsapp')}
            </a>
          </div>
        </div>
      </div>
    </Page>
  )
}

/** Text: src/data/privacy.json. Keep it true: change it when the site starts using a new service. */
export function PrivacyPage() {
  const { t, L, isAr } = useLang()
  const date = new Date(`${privacy.updated}T12:00`).toLocaleDateString(isAr ? 'ar-PS-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <Page eyebrowText={`${t('privacyUpdated')} ${date}`} title={t('privacyTitle')} lead={L(privacy, 'short')}>
      {privacy.sections.map((s) => (
        <section key={s.title} className="mb-9">
          <h2 className="mb-2 font-serif text-[1.6rem] text-burgundy">{L(s, 'title')}</h2>
          {L(s, 'text').map((p) => (
            <p key={p} className="mb-3 max-w-[65ch] text-[1.04rem]">
              {p}
            </p>
          ))}
        </section>
      ))}
      <Contact t={t} />
      <p className="mt-10">
        <Link to="/faq" className="text-burgundy underline underline-offset-4 hover:text-burgundy-deep">
          {t('faqTitle')}
        </Link>
      </p>
    </Page>
  )
}
