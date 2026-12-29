import { useLang } from '../i18n'
import { campaign, offer } from '../lib'

export default function Marquee() {
  const { t, L } = useLang()
  const words = offer ? [L(campaign, 'offerName'), ...t('marquee')] : t('marquee')
  const row = [...words, ...words]
  return (
    <div className="overflow-hidden border-y border-gold/30 bg-burgundy py-[18px] text-gold-light" aria-hidden="true">
      <div className="flex w-max animate-marquee [direction:ltr]">
        {[...row, ...row].map((w, i) => (
          <span
            key={i}
            className="whitespace-nowrap pe-[2.4em] font-caps text-[0.9rem] uppercase tracking-[0.35em] ar:font-serif ar:text-[1.15rem]"
          >
            {w} <i className="ms-[2.4em] text-[0.7em] not-italic text-gold">✦</i>
          </span>
        ))}
      </div>
    </div>
  )
}
