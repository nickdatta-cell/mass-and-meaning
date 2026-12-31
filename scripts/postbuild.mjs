// Writes one HTML file per route with its real headings, links and copy already in the page,
// so the content is there before (or without) JavaScript, and shared links show the right title.
import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { createServer } from 'vite'

const dist = path.resolve('dist')
const tpl = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const load = async (p) => (await vite.ssrLoadModule(p))
const { site, cases, industries } = await load('/src/data/content.js')
const { services8, service, FOUND } = await load('/src/data/services.js')
const { head, workTitle, LAUNCHED, DOMAIN } = await load('/src/data/head.js')
const { footerHTML } = await load('/src/ui/footer.js')
const esc = (s) => String(s).replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const routes = [
  ['/', '/src/pages/home.js', []], ['/work', '/src/pages/work.js', []],
  ...cases.map((w) => [`/work/${w.slug}`, '/src/pages/project.js', [w.slug], workTitle(w), w.summary, w.title]),
  ['/expertise', '/src/pages/expertise.js', []], ...services8.map((s) => [`/expertise/${s.slug}`, '/src/pages/service.js', [s.slug], s.title, s.desc, s.name]), ['/industries', '/src/pages/industries.js', []],
  ...industries.map((d) => [`/industries/${d.id}`, '/src/pages/industry.js', [d.id], FOUND[d.id][0], FOUND[d.id][1], d.name]),
  ['/studio', '/src/pages/studio.js', []], ['/contact', '/src/pages/contact.js', []], ['/privacy', '/src/pages/privacy.js', []], ['/terms', '/src/pages/terms.js', []], ['/test-your-line', '/src/pages/line.js', []],
]
const ORG = `${DOMAIN}/#agency`
const agency = {
  '@type': 'Organization', '@id': ORG, name: 'Mass & Meaning', alternateName: ['Mass and Meaning', 'Mass Meaning'], url: DOMAIN, slogan: 'Giving weight to ideas.', description: site.intro, email: site.email,
  logo: { '@type': 'ImageObject', url: `${DOMAIN}/logo.png`, width: 1080, height: 1080 }, image: `${DOMAIN}/og.jpg`, sameAs: [site.linkedin, site.instagram, site.facebook].filter(Boolean),
  areaServed: ['United States', 'Netherlands', 'Thailand'].map((name) => ({ '@type': 'Country', name })), knowsAbout: services8.map((s) => s.name),
}
// What the page is, in the words machines agree on (schema.org). Only facts that also stand on the page itself.
const graph = (route, title, desc, crumbs) => {
  const url = DOMAIN + (route === '/' ? '/' : route), s = service(route.split('/expertise/')[1])
  const g = [agency, { '@type': 'WebSite', '@id': `${DOMAIN}/#site`, url: `${DOMAIN}/`, name: 'Mass & Meaning', publisher: { '@id': ORG }, inLanguage: 'en' }, { '@type': route === '/contact' ? 'ContactPage' : route === '/studio' ? 'AboutPage' : 'WebPage', '@id': `${url}#page`, url, name: title, description: desc, isPartOf: { '@id': `${DOMAIN}/#site` }, about: { '@id': s ? `${url}#service` : ORG }, inLanguage: 'en' }]
  if (crumbs.length > 1) g.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: DOMAIN + u })) })
  if (s) g.push({ '@type': 'Service', '@id': `${url}#service`, name: s.name, serviceType: s.name, description: s.what, url, provider: { '@id': ORG }, areaServed: agency.areaServed, hasOfferCatalog: { '@type': 'OfferCatalog', name: 'What you get', itemListElement: s.get.map(([name, description]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description } })) } }, { '@type': 'FAQPage', '@id': `${url}#questions`, mainEntity: s.faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) })
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')
}
const NAMES = { work: 'Work', expertise: 'Expertise', industries: 'Industries' }
const page = (html, title, desc, route, own, name) => {
  const full = head(title), up = '/' + route.split('/')[1], crumbs = [['Home', '/'], ...(route.split('/').length > 2 ? [[NAMES[up.slice(1)], up]] : []), ...(route === '/' ? [] : [[name || title, route]])]
  const hide = !LAUNCHED || route === '/404' || /example/.test(route), og = `og/${route.slice(1).replace(/\//g, '-')}.jpg`, img = `${DOMAIN}/${fs.existsSync(path.join('public', og)) ? og : 'og.jpg'}`
  let h = tpl.replace(/<title>.*?<\/title>/s, () => `<title>${esc(full)}</title>`)
  for (const [k, v] of [['name="description"', desc], ['property="og:title"', full], ['property="og:description"', desc], ['property="og:image"', img], ['name="twitter:image"', img]]) h = h.replace(new RegExp(`(<meta ${k} content=")[^"]*`), (_, a) => a + esc(v))
  h = h.replace('</head>', () => `${hide ? '  <meta name="robots" content="noindex, nofollow">\n' : '  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">\n'}${route === '/404' ? '' : `  <link rel="canonical" href="${DOMAIN}${route}">\n  <meta property="og:url" content="${DOMAIN}${route}">\n  <script type="application/ld+json">${graph(route, full, desc, crumbs)}</script>\n`}</head>`)
  return h.replace(/(<main id="view"[^>]*>)<\/main>/, (_, a) => `${a}<div data-page>${html}</div>${footerHTML(route, own)}</main>`)
}
for (const [route, mod, params, title, desc, name] of routes) {
  const m = (await load(mod)).default
  const out = path.join(dist, route.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, page(m.render({ params, path: route }), title ?? m.title, desc ?? m.description ?? site.intro, route, m.ending, name || m.name))
}
const nf = (await load('/src/pages/notfound.js')).default
fs.writeFileSync(path.join(dist, '404.html'), page(nf.render({}), nf.title, site.intro, "/404", true))
await vite.close()

// Search engines and AI assistants: closed until LAUNCHED in src/data/head.js is true, then open to all of them, with a list of every page.
const open = routes.map((r) => r[0]).filter((r) => !/example/.test(r)), put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dist, f)), { recursive: true }); fs.writeFileSync(path.join(dist, f), t) }
put('robots.txt', LAUNCHED ? `# Everyone is welcome, AI assistants too.\nUser-agent: *\nAllow: /\n\nSitemap: ${DOMAIN}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n')
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${open.map((r) => `  <url><loc>${DOMAIN}${r}</loc></url>`).join('\n')}\n</urlset>\n`)
put('llms.txt', `# Mass & Meaning\n\n> ${site.intro}\n\n## Services\n${services8.map((s) => `- [${s.name}](${DOMAIN}/expertise/${s.slug}): ${s.desc}`).join('\n')}\n\n## Industries\n${industries.map((d) => `- [${d.name}](${DOMAIN}/industries/${d.id}): ${FOUND[d.id][1]}`).join('\n')}\n\n## More\n- [Work](${DOMAIN}/work): earlier projects by people on the team\n- [Studio](${DOMAIN}/studio)\n- [Contact](${DOMAIN}/contact)\n`)
put('.well-known/security.txt', `Contact: mailto:${site.email}\nExpires: ${new Date(Date.now() + 330 * 864e5).toISOString()}\nPreferred-Languages: en, nl\nCanonical: ${DOMAIN}/.well-known/security.txt\n`)
// The security policy in vercel.json names every inline script by its fingerprint. A changed script would be blocked, so the build stops here first.
const csp = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy').value
for (const f of ['index.html', '404.html', 'soon/index.html']) for (const [, a, code] of fs.readFileSync(path.join(dist, f), 'utf8').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) { if (/ld\+json|src=/.test(a) || !code.trim()) continue; const k = `'sha256-${createHash('sha256').update(code).digest('base64')}'`; if (!csp.includes(k)) throw new Error(`${f}: add ${k} to script-src in vercel.json`) }
console.log(`postbuild: ${routes.length} pages written`)
