import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollToTop, scrollToEl, stopScroll, startScroll } from './scroll.js'
import { curtainOut, curtainIn } from './ui/transition.js'
import { setActiveNav } from './ui/nav.js'
import { clearPlanes, removeRidge } from './gl/index.js'
import { footerHTML, mountFooter } from './ui/footer.js'
import { tidyText } from './ui/fx.js'
import { work, site } from './data/content.js'

const THEME_COLORS = { dark: '#121211', ember: '#3D1008', bone: '#E9EAE6', signal: '#FF501E', deep: '#121211', steel: '#1D1D1B' }
const MOVED = { '/services': '/expertise', '/industries': '/sectors', '/about': '/studio' }
export function setTheme(t) {
  const r = document.documentElement
  if (r.dataset.theme === t) return
  r.dataset.theme = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[t] || '#121211')
}

const routes = [
  { re: /^\/$/, load: () => import('./pages/home.js'), label: 'Home' },
  { re: /^\/work$/, load: () => import('./pages/work.js'), label: 'Work' },
  { re: /^\/work\/([\w-]+)$/, load: () => import('./pages/work-detail.js'), label: (m) => work.find((w) => w.slug === m[1])?.title || 'Work' },
  { re: /^\/expertise$/, load: () => import('./pages/services.js'), label: 'Expertise' },
  { re: /^\/sectors(?:\/(defense|technology|fintech))?$/, load: () => import('./pages/industries.js'), label: 'Sectors' },
  { re: /^\/studio$/, load: () => import('./pages/about.js'), label: 'Studio' },
  { re: /^\/lab$/, load: () => import('./pages/lab.js'), label: 'Lab' },
  { re: /^\/contact$/, load: () => import('./pages/contact.js'), label: 'Contact' },
]
const notFound = { load: () => import('./pages/notfound.js'), label: '404' }

const HASH = import.meta.env.VITE_HASH === '1'   // offline build: #/route addressing so it runs from file://
const getPath = () => (HASH ? (location.hash.startsWith('#/') ? location.hash.slice(1) : '/') : location.pathname)
let current = null, busy = false, currentPath = null
// Pages change height as content opens/loads. Keep ScrollTrigger honest, without refresh loops.
let roTimer = 0, lastH = 0, refreshing = false, ro = null
ScrollTrigger.addEventListener('refreshInit', () => { refreshing = true })
ScrollTrigger.addEventListener('refresh', () => setTimeout(() => { refreshing = false; lastH = document.getElementById('view')?.offsetHeight || 0 }, 80))
function watchHeight() {
  const v = document.getElementById('view'); if (!v || ro) return
  ro = new ResizeObserver(() => {
    if (refreshing) return
    const h = v.offsetHeight; if (Math.abs(h - lastH) < 3) return
    lastH = h; clearTimeout(roTimer); roTimer = setTimeout(() => ScrollTrigger.refresh(), 260)
  })
  ro.observe(v)
}
const view = () => document.getElementById('view')

const norm = (p) => { p = p.split('#')[0].split('?')[0]; return p.length > 1 ? p.replace(/\/+$/, '') : p }
const moved = (p) => MOVED[p] || p
function match(path) {
  for (const r of routes) { const m = path.match(r.re); if (m) return { r, m } }
  return { r: notFound, m: [] }
}

function setMeta(page, path) {
  document.title = page.title ? `${page.title}. Mass & Meaning` : 'Mass & Meaning. Giving weight to ideas.'
  const d = page.description || site.intro
  document.querySelector('meta[name="description"]')?.setAttribute('content', d)
}

async function teardown() {
  if (!current) return
  try { current.api?.destroy?.() } catch (e) { console.warn(e) }
  current.footerOff?.()
  ScrollTrigger.getAll().forEach((t) => t.kill())
  clearPlanes(); removeRidge()
  current = null
}

export async function navigate(url, { push = true, initial = false } = {}) {
  const path = moved(norm(url)), search = (url.split('#')[0].split('?')[1] || '')
  if (busy) return null
  if (!initial && path === currentPath) { scrollToEl(document.body, { offset: 0 }); return null }
  busy = true
  const { r, m } = match(path)
  const label = typeof r.label === 'function' ? r.label(m) : r.label
  const modPromise = r.load()

  if (!initial) { stopScroll(); await curtainOut(label).then() }
  const mod = (await modPromise).default
  await teardown()

  scrollToTop()
  const v = view()
  if (!initial) v.focus({ preventScroll: true })
  v.innerHTML = `<div data-page>${mod.render({ params: m.slice(1), path })}</div>${footerHTML()}`
  tidyText(v)
  setMeta(mod, path)
  setActiveNav(path)
  if (push) history.pushState({}, '', (HASH ? '#' + path : path) + (search ? '?' + search : ''))
  else if (path !== norm(url) && !HASH) history.replaceState({}, '', path)
  currentPath = path

  const api = await mod.mount({ root: v, params: m.slice(1), path, setTheme, first: initial })
  const footerOff = mountFooter(v)
  current = { api, footerOff }
  watchHeight()
  ScrollTrigger.sort()
  ScrollTrigger.refresh()

  if (!initial) {
    const t = curtainIn()
    gsap.delayedCall(0.4, () => api?.intro?.())
    await t.then()
    startScroll()
  }
  busy = false
  return api
}

export function startRouter() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]')
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    const href = a.getAttribute('href')
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || /^https?:/.test(href)) return
    if (href.startsWith('#')) { e.preventDefault(); scrollToEl(href); return }
    if (/\.\w{2,5}$/.test(href.split('#')[0])) return
    e.preventDefault()
    const [p, hash] = href.split('#')
    if (norm(p) === currentPath && hash) { scrollToEl('#' + hash); return }
    navigate(p).then(() => { if (hash) setTimeout(() => scrollToEl('#' + hash), 1100) })
  })
  addEventListener('popstate', () => navigate(getPath(), { push: false }))
  const first = navigate(getPath(), { push: false, initial: true })
  // a link straight to a section lands on that section
  if (!HASH && location.hash.length > 1) first.then(() => { const go = () => scrollToEl(location.hash, { immediate: true, offset: -60 }); setTimeout(go, 120); setTimeout(go, 900) })
  return first
}
