// Writes one HTML file per route with its real headings, links and copy already in the page,
// so the content is there before (or without) JavaScript, and shared links show the right title.
import fs from 'node:fs'
import path from 'node:path'
import { createServer } from 'vite'

const dist = path.resolve('dist')
const tpl = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = async (p) => (await vite.ssrLoadModule(p))
const { site, cases, industries } = await load('/src/data/content.js')
const { footerHTML } = await load('/src/ui/footer.js')
const esc = (s) => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const routes = [
  ['/', '/src/pages/home.js', []], ['/work', '/src/pages/work.js', []],
  ...cases.map((w) => [`/work/${w.slug}`, '/src/pages/project.js', [w.slug], `${w.title}, ${w.client}`, w.summary]),
  ['/expertise', '/src/pages/expertise.js', []], ['/industries', '/src/pages/industries.js', []],
  ...industries.map((d) => [`/industries/${d.id}`, '/src/pages/industry.js', [d.id], d.name, d.line]),
  ['/studio', '/src/pages/studio.js', []], ['/contact', '/src/pages/contact.js', []], ['/privacy', '/src/pages/privacy.js', []], ['/terms', '/src/pages/terms.js', []], ['/test-your-line', '/src/pages/line.js', []],
]
const page = (html, title, desc, route, own) => {
  const full = title ? `${title}. Mass & Meaning` : 'Mass & Meaning. Giving weight to ideas.'
  let h = tpl.replace(/<title>.*?<\/title>/s, () => `<title>${esc(full)}</title>`)
  for (const [k, v] of [['name="description"', desc], ['property="og:title"', full], ['property="og:description"', desc]]) h = h.replace(new RegExp(`(<meta ${k} content=")[^"]*`), (_, a) => a + esc(v))
  if (site.domain) h = h.replace('</head>', `  <link rel="canonical" href="${site.domain.replace(/\/$/, '')}${route}">\n</head>`)
  return h.replace(/(<main id="view"[^>]*>)<\/main>/, (_, a) => `${a}<div data-page>${html}</div>${footerHTML(route, own)}</main>`)
}
for (const [route, mod, params, title, desc] of routes) {
  const m = (await load(mod)).default
  const out = path.join(dist, route.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, page(m.render({ params, path: route }), title ?? m.title, desc ?? m.description ?? site.intro, route, m.ending))
}
const nf = (await load('/src/pages/notfound.js')).default
fs.writeFileSync(path.join(dist, '404.html'), page(nf.render({}), nf.title, site.intro, "/404", true))
await vite.close()

// Closed to search engines until credits, permissions and contact details are confirmed.
fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n')
fs.writeFileSync(path.join(dist, '_redirects'), '/services /expertise 302\n/about /studio 302\n/lab /test-your-line 302\n/northgate /test-your-line 302\n')
fs.writeFileSync(path.join(dist, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n')
console.log(`postbuild: ${routes.length} pages written`)
