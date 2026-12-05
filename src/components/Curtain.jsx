import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Monogram } from './Icons'
import { site } from '../lib'
import { useLang } from '../i18n'

const EASE = [0.76, 0, 0.24, 1]

/**
 * Full-screen velvet curtain shown when the site opens.
 * Stage 1: closed curtain with the brand reveal.
 * Stage 2: the two panels draw apart and the site is revealed.
 */
export default function Curtain({ onOpened }) {
  const { t: tr } = useLang()
  const [stage, setStage] = useState('closed') // closed -> opening -> gone

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => setStage('opening'), 2600)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (stage === 'opening') {
      const t = setTimeout(() => {
        setStage('gone')
        document.body.style.overflow = ''
        onOpened?.()
      }, 1900)
      return () => clearTimeout(t)
    }
  }, [stage, onOpened])

  const opening = stage === 'opening'

  return (
    <AnimatePresence>
      {stage !== 'gone' && (
        <motion.div className="curtain" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          {/* Valance */}
          <motion.div
            className="curtain__valance"
            animate={opening ? { y: '-110%' } : { y: 0 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.5 }}
          >
            <div className="curtain__fringe" />
          </motion.div>

          {/* Panels */}
          <motion.div
            className="curtain__panel curtain__panel--left"
            initial={{ x: 0 }}
            animate={opening ? { x: '-102%', skewY: -2 } : { x: 0 }}
            transition={{ duration: 1.6, ease: EASE }}
          >
            <div className="curtain__tieback" />
          </motion.div>
          <motion.div
            className="curtain__panel curtain__panel--right"
            initial={{ x: 0 }}
            animate={opening ? { x: '102%', skewY: 2 } : { x: 0 }}
            transition={{ duration: 1.6, ease: EASE }}
          >
            <div className="curtain__tieback" />
          </motion.div>

          {/* Center brand */}
          <motion.div
            className="curtain__brand"
            initial={{ opacity: 0, y: 20 }}
            animate={opening ? { opacity: 0, scale: 1.15, filter: 'blur(6px)' } : { opacity: 1, y: 0 }}
            transition={opening ? { duration: 0.6 } : { duration: 1.2, delay: 0.3, ease: 'easeOut' }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.2 }}>
              <Monogram size={84} className="gold-text" />
            </motion.div>
            <h1 className="curtain__title">{site.brand.toUpperCase()}</h1>
            <motion.span
              className="curtain__line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1, delay: 0.9, ease: EASE }}
            />
            <p className="curtain__sub">{tr('subtitle')}</p>
          </motion.div>

          {!opening && (
            <motion.button
              className="curtain__skip"
              onClick={() => setStage('opening')}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              {tr('enter')}
            </motion.button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
