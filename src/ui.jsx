/** Shared Tailwind class recipes and tiny presentational helpers. */

export const cx = (...a) => a.filter(Boolean).join(' ')

export const container = 'mx-auto w-[min(1240px,100%-32px)]'

export const eyebrow = 'inline-block font-sans text-[0.72rem] font-normal uppercase tracking-[0.42em] ar:text-[0.85rem]'

export const sectionHead = 'mx-auto mb-12 max-w-[680px] text-center'

export const sectionTitle =
  'my-3.5 font-serif text-[clamp(2.1rem,4.6vw,3.6rem)] font-normal leading-[1.08] text-burgundy-deep ar:leading-[1.3]'

const btnBase =
  'relative inline-flex items-center justify-center gap-2.5 overflow-hidden whitespace-nowrap border border-transparent px-[30px] py-[15px] font-sans text-[0.74rem] font-normal uppercase tracking-[0.24em] transition duration-400 ease-lux hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45 ar:text-[0.9rem]'

export const btn = {
  burgundy: cx(btnBase, 'bg-burgundy text-cream hover:bg-burgundy-deep disabled:hover:bg-burgundy'),
  outline: cx(btnBase, 'border-burgundy text-burgundy hover:bg-burgundy hover:text-cream'),
  ghostDark: cx(btnBase, 'border-line text-burgundy hover:border-burgundy'),
  wa: cx(btnBase, 'bg-wa text-white hover:brightness-95'),
}

export const linkUnderline =
  'bg-[linear-gradient(currentColor,currentColor)] bg-size-[100%_1px] bg-position-[0_100%] bg-no-repeat pb-[3px] text-[0.75rem] uppercase tracking-[0.2em] text-burgundy transition-[background-size] duration-400 hover:bg-size-[0_1px] hover:bg-position-[100%_100%] ar:text-[0.9rem]'

export const overlay = 'fixed inset-0 z-300 bg-[rgb(20_5_8/0.62)] backdrop-blur-[6px]'

export const tagStyles = {
  bestseller: 'bg-burgundy text-cream',
  new: 'bg-ink text-cream',
  limited: 'border border-burgundy text-burgundy',
  soldout: 'bg-[#8a807c] text-cream',
}

export function Specs({ items, large = false }) {
  return (
    <dl
      className={cx(
        'grid w-full gap-x-6 gap-y-3',
        large ? 'grid-cols-2 border-y border-line py-[22px] md:grid-cols-3' : 'my-1.5 grid-cols-2 border-t border-line pt-4',
      )}
    >
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col">
          <dt className="text-[0.6rem] uppercase tracking-[0.28em] text-gold-deep ar:text-[0.85rem]">{label}</dt>
          <dd className="mt-0.5 flex items-center gap-2 text-[0.95rem]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
