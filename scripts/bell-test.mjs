// Asks Bell every question in scripts/bell-questions.json through his real code, and shows what he answers.
// Run: npm run bell:test      (✗ = "I don't have an answer", worth a new entry in src/data/faq.json)
import fs from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({ logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const bell = await server.ssrLoadModule('/src/bell.js')
const groups = JSON.parse(fs.readFileSync(new URL('./bell-questions.json', import.meta.url), 'utf8'))

const show = (m) =>
  m.kind === 'answer' ? `answer:${m.id}${m.city ? ` (${m.city.name})` : ''}`
  : m.kind === 'style' ? `style: asks ${m.asks ?? '-'}, ${m.ids.length} ties ${JSON.stringify(m.outfit)}`
  : m.kind === 'ties' || m.kind === 'suits' ? `${m.kind}: ${m.ids.join(', ')}`
  : m.kind

let unknown = 0
let total = 0
for (const [name, questions] of Object.entries(groups)) {
  console.log(`\n── ${name} ──`)
  for (const q of questions) {
    const out = bell.reply(q)
    const lost = out.some((m) => m.kind === 'unknown')
    unknown += lost
    total++
    console.log(`${lost ? '✗' : '✓'} ${q}\n    → ${out.map(show).join(' + ')}`)
  }
}
console.log(`\nNo answer: ${unknown} of ${total}`)
await server.close()
