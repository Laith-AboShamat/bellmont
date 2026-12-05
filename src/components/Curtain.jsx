import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Monogram } from './Icons'
import { site } from '../lib'
import { useLang } from '../i18n'
import { FRAG, VERT } from './curtainShader'

const HOLD = 2600 // ms the curtain stays closed before opening by itself
const OPEN = 3.0 // s to draw the drapes open
const FADE = 0.8 // s to fade the bunched drapes away
const START_SITE_AT = 0.3 // fraction of OPEN when the page behind starts animating

const clamp01 = (v) => Math.min(1, Math.max(0, v))
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function setupGL(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl) return null
  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const u = (n) => gl.getUniformLocation(prog, n)
  return { gl, uRes: u('uRes'), uTime: u('uTime'), uP: u('uP'), uFade: u('uFade'), uLift: u('uLift') }
}

/**
 * Full-screen theatre curtain shown when the site opens.
 * Rendered with a WebGL velvet shader; falls back to a simple fade if WebGL is unavailable.
 */
export default function Curtain({ onOpened }) {
  const { t } = useLang()
  const canvasRef = useRef(null)
  const openAt = useRef(null)
  const startedSite = useRef(false)
  const onOpenedRef = useRef(onOpened)
  const [phase, setPhase] = useState('closed') // closed -> opening -> done
  const [noGL, setNoGL] = useState(false)

  useEffect(() => {
    onOpenedRef.current = onOpened
  }, [onOpened])

  const startSite = () => {
    if (!startedSite.current) {
      startedSite.current = true
      onOpenedRef.current?.()
    }
  }

  // hold, then open by itself
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const tm = setTimeout(() => setPhase((p) => (p === 'closed' ? 'opening' : p)), HOLD)
    return () => clearTimeout(tm)
  }, [])

  useEffect(() => {
    if (phase === 'opening' && openAt.current == null) openAt.current = performance.now()
    if (phase === 'opening' && noGL) {
      startSite()
      const tm = setTimeout(() => setPhase('done'), 1000)
      return () => clearTimeout(tm)
    }
    if (phase === 'done') {
      document.body.style.overflow = ''
      startSite()
    }
  }, [phase, noGL])

  // render loop
  useEffect(() => {
    const canvas = canvasRef.current
    let ctx
    try {
      ctx = setupGL(canvas)
    } catch (err) {
      console.warn('Curtain shader failed, using fallback', err)
    }
    if (!ctx) {
      setNoGL(true)
      return
    }
    const { gl } = ctx
    const t0 = performance.now()
    let raf = 0

    const frame = (now) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }

      let p = 0
      let fade = 0
      if (openAt.current != null) {
        const e = (now - openAt.current) / 1000
        p = easeInOut(clamp01(e / OPEN))
        if (e > OPEN * START_SITE_AT) startSite()
        fade = easeInOut(clamp01((e - OPEN - 0.1) / FADE))
        if (fade >= 1) {
          setPhase('done')
          return
        }
      }

      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(ctx.uRes, w, h)
      gl.uniform1f(ctx.uTime, (now - t0) / 1000)
      gl.uniform1f(ctx.uP, p)
      gl.uniform1f(ctx.uFade, fade)
      gl.uniform1f(ctx.uLift, fade)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  if (phase === 'done') return null
  const closed = phase === 'closed'

  return (
    <motion.div
      className={`fixed inset-0 z-1000 overflow-hidden ${noGL ? 'bg-burgundy-night' : ''}`}
      animate={noGL && !closed ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 1 }}
    >
      {/* dark stage behind the very first frame, so nothing flashes before WebGL paints */}
      <motion.div
        className="absolute inset-0 bg-[#1a0508]"
        animate={{ opacity: closed ? 1 : 0 }}
        transition={{ duration: 0.4, delay: closed ? 0 : 0.2 }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* brand */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-4 flex flex-col items-center justify-center gap-1.5 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={closed ? { opacity: 1, y: 0 } : { opacity: 0, scale: 1.12, filter: 'blur(8px)' }}
        transition={closed ? { duration: 1.4, delay: 0.4, ease: 'easeOut' } : { duration: 0.7 }}
      >
        <motion.div
          className="text-gold"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        >
          <Monogram size={84} />
        </motion.div>
        <h1 className="latin mt-2 bg-linear-to-b from-[#f6e3c2] via-gold via-55% to-gold-deep bg-clip-text ps-[0.16em] font-caps text-[clamp(2.6rem,9vw,6.4rem)] font-normal tracking-[0.16em] text-transparent drop-shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
          {site.brand.toUpperCase()}
        </h1>
        <motion.span
          className="h-px w-[min(260px,50vw)] bg-gold"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.1, delay: 1, ease: [0.76, 0, 0.24, 1] }}
        />
        <p className="mt-2.5 ps-[0.6em] font-sans text-[0.8rem] uppercase tracking-[0.6em] text-gold-light ar:text-base">
          {t('subtitle')}
        </p>
      </motion.div>

      {closed && (
        <motion.button
          onClick={() => setPhase('opening')}
          className="absolute bottom-[7vh] left-1/2 z-5 -translate-x-1/2 border border-gold-light/35 bg-[rgb(26_5_8/0.25)] px-7 py-3 ps-[calc(28px+0.4em)] text-[0.7rem] uppercase tracking-[0.4em] text-gold-light backdrop-blur-sm transition hover:border-gold-light hover:bg-gold-light/10 ar:text-[0.95rem]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          {t('enter')}
        </motion.button>
      )}
    </motion.div>
  )
}
