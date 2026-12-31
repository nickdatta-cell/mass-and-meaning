import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { scrollToTop, scrollToEl, stopScroll, startScroll } from './scroll.js'
import { curtainOut, curtainIn } from './ui/transition.js'
import { setActiveNav } from './ui/nav.js'
import { footerHTML, mountFooter } from './ui/footer.js'
import { tidyText } from './ui/fx.js'
import { cases, site, industries } from './data/content.js'
import { service, FOUND } from './data/services.js'
import { head, workTitle } from './data/head.js'

const MOVED = { '/services': '/expertise', '/about': '/studio', '/lab': '/test-your-line', '/northgate': '/test-your-line', '/sectors': '/industries', '/sectors/defense': '/industries/defense', '/sectors/technology': '/industries/technology', '/sectors/fintech': '/industries/finance' }
const routes = [
  { re: /^\/$/, load: () => import('./pages/home.js') },
  { re: /^\/work$/, load: () => import('./pages/work.js') },
  { re: /^\/work\/([\w-]+)$/, load: () => import('./pages/project.js'), meta: (m) => { const w = cases.find((x) => x.slug === m[1]); return w && { title: workTitle(w), description: w.summary } } },
  { re: /^\/expertise$/, load: () => import('./pages/expertise.js') },
  { re: /^\/expertise\/([\w-]+)$/, load: () => import('./pages/service.js'), meta: (m) => { const s = service(m[1]); return s && { title: s.title, description: s.desc } } },
  { re: /^\/industries$/, load: () => import('./pages/industries.js') },
  { re: /^\/industries\/([\w-]+)$/, load: () => import('./pages/industry.js'), meta: (m) => { const d = industries.find((x) => x.id === m[1]); return d && { title: FOUND[d.id][0], description: FOUND[d.id][1] } } },
  { re: /^\/studio$/, load: () => import('./pages/studio.js') },
  { re: /^\/test-your-line$/, load: () => import('./pages/line.js') },
  { re: /^\/privacy$/, load: () => import('./pages/privacy.js') },
  { re: /^\/terms$/, load: () => import('./pages/terms.js') },
  { re: /^\/contact$/, load: () => import('./pages/contact.js') },
]
const notFound = { load: () => import('./pages/notfound.js') }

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
  document.title = head(page.title)
  const d = page.description || site.intro
  document.querySelector('meta[name="description"]')?.setAttribute('content', d)
}

async function teardown() {
  if (!current) return
  try { current.api?.destroy?.() } catch (e) { console.warn(e) }
  current.footerOff?.()
  ScrollTrigger.getAll().forEach((t) => t.kill())
  current = null
}

// A tap is never lost. Still opening the first page: let the browser go there. Busy between pages: go there next.
// A page that can't be opened here (an old tab after an update, a dropped connection) is loaded the normal way.
let next = null
const leave = (url) => { try { const t = +sessionStorage.getItem('mm-leave') || 0; if (Date.now() - t < 8000) return false; sessionStorage.setItem('mm-leave', Date.now()) } catch (_) {} location.assign(url); return true }
export async function navigate(url, o = {}) {
  if (busy) {
    if (HASH || o.initial) return null
    if (!current) { location.assign(url); return null }
    next = { url, o }; setTimeout(() => { if (next?.url === url && busy) location.assign(url) }, 2500); return null
  }
  let out = null
  try { out = await go(url, o) } catch (e) { console.warn(e); busy = false; startScroll(); if (!HASH && leave(url)) return null; const c = document.getElementById('curtain'); c.style.visibility = 'hidden'; c.style.pointerEvents = 'none' }
  if (next) { const n = next; next = null; if (moved(norm(n.url)) !== currentPath) return navigate(n.url, n.o) }
  return out
}
async function go(url, { push = true, initial = false, instant = false } = {}) {
  const path = moved(norm(url)), search = (url.split('#')[0].split('?')[1] || '')
  if (!initial && path === currentPath) { scrollToEl(document.body, { offset: 0 }); return null }
  busy = true
  const { r, m } = match(path)
  const modPromise = r.load()

  if (!initial) { stopScroll(); if (!instant) await curtainOut().then() }
  const mod = (await modPromise).default
  await teardown()

  scrollToTop()
  const v = view()
  if (!initial) v.focus({ preventScroll: true })
  v.innerHTML = `<div data-page>${mod.render({ params: m.slice(1), path })}</div>${footerHTML(path, mod.ending)}`
  tidyText(v)
  setMeta(r.meta?.(m) || mod, path)
  setActiveNav(path)
  if (push) history.pushState({}, '', (HASH ? '#' + path : path) + (search ? '?' + search : ''))
  else if (path !== norm(url) && !HASH) history.replaceState({}, '', path)
  currentPath = path

  const api = await mod.mount({ root: v, params: m.slice(1), path, first: initial })
  const footerOff = mountFooter(v)
  current = { api, footerOff }
  watchHeight()
  ScrollTrigger.sort()
  ScrollTrigger.refresh()

  if (!initial) {
    if (instant) api?.intro?.()
    else { const t = curtainIn(); gsap.delayedCall(0.4, () => api?.intro?.()); await t.then() }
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
