// Makes the website version of the tear video:
// swaps the AI-drawn logo for the real one behind the paper, and matches the paper to the section colour.
// Run from the project folder: node video/tear.mjs
import { spawn } from 'child_process'
import sharp from '../node_modules/sharp/dist/index.mjs'
const FF = 'video/node_modules/ffmpeg-static/ffmpeg.exe'
const SRC = 'marketing/tear-video/tear video.mp4'
const N = 1080, SIZE = N * N * 3, FPS = 24, END = 6.5
const GAIN = [247 / 237, 240 / 229, 230 / 216.5] // paper in the video -> section cream #f7f0e6
const BOX = { x0: 200, x1: 880, y0: 450, y1: 660 } // area around the logo
const read = (args) => new Promise((ok) => { const p = spawn(FF, ['-v', 'error', ...args, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']); const b = []; p.stdout.on('data', (d) => b.push(d)); p.on('close', () => ok(Buffer.concat(b))) })
const vf = ['-vf', `scale=${N}:${N}:flags=lanczos`]
const all = await read(['-i', SRC, ...vf])
const frames = Math.floor(all.length / SIZE), plate = all.subarray((frames - 1) * SIZE, frames * SIZE)
const bw = BOX.x1 - BOX.x0, bh = BOX.y1 - BOX.y0
// where the AI-drawn letters sit (grown a little, to catch their blurry edges)
const P = bw * bh, at = (x, y) => ((y + BOX.y0) * N + x + BOX.x0) * 3
const core = new Uint8Array(P), old = new Uint8Array(P)
for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) core[y * bw + x] = plate[at(x, y) + 1] > 21 ? 1 : 0
for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (core[y * bw + x]) for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const X = x + i, Y = y + j; if (X >= 0 && X < bw && Y >= 0 && Y < bh) old[Y * bw + X] = 1 }
// three quick box blurs, close to a soft round blur
function soften(src, r) {
  let a = Float32Array.from(src), b = new Float32Array(P)
  for (let n = 0; n < 3; n++) {
    for (let y = 0; y < bh; y++) { let t = 0; for (let x = -r; x < bw; x++) { if (x + r < bw) t += a[y * bw + x + r]; if (x - r - 1 >= 0) t -= a[y * bw + x - r - 1]; if (x >= 0) b[y * bw + x] = t / (2 * r + 1) } }
    for (let x = 0; x < bw; x++) { let t = 0; for (let y = -r; y < bh; y++) { if (y + r < bh) t += b[(y + r) * bw + x]; if (y - r - 1 >= 0) t -= b[(y - r - 1) * bw + x]; if (y >= 0) a[y * bw + x] = t / (2 * r + 1) } }
  }
  return a
}
const free = soften(Float32Array.from(old, (v) => 1 - v), 11)
// the real logo, as a mask
const LW = 620
const { data: lg, info: li } = await sharp('public/brand/logo.jpg').extract({ left: 105, top: 510, width: 1044, height: 232 }).resize({ width: LW }).greyscale().raw().toBuffer({ resolveWithObject: true })
const lx = (N - LW) / 2 - BOX.x0, ly = Math.round(552 - li.height / 2) - BOX.y0
const letters = new Float32Array(bw * bh)
for (let y = 0; y < li.height; y++) for (let x = 0; x < LW; x++) { const X = x + lx, Y = y + ly; if (X >= 0 && X < bw && Y >= 0 && Y < bh) letters[Y * bw + X] = Math.max(0, Math.min(1, (225 - lg[(y * LW + x) * li.channels]) / 175)) }
const enc = spawn(FF, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${N}x${N}`, '-r', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', 'public/brand/tear.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] })
const last = Math.min(frames, Math.round(END * FPS))
for (let f = 0; f < last; f++) {
  const fr = Buffer.from(all.subarray(f * SIZE, (f + 1) * SIZE))
  // burgundy has more blue than green; skin and its shadows never do, and deep shadow counts as part of the opening
  const wine = new Float32Array(P)
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const i = at(x, y), r = fr[i], g = fr[i + 1], b = fr[i + 2]; wine[y * bw + x] = !old[y * bw + x] && ((r < 125 && b > g + 3 && r > g * 1.8 + 8) || (r < 62 && r + g + b < 100)) ? 1 : 0 }
  const near = soften(wine, 11)
  const hole = new Uint8Array(P)
  for (let k = 0; k < P; k++) hole[k] = old[k] ? (near[k] > 0.5 * free[k] && near[k] > 0.0005 ? 1 : 0) : wine[k]
  // keep only the opening itself: everything joined to the middle of the tear
  const open = new Float32Array(P), st = []
  for (let y = 0; y < bh; y++) for (let x = 540 - BOX.x0 - 30; x < 540 - BOX.x0 + 30; x++) { const k = y * bw + x; if (hole[k] && !open[k]) { open[k] = 1; st.push(k) } }
  while (st.length) { const k = st.pop(), x = k % bw; for (const q of [x ? k - 1 : -1, x < bw - 1 ? k + 1 : -1, k - bw, k + bw]) if (q >= 0 && q < P && hole[q] && !open[q]) { open[q] = 1; st.push(q) } }
  const soft = soften(open, 1)
  const local = [0, 1, 2].map((c) => soften(Float32Array.from(wine, (v, k) => v ? fr[at(k % bw, (k / bw) | 0) + c] : 0), 11))
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const k = y * bw + x, a = Math.max(0, Math.min(1, (soft[k] - 0.4) / 0.5)); if (!a) continue
    const i = at(x, y), t = Math.max(0, Math.min(1, (y - ly) / li.height)), L = letters[k] * a
    const gold = [240 - 28 * t, 212 - 46 * t, 164 - 52 * t]
    for (let c = 0; c < 3; c++) {
      if (old[k] && near[k] > 0.0005) fr[i + c] = fr[i + c] * (1 - a) + (local[c][k] / near[k]) * a
      fr[i + c] = fr[i + c] * (1 - L) + gold[c] * L
    }
  }
  for (let i = 0; i < SIZE; i++) fr[i] = Math.min(255, fr[i] * GAIN[i % 3])
  if (f === 0) await sharp(fr, { raw: { width: N, height: N, channels: 3 } }).jpeg({ quality: 82, mozjpeg: true }).toFile('public/brand/tear-start.jpg')
  if (f === last - 1) await sharp(fr, { raw: { width: N, height: N, channels: 3 } }).jpeg({ quality: 84, mozjpeg: true }).toFile('public/brand/tear-end.jpg')
  if (!enc.stdin.write(fr)) await new Promise((r) => enc.stdin.once('drain', r))
}
enc.stdin.end(); await new Promise((r) => enc.on('close', r)); console.log('done', last, 'frames')
