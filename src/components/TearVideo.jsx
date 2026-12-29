import { useEffect, useRef, useState } from 'react'

// Soft edges, so the paper in the video melts into the cream section
const fade = {
  maskImage: 'linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)',
  maskComposite: 'intersect',
  WebkitMaskImage: 'linear-gradient(to right, transparent, #000 7%, #000 93%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)',
  WebkitMaskComposite: 'source-in',
}

// Remembered until the page is refreshed, also when the customer opens a tie and comes back
let played = false

/* Hands tear the section open and the logo appears. Plays once per page load, then stays on the logo. */
export default function TearVideo({ label }) {
  const ref = useRef(null)
  // still = the finished picture: already played, reduced motion, or a phone that refuses autoplay
  const [still, setStill] = useState(() => played || window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const video = ref.current
    if (still || !video) return
    video.muted = true
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.55) return
      watch.disconnect()
      played = true
      video.play().catch((e) => { if (e.name !== 'AbortError') setStill(true) })
    }, { threshold: 0.55 })
    watch.observe(video)
    return () => watch.disconnect()
  }, [still])

  if (still) return <img src="/brand/tear-end.jpg" alt={label} loading="lazy" className="aspect-square w-full object-cover" style={fade} />
  return (
    <video ref={ref} muted playsInline preload="metadata" poster="/brand/tear-start.jpg" aria-label={label} className="aspect-square w-full object-cover" style={fade}>
      <source src="/brand/tear.mp4" type="video/mp4" />
    </video>
  )
}
