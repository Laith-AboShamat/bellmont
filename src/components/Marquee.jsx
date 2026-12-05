import { useLang } from '../i18n'

export default function Marquee() {
  const { t } = useLang()
  const words = t('marquee')
  const row = [...words, ...words]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[...row, ...row].map((w, i) => (
          <span key={i}>
            {w} <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  )
}
