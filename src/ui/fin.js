// How a page ends: one orange page, one question, one of our devices. The same page as "Write to us" in the master deck.
import { site } from '../data/content.js'
import { live } from './live.js'
import { reduced } from './fx.js'
const WHO = [[/brand-strategy|packaging/, 'letter'], [/brand-identity|launch-/, 'megaphone'], [/website-design|trade-show/, 'robot'], [/product-design/, 'globe'], [/3d-animation/, 'projector'], [/^\/$/, 'robot'], [/^\/work\/$|^\/work$/, 'projector'], [/^\/work\//, 'letter'], [/^\/expertise/, 'robotarm'], [/^\/industries/, 'globe'], [/^\/studio/, 'megaphone']]
const who = (p) => (WHO.find(([r]) => r.test(p)) || [0, 'letter'])[1]
export const finHTML = (path, say = 'Tell us what you\u2019re <strong>making.</strong>') => { const n = who(path); return /* html */ `<section class="fin" data-tone="light" data-toy="${n}"><canvas aria-hidden="true"></canvas>
    <h2 class="mm" data-up>${say}</h2>
    <div class="fin__b"><a class="btn" href="/contact" data-link>Start a project</a><ul>${site.email ? `<li><a href="mailto:${site.email}">${site.email}</a></li>` : ''}<li><a href="mailto:projects@massmeaning.com">projects@massmeaning.com</a></li></ul></div></section>` }
export function mountFin(sec) {
  if (!sec) return () => {}
  const cv = sec.querySelector('canvas'), n = sec.dataset.toy, phone = innerWidth <= 820; let near = false
  const lv = live(cv, async () => { const { Toy } = await import('../three/toy.js'); return Toy.make(cv, n, { phone }) }, { margin: '70% 0px', still: () => `/img/toy-${n}.webp`, onReady(s) { s.go = near } })
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; if (lv.scene) lv.scene.go = true; if (reduced()) io.disconnect() } }, { threshold: 0.45 }); io.observe(sec)
  return () => { io.disconnect(); lv.destroy() }
}
