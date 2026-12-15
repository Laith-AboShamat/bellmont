import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import TieArt from './components/TieArt'
import { findColor, findPattern, formatPrice, site } from './lib'
import { formatDate } from './orderFile'

/* ------------------------------------------------------------------ */
/* Branded PNG receipt                                                  */
/* ------------------------------------------------------------------ */

const C = {
  night: '#2a0a10',
  deep: '#4a0c18',
  burgundy: '#6b1424',
  paper: '#fbf7f1',
  cream: '#f7f0e6',
  cream2: '#efe5d6',
  gold: '#c9a27a',
  goldLight: '#e6cfa6',
  goldDeep: '#9c7748',
  ink: '#1a0d10',
  muted: '#7d6a66',
  line: 'rgba(74,12,24,0.14)',
}

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

function tieThumb(tie) {
  if (tie.images?.[0]) return loadImage(tie.thumb ?? tie.images[0])
  const svg = renderToStaticMarkup(createElement(TieArt, { base: tie.palette.base, accent: tie.palette.accent, pattern: tie.pattern }))
    .replace('<svg ', '<svg width="200" height="520" ')
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
}

async function loadFonts(lang) {
  if (!document.fonts?.load) return
  const jobs = [
    document.fonts.load('64px Cinzel', 'BELLMONT'),
    document.fonts.load('40px "Cormorant Garamond"', 'Order'),
    document.fonts.load('italic 40px "Cormorant Garamond"', 'Order'),
    document.fonts.load('24px Jost', 'Order'),
  ]
  if (lang === 'ar') {
    jobs.push(document.fonts.load('40px Amiri', 'طلب'), document.fonts.load('24px Tajawal', 'طلب'), document.fonts.load('500 24px Tajawal', 'طلب'))
  }
  await Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 2500))])
}

/** Draws text that may overflow onto several lines; returns the y after the last line. */
function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = String(text).split(/\s+/)
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y)
      line = w
      y += lineH
    } else line = test
  }
  if (line) ctx.fillText(line, x, y)
  return y + lineH
}

function countLines(ctx, text, maxW) {
  const words = String(text).split(/\s+/)
  let line = ''
  let n = 1
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) {
      n++
      line = w
    } else line = test
  }
  return n
}

/**
 * Renders the order as a branded PNG and returns it as a File.
 * The layout mirrors itself for Arabic.
 */
export async function renderOrderFile({ orderId, date, items, total, customer, lang, t, L }) {
  await loadFonts(lang)
  const thumbs = await Promise.all(items.map(({ tie }) => tieThumb(tie)))

  const ar = lang === 'ar'
  const serif = ar ? 'Amiri, serif' : '"Cormorant Garamond", Georgia, serif'
  const sans = ar ? 'Tajawal, sans-serif' : 'Jost, sans-serif'
  const W = 1080
  const PAD = 80
  const HEADER = 330
  const ROW = 168

  const details = [
    [t('name'), customer.name],
    [t('phone'), `⁦${customer.phone}⁩`], // keep digits left-to-right inside Arabic text
    customer.city && [t('city'), customer.city],
    customer.address && [t('address'), customer.address],
    customer.notes && [t('notes'), customer.notes],
  ].filter(Boolean)

  // measure detail rows (values can wrap)
  const measure = document.createElement('canvas').getContext('2d')
  measure.font = `400 30px ${sans}`
  const valueW = W - PAD * 2 - 230
  const detailH = details.reduce((h, [, v]) => h + 22 + countLines(measure, v, valueW) * 40, 0)

  const H = HEADER + 200 + 70 + detailH + 90 + items.length * ROW + 190 + 190
  const scale = 1.5
  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  ctx.direction = ar ? 'rtl' : 'ltr'
  ctx.textBaseline = 'alphabetic'
  const X = (x) => (ar ? W - x : x) // mirror horizontal positions for Arabic
  const spacing = (px) => {
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`
  }

  // paper
  ctx.fillStyle = C.paper
  ctx.fillRect(0, 0, W, H)

  // ---------- header ----------
  const hg = ctx.createLinearGradient(0, 0, 0, HEADER)
  hg.addColorStop(0, C.night)
  hg.addColorStop(1, C.deep)
  ctx.fillStyle = hg
  ctx.fillRect(0, 0, W, HEADER)
  const glow = ctx.createRadialGradient(W / 2, HEADER * 0.45, 0, W / 2, HEADER * 0.45, 420)
  glow.addColorStop(0, 'rgba(201,162,122,0.22)')
  glow.addColorStop(1, 'rgba(201,162,122,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, HEADER)
  ctx.strokeStyle = 'rgba(201,162,122,0.55)'
  ctx.lineWidth = 1
  ctx.strokeRect(24.5, 24.5, W - 49, HEADER - 49)

  const goldGrad = ctx.createLinearGradient(0, 130, 0, 200)
  goldGrad.addColorStop(0, '#f6e3c2')
  goldGrad.addColorStop(0.55, C.gold)
  goldGrad.addColorStop(1, C.goldDeep)

  ctx.textAlign = 'center'
  ctx.direction = 'ltr'
  ctx.fillStyle = C.gold
  ctx.font = '400 46px Cinzel, serif'
  spacing(-12)
  ctx.fillText('BM', W / 2 + 6, 104)
  ctx.fillStyle = goldGrad
  ctx.font = '400 74px Cinzel, serif'
  spacing(16)
  ctx.fillText('BELLMONT', W / 2 + 8, 198)
  ctx.fillStyle = C.goldLight
  ctx.font = `400 ${ar ? 24 : 18}px ${sans}`
  spacing(ar ? 0 : 9)
  ctx.direction = ar ? 'rtl' : 'ltr'
  ctx.fillText(ar ? t('subtitle') : t('subtitle').toUpperCase(), W / 2, 250)
  ctx.fillStyle = C.gold
  ctx.fillRect(W / 2 - 160, 222, 320, 1)
  spacing(0)

  // ---------- order title ----------
  let y = HEADER + 90
  ctx.textAlign = 'start'
  ctx.fillStyle = C.burgundy
  ctx.font = `${ar ? '700' : '500'} 58px ${serif}`
  ctx.fillText(t('orderFileTitle'), X(PAD), y)
  ctx.textAlign = 'end'
  ctx.fillStyle = C.goldDeep
  ctx.font = `400 ${ar ? 24 : 18}px ${sans}`
  spacing(ar ? 0 : 4)
  ctx.fillText(ar ? t('orderNo') : t('orderNo').toUpperCase(), X(W - PAD), y - 40)
  spacing(0)
  ctx.fillStyle = C.ink
  ctx.font = `500 30px ${sans}`
  ctx.direction = 'ltr'
  ctx.textAlign = ar ? 'left' : 'right'
  ctx.fillText(orderId, X(W - PAD), y)
  ctx.direction = ar ? 'rtl' : 'ltr'
  ctx.textAlign = 'end'
  ctx.fillStyle = C.muted
  ctx.font = `400 24px ${sans}`
  ctx.fillText(formatDate(date, lang), X(W - PAD), y + 40)

  y += 80
  ctx.fillStyle = C.line
  ctx.fillRect(PAD, y, W - PAD * 2, 1)

  // ---------- customer ----------
  y += 60
  ctx.textAlign = 'start'
  ctx.fillStyle = C.goldDeep
  ctx.font = `400 ${ar ? 24 : 18}px ${sans}`
  spacing(ar ? 0 : 5)
  ctx.fillText(ar ? t('customerDetails') : t('customerDetails').toUpperCase(), X(PAD), y)
  spacing(0)
  y += 22
  for (const [label, value] of details) {
    y += 40
    ctx.textAlign = 'start'
    ctx.fillStyle = C.muted
    ctx.font = `400 26px ${sans}`
    ctx.fillText(label, X(PAD), y)
    ctx.fillStyle = C.ink
    ctx.font = `400 30px ${sans}`
    y = wrapText(ctx, value, X(PAD + 230), y, valueW, 40) - 40 + 22
  }

  y += 50
  ctx.fillStyle = C.line
  ctx.fillRect(PAD, y, W - PAD * 2, 1)

  // ---------- items ----------
  y += 40
  items.forEach(({ tie, qty }, i) => {
    const top = y + i * ROW
    // thumbnail card
    const tx = ar ? W - PAD - 100 : PAD
    const tg = ctx.createLinearGradient(tx, top, tx + 100, top + 130)
    tg.addColorStop(0, C.cream)
    tg.addColorStop(1, C.cream2)
    ctx.fillStyle = tg
    ctx.fillRect(tx, top, 100, 132)
    const img = thumbs[i]
    if (img) {
      if (tie.images?.[0]) {
        const s = Math.max(100 / img.width, 132 / img.height)
        const w = img.width * s
        const h = img.height * s
        ctx.save()
        ctx.beginPath()
        ctx.rect(tx, top, 100, 132)
        ctx.clip()
        ctx.drawImage(img, tx + (100 - w) / 2, top + (132 - h) / 2, w, h)
        ctx.restore()
      } else {
        const h = 118
        const w = (h * 200) / 520
        ctx.drawImage(img, tx + (100 - w) / 2, top + 7, w, h)
      }
    }

    ctx.textAlign = 'start'
    ctx.fillStyle = C.ink
    ctx.font = `${ar ? '700' : '500'} 36px ${serif}`
    ctx.fillText(L(tie, 'name'), X(PAD + 130), top + 52)
    ctx.fillStyle = C.muted
    ctx.font = `400 24px ${sans}`
    ctx.fillText(`${tie.id}  ·  ${L(findColor(tie.color), 'name')}  ·  ${L(findPattern(tie.pattern), 'name')}`, X(PAD + 130), top + 92)
    ctx.fillText(`${t('qty')}: ${qty}  ×  ${formatPrice(tie.price)}`, X(PAD + 130), top + 126)

    ctx.textAlign = 'end'
    ctx.fillStyle = C.burgundy
    ctx.font = `500 32px ${sans}`
    ctx.fillText(formatPrice(tie.price * qty), X(W - PAD), top + 52)

    if (i < items.length - 1) {
      ctx.fillStyle = C.line
      ctx.fillRect(PAD, top + ROW - 18, W - PAD * 2, 1)
    }
  })

  // ---------- total ----------
  y += items.length * ROW + 10
  ctx.fillStyle = C.burgundy
  ctx.fillRect(PAD, y, W - PAD * 2, 2)
  y += 80
  ctx.textAlign = 'start'
  ctx.fillStyle = C.ink
  ctx.font = `400 ${ar ? 30 : 22}px ${sans}`
  spacing(ar ? 0 : 6)
  ctx.fillText(ar ? t('total') : t('total').toUpperCase(), X(PAD), y)
  spacing(0)
  ctx.textAlign = 'end'
  ctx.fillStyle = C.deep
  ctx.font = `600 56px ${serif}`
  ctx.fillText(formatPrice(total), X(W - PAD), y + 6)

  // ---------- footer ----------
  const fy = H - 190
  ctx.fillStyle = C.night
  ctx.fillRect(0, fy, W, 190)
  ctx.textAlign = 'center'
  ctx.fillStyle = C.goldLight
  ctx.font = `${ar ? '400' : 'italic 400'} 34px ${serif}`
  ctx.fillText(t('orderFileThanks'), W / 2, fy + 72)
  ctx.fillStyle = 'rgba(247,240,230,0.7)'
  ctx.font = `400 22px ${sans}`
  ctx.direction = 'ltr'
  ctx.fillText(`WhatsApp ${site.contact.whatsappDisplay}   ·   Instagram @${site.contact.instagram}`, W / 2, fy + 128)

  const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'))
  return new File([blob], `Bellmont-Order-${orderId}.png`, { type: 'image/png' })
}

