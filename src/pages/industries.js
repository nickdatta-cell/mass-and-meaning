import gsap from 'gsap'
import { industries } from '../data/content.js'
import { scroll } from '../scroll.js'
import { rise, reduced, clamp } from '../ui/fx.js'
import { live } from '../ui/live.js'
export const big = (d) => `/cms/in-${d.id}.webp`
// where to cut the picture so its subject stays in view: 0 is the middle, 1 the right edge
export const spot = (d, el) => { const s = Math.min(1, el.clientWidth / el.clientHeight / 1.78); return [s > 0.97 ? 0 : clamp((d.x - 0.5) * 2 / (1 - s), -1, 1), 0] }
export default {
  name: 'Industries', title: 'Industries we design for', description: 'Design, branding and campaigns for sixteen industries, from defense, manufacturing and healthcare to food, fashion and finance. See what we make for yours.',
  render: () => /* html */ `<section class="ix ink on-dark" data-tone="light"><header><h1 data-up>Industries</h1><p data-up>Sixteen fields, and the same problem in each: something good is hard to explain. Pick yours.</p></header>
    <div class="ix__p"><canvas aria-hidden="true"></canvas><p class="ix__l" aria-hidden="true"></p></div>
    <ol>${industries.map((d) => `<li><a href="/industries/${d.id}" data-link>${d.name}</a></li>`).join('')}</ol></section>`,
  mount({ root }) {
    // one hall with sixteen things in it: the name you are at decides where you stand
    const red = reduced(), cv = root.querySelector('.ix canvas'), line = root.querySelector('.ix__l'), links = [...root.querySelectorAll('.ix li a')], phone = innerWidth <= 820; let at = -1, mouse = -1
    const lv = live(cv, async () => { const { Hall } = await import('../three/hall.js'); return Hall.make(cv, industries.map((d) => d.hero), { phone, start: () => at, center: phone, aside: 0.54, fly: ['plane'], crowd: phone ? 3 : 5 }) }, { still: (k) => `/things/st-ix-${industries[k].id}.webp`, onReady(s) { s.to = s.at = Math.max(0, at); s.onSwipe = (k) => links[clamp(at + k, 0, links.length - 1)].scrollIntoView({ block: 'center', behavior: red ? 'auto' : 'smooth' }); if (location.search.includes('dbg')) window.__h = s } })
    const name = (i) => { if (i === at) return; at = i; lv.pose(i); if (lv.scene) lv.scene.to = i; links.forEach((a, k) => a.classList.toggle('is-on', k === i)); line.textContent = industries[i].line; if (!red) gsap.fromTo(line, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', overwrite: true }) }
    const near = () => { if (mouse >= 0) return; const top = phone ? cv.getBoundingClientRect().bottom : 0, y = top + (innerHeight - top) * (phone ? 0.3 : 0.5); let b = 0, m = 1e9; links.forEach((a, i) => { const r = a.getBoundingClientRect(), k = Math.abs((r.top + r.bottom) / 2 - y); if (k < m) { m = k; b = i } }); name(b) }
    let sy = -1, lx = -1, ly = -1; const tick = () => { if (scrollY !== sy) { sy = scrollY; if (Math.abs(scroll.vel || 0) > 1) mouse = -1; near() } }
    gsap.ticker.add(tick)
    links.forEach((a, i) => { a.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || (e.clientX === lx && e.clientY === ly)) return; lx = e.clientX; ly = e.clientY; mouse = i; name(i) }); a.addEventListener('focus', () => { mouse = i; name(i) }) })
    rise(root)
    return { destroy() { gsap.ticker.remove(tick); lv.destroy() } }
  },
}
