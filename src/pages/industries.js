import gsap from 'gsap'
import { industries } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { scroll } from '../scroll.js'
import { rise, reduced, clamp } from '../ui/fx.js'
export const big = (d) => `/cms/in-${d.id}.webp`
// where to cut the picture so its subject stays in view: 0 is the middle, 1 the right edge
export const spot = (d, el) => { const s = Math.min(1, el.clientWidth / el.clientHeight / 1.78); return [s > 0.97 ? 0 : clamp((d.x - 0.5) * 2 / (1 - s), -1, 1), 0] }
export default {
  title: 'Industries', description: 'Sixteen industries, one way of working: find the thing that is hard to explain and make it easy to see.',
  render: () => /* html */ `<section class="ix ink on-dark" data-tone="light"><header><h1 data-up>Industries</h1><p data-up>Sixteen fields, and the same problem in each: something good is hard to explain. Pick yours.</p></header>
    <div class="ix__p"><canvas aria-hidden="true"></canvas><p class="ix__l" aria-hidden="true"></p></div>
    <ol>${industries.map((d) => `<li><a href="/industries/${d.id}" data-link>${d.name}</a></li>`).join('')}</ol></section>`,
  mount({ root }) {
    const red = reduced(), cv = root.querySelector('.ix canvas'), line = root.querySelector('.ix__l'), links = [...root.querySelectorAll('.ix li a')], N = industries.length, phone = innerWidth <= 820
    const pic = new Pleat(cv, { n: phone ? 4 : 8, focus: spot(industries[0], cv) }), st = { q: 0 }
    let cur = 0, at = -1, busy = false, mouse = -1
    const ready = pic.show(big(industries[0])).then(() => { if (!pic.cur) return pic.show(`/img/${industries[0].id}.webp`) })
    const name = (i) => { if (i === at) return; at = i; links.forEach((a, k) => a.classList.toggle('is-on', k === i)); line.textContent = industries[i].line; if (!red) gsap.fromTo(line, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', overwrite: true }); turn() }
    // one turn at a time; if you have moved on meanwhile it goes straight to where you are
    const turn = async () => {
      if (busy || cur === at) return; busy = true; const to = at, d = industries[to]
      const ok = await pic.next(big(d), spot(d, cv)) || await pic.next(`/img/${d.id}.webp`, [0, 0])
      if (pic.dead) return
      const end = () => { pic.done(); pic.set(0); pic.dirty = true; pic.draw(); cur = to; busy = false; for (const k of [to + 1, to - 1]) if (industries[k]) pic.load(big(industries[k])); turn() }
      if (!ok || red) return end()
      st.q = 0; gsap.to(st, { q: 1, duration: 0.95, ease: 'power2.inOut', onUpdate() { pic.q = st.q; pic.fold = Math.sin(Math.PI * st.q) * 0.85; pic.dirty = true; pic.draw() }, onComplete: end })
    }
    const near = () => { if (mouse >= 0) return; const top = phone ? cv.getBoundingClientRect().bottom : 0, y = top + (innerHeight - top) * (phone ? 0.3 : 0.5); let b = 0, m = 1e9; links.forEach((a, i) => { const r = a.getBoundingClientRect(), k = Math.abs((r.top + r.bottom) / 2 - y); if (k < m) { m = k; b = i } }); name(b) }
    let sy = -1, lx = -1, ly = -1; const tick = () => { if (scrollY !== sy) { sy = scrollY; if (Math.abs(scroll.vel || 0) > 1) mouse = -1; near() } }
    gsap.ticker.add(tick)
    links.forEach((a, i) => { a.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || (e.clientX === lx && e.clientY === ly)) return; lx = e.clientX; ly = e.clientY; mouse = i; name(i) }); a.addEventListener('focus', () => { mouse = i; name(i) }) })
    const rs = () => { pic.focus = spot(industries[cur], cv); pic.dirty = true; pic.draw() }; addEventListener('resize', rs)
    if (location.search.includes('dbg')) window.__i = { pic, name, N }
    rise(root)
    return { ready, destroy() { gsap.ticker.remove(tick); gsap.killTweensOf(st); removeEventListener('resize', rs); pic.destroy() } }
  },
}
