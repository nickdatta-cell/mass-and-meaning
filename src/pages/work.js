import { lum } from '../ui/ink.js'
import gsap from 'gsap'
import { work } from '../data/content.js'
import { scroll, stopScroll, startScroll } from '../scroll.js'
import { reduced, clamp } from '../ui/fx.js'
import { navigate } from '../router.js'
import { need3d } from '../ui/gl.js'
const KEY = 'mm:work-view', store = (v) => { try { if (v) localStorage.setItem(KEY, v); return localStorage.getItem(KEY) } catch (e) { return null } }
const saved = { i: 0, view: null } // where you left off, for when you come back from a project
export default {
  name: 'Work', title: 'Brand, campaign, film and web design work', description: 'Campaigns, identities, key art and websites for NASA, adidas, COP28, Smithsonian Channel and others, made by people on our team before Mass & Meaning.',
  render: () => /* html */ `<div class="dr" data-tone="light"><div class="dr__st"><canvas aria-hidden="true"></canvas><h1>Work</h1>
      <div class="dr__cap" aria-live="polite"><p class="lab"></p><h2><a href="/work/${work[0].slug}" data-link>${work[0].title}</a></h2><p class="dr__l"></p></div>
      <div class="dr__ui"><a class="dr__all" href="#all">List</a><div class="dr__v" role="group" aria-label="View"><button type="button" data-v="round" aria-pressed="true">Drum</button><button type="button" data-v="flat" aria-pressed="false">Wall</button></div><div class="dr__a"><button type="button" data-d="-1" aria-label="Previous project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7"/></svg></button><button type="button" data-d="1" aria-label="Next project"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg></button></div></div></div>
    <section class="li" id="all" data-tone="dark" aria-labelledby="li-t"><header><h2 id="li-t">All projects</h2><p>Campaigns, identities, key art and websites. All of it was made by people on our team before Mass &amp; Meaning.</p></header>
      <ol>${work.map((w, i) => `<li><a href="/work/${w.slug}" data-link data-i="${i}"><img src="${w.thumb}" alt="" loading="lazy"><h3>${w.title}</h3><p>${w.client}</p><p class="li__g">${w.tags.join(', ')}</p></a></li>`).join('')}</ol><div class="li__p" aria-hidden="true"><img alt=""></div></section></div>`,
  async mount({ root }) {
    const $ = (q) => root.querySelector(q), box = $('.dr'), cv = $('.dr canvas'), off = [], on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)) }
    // the list: a picture follows the pointer
    const list = $('.li ol'), pv = $('.li__p'), im = pv.querySelector('img'); let px = 0, py = 0, x = 0, y = 0, show = false
    if (matchMedia('(hover:hover) and (min-width:821px)').matches) { box.classList.add('has-hover'); on(list, 'pointermove', (e) => { px = e.clientX; py = e.clientY; const a = e.target.closest('a'); if (a) { const s = work[a.dataset.i].thumb; if (!im.src.endsWith(s)) { im.src = s; if (!reduced()) gsap.fromTo(pv, { '--r': 0 }, { '--r': 1, duration: 0.7, ease: 'expo.out', overwrite: true }) } if (!show) { show = true; x = px; y = py } pv.classList.add('is-on') } }); on(list, 'pointerleave', () => { show = false; pv.classList.remove('is-on') }) }
    const follow = () => { if (!show) return; const k = reduced() ? 1 : 0.12; x += (px - x) * k; y += (py - y) * k; pv.style.transform = `translate(${Math.min(x + 28, innerWidth - pv.offsetWidth - 20)}px,${clamp(y - pv.offsetHeight / 2, 80, innerHeight - pv.offsetHeight - 20)}px)` }; gsap.ticker.add(follow); off.push(() => gsap.ticker.remove(follow))
    const end = () => off.forEach((f) => f()); if (reduced()) { box.classList.add('is-flat'); return { destroy: end } }
    const phone = innerWidth < 760, asked = new URLSearchParams(location.search).get('view'); let D; try { need3d(); const { Drum } = await import('../world/drum.js'); D = new Drum(cv, { projects: work, phone, start: saved.i, flat: (asked || saved.view || store()) === 'wall' }) } catch (e) { console.warn(e); box.classList.add('is-flat'); return { destroy: end } }
    box.classList.add('is-live'); const cap = $('.dr__cap'), lab = cap.querySelector('.lab'), a = cap.querySelector('a'), ln = cap.querySelector('.dr__l'), btn = [...root.querySelectorAll('[data-v]')]; let cur = -1, held = false, moved = 0, lx = 0, ly = 0, vx = 0, vy = 0, mouse = null, k = 0, gone = false, p = 0
    const name = (i) => { if (i === cur) return; cur = i; const w = work[i]; lab.textContent = `${w.client}. ${w.tags.join(', ')}`; a.textContent = w.title; a.href = `/work/${w.slug}`; ln.textContent = w.line; if (k > 20) gsap.fromTo([lab, a, ln], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.04, overwrite: true }) }
    const view = (v) => { D.flat = v === 'flat'; D.to = Math.round(D.to); btn.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === 'flat') === D.flat))); box.classList.toggle('is-wall', D.flat); saved.view = D.flat ? 'wall' : 'drum'; store(saved.view); const u = new URL(location); D.flat ? u.searchParams.set('view', 'wall') : u.searchParams.delete('view'); history.replaceState(history.state, '', u) }; if (D.flat) view('flat')
    btn.forEach((b) => on(b, 'click', () => view(b.dataset.v))); root.querySelectorAll('[data-d]').forEach((b) => on(b, 'click', () => { D.hover = null; D.step(+b.dataset.d) }))
    on(window, 'keydown', (e) => { if (p > 0.5 || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') D.step(1); if (e.key === 'ArrowLeft') D.step(-1) })
    on($('.dr__all'), 'click', (e) => { e.preventDefault(); e.stopPropagation(); const l = $('.li'); scroll.lenis ? scroll.lenis.scrollTo(l, { duration: 1.6 }) : l.scrollIntoView() })
    on(cv, 'webglcontextlost', (e) => { e.preventDefault(); if (gone) return; gsap.ticker.remove(tick); box.classList.remove('is-live'); box.classList.add('is-flat') })
    // walk up to a picture, then through it
    const enter = (m) => { if (gone || !m) return; gone = true; stopScroll(); box.classList.add('is-off'); const w = work[m.userData.i]; saved.i = m.userData.i; D.enter(m, () => { window.__seam = w.slug; navigate(`/work/${w.slug}`, { instant: true }).then(() => startScroll()) }) }
    on(a, 'click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); enter(D.flat && D.hover ? D.hover.object : D.now) })
    const at = (e) => [e.clientX / innerWidth * 2 - 1, (e.clientY - cv.getBoundingClientRect().top) / cv.clientHeight * 2 - 1]
    on(cv, 'pointerdown', (e) => { if (e.button) return; held = true; moved = 0; lx = e.clientX; ly = e.clientY; vx = vy = 0; cv.setPointerCapture(e.pointerId) })
    on(cv, 'pointermove', (e) => { if (e.pointerType === 'mouse') { mouse = at(e); D.look.set(...mouse) } if (!held) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy); vx = vx * 0.6 + dx * 0.4; vy = vy * 0.6 + dy * 0.4; D.to -= dx * D.grip * 1.15; if (D.flat && e.pointerType === 'mouse') D.yTo += dy * D.unit / 1.333 })
    const drop = (e) => { if (!held) return; held = false; if (moved < 7 && e.type === 'pointerup') { const h = D.over(...at(e)); if (h) enter(h.object); return } D.to -= vx * D.grip * 9; if (D.flat && e.pointerType === 'mouse') D.yTo += vy * D.unit * 6 }
    on(cv, 'pointerup', drop); on(cv, 'pointercancel', drop); on(cv, 'pointerleave', () => { mouse = null; D.look.set(0, 0) })
    const lg = document.querySelector('.nav__logo').getBoundingClientRect(); D.headY = lg.top + lg.height / 2; cv.lumAt = (q, _, r) => { const h = D.header; if (!h) return null; const i = Math.min(h.length / 4 - 1, Math.max(0, Math.round(q / r.width * h.length / 4))) * 4; return lum(h[i], h[i + 1], h[i + 2]) }
    const st = $('.dr__st'), tick = (t, ms) => {
      const sy = scrollY, room = innerHeight * 0.75; p = clamp(sy / room); if (sy > innerHeight * 1.9) return
      if (k++ % 3 === 0) { D.hover = mouse && !held ? D.over(...mouse) : null; cv.style.cursor = held ? 'grabbing' : D.hover ? 'pointer' : 'grab' } D.tick(ms / 1000, gone ? 0 : p, held)
      name(D.flat ? (D.hover?.object || D.now).userData.i : D.front); if (!gone) { saved.i = D.front; st.style.setProperty('--f', D.flat ? 1 : clamp(1 - p * 2.4)) }
    }
    D.tick(0.016, 0, false); name(D.front); if (location.search.includes('dbg')) window.__d = D
    let live = false; const go = () => { if (!live) { live = true; gsap.ticker.add(tick) } }; setTimeout(go, 300)
    return { intro: go, destroy() { end(); gsap.ticker.remove(tick); D.destroy() } }
  },
}
