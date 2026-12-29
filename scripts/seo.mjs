import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createServer } from 'vite'

/**
 * Vite plugin: after the build, writes one HTML file per page (dist/tie/<slug>/index.html …) with its own title and
 * description, plus sitemap.xml and robots.txt. The texts come from src/seo.js; nothing to run by hand.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const swap = (html, pattern, text) => {
  if (!pattern.test(html)) throw new Error(`index.html no longer has ${pattern}`)
  return html.replace(pattern, () => text)
}

export default function seo() {
  let root, out
  return {
    name: 'bellmont-seo',
    apply: 'build',
    configResolved(c) {
      root = c.root
      out = path.resolve(c.root, c.build.outDir)
    },
    async closeBundle() {
      const server = await createServer({ root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } })
      try {
        const { ORIGIN, pageHead, publicPages } = await server.ssrLoadModule('/src/seo.js')
        const template = await readFile(path.join(out, 'index.html'), 'utf8')
        const pages = publicPages()
        for (const { path: page } of pages) {
          const { title, description, url, data } = pageHead(page)
          let html = swap(template, /<title>.*?<\/title>/s, `<title>${esc(title)}</title>`)
          html = swap(html, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
          // the home link keeps its short preview text from index.html
          if (page !== '/') {
            html = swap(html, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`)
            html = swap(html, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`)
          }
          const extra = [
            `<link rel="canonical" href="${esc(url)}" />`,
            `<meta property="og:url" content="${esc(url)}" />`,
            data && `<script type="application/ld+json" id="page-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`,
          ].filter(Boolean)
          html = swap(html, /<\/head>/, `  ${extra.join('\n    ')}\n  </head>`)
          const dir = path.join(out, page)
          await mkdir(dir, { recursive: true })
          await writeFile(path.join(dir, 'index.html'), html)
        }
        const urls = pages.map(({ path: page, images }) => `  <url><loc>${esc(ORIGIN + page)}</loc>${images.map((x) => `<image:image><image:loc>${esc(ORIGIN + x)}</image:loc></image:image>`).join('')}</url>`)
        await writeFile(
          path.join(out, 'sitemap.xml'),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`,
        )
        await writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`)
        console.log(`✓ ${pages.length} pages ready for Google`)
      } finally {
        await server.close()
      }
    },
  }
}
