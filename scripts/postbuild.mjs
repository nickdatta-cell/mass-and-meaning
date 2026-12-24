// Writes one HTML file per route with its real headings, links and copy already in the page,
// so the content is there before (or without) JavaScript, and shared links show the right title.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const dist = path.resolve('dist')
const tpl = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = async (p) => (await vite.ssrLoadModule(p))
const { site, work } = await load('/src/data/content.js')
const { footerHTML } = await load('/src/ui/footer.js')
const esc = (s) => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const routes = [
  ['/', '/src/pages/home.js', []], ['/work', '/src/pages/work.js', []],
  ...work.map((w) => [`/work/${w.slug}`, '/src/pages/work-detail.js', [w.slug], `${w.title}, ${w.client}`, w.summary]),
  ['/expertise', '/src/pages/services.js', []], ['/sectors', '/src/pages/industries.js', [undefined]],
  ['/sectors/defense', '/src/pages/industries.js', ['defense'], 'Defense and aerospace'], ['/sectors/technology', '/src/pages/industries.js', ['technology'], 'Technology'], ['/sectors/fintech', '/src/pages/industries.js', ['fintech'], 'Fintech'],
  ['/studio', '/src/pages/about.js', []], ['/lab', '/src/pages/lab.js', []], ['/contact', '/src/pages/contact.js', []],
]
const page = (html, title, desc, route) => {
  const full = title ? `${title}. Mass & Meaning` : 'Mass & Meaning. Giving weight to ideas.'
  let h = tpl.replace(/<title>.*?<\/title>/s, () => `<title>${esc(full)}</title>`)
  for (const [k, v] of [['name="description"', desc], ['property="og:title"', full], ['property="og:description"', desc]]) h = h.replace(new RegExp(`(<meta ${k} content=")[^"]*`), (_, a) => a + esc(v))
  if (site.domain) h = h.replace('</head>', `  <link rel="canonical" href="${site.domain.replace(/\/$/, '')}${route}">\n</head>`)
  return h.replace(/(<main id="view"[^>]*>)<\/main>/, (_, a) => `${a}<div data-page>${html}</div>${footerHTML()}</main>`)
}
for (const [route, mod, params, title, desc] of routes) {
  const m = (await load(mod)).default
  const out = path.join(dist, route.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, page(m.render({ params, path: route }), title ?? m.title, desc ?? m.description ?? site.intro, route))
}
const nf = (await load('/src/pages/notfound.js')).default
fs.writeFileSync(path.join(dist, '404.html'), page(nf.render({}), nf.title, site.intro, '/404'))
await vite.close()

// Closed to search engines until credits, permissions and contact details are confirmed.
fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
fs.writeFileSync(path.join(dist, '_redirects'), '/services /expertise 301\n/industries /sectors 301\n/about /studio 301\n')
fs.writeFileSync(path.join(dist, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n')
console.log(`postbuild: ${routes.length} pages written`)
