import gsap from 'gsap'
import { work } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { rise, track, reduced, ease } from '../ui/fx.js'
export default {
  title: 'Work', description: 'Earlier work by people on our team: campaigns, identities, key art and websites.',
  render: () => /* html */ `<div class="ash" data-tone="dark"><header class="top"><h1 data-up>Work</h1><p data-up>Campaigns, identities, key art and websites. All of it was made by people on our team before Mass &amp; Meaning.</p></header>
    <section class="wk">${work.map((w) => `<a href="/work/${w.slug}" data-link data-slug="${w.slug}"><div class="fr"><canvas aria-hidden="true"></canvas><noscript><img src="/work/${w.slug}-s.webp" alt=""></noscript></div><h2>${w.title}</h2><p>${w.client}. ${w.line}</p></a>`).join('')}</section></div>`,
  mount({ root }) {
    const red = reduced(), pics = [...root.querySelectorAll('.wk a')].map((a) => { const p = new Pleat(a.querySelector('canvas'), { n: 4 }); p.show(`/work/${a.dataset.slug}.webp`); if (!red) { p.fold = 1; track(a, (k) => { p.set(1 - ease(0.05, 0.5, k)); p.zoom = 1 + k * 0.08; p.dirty = true }, { start: 'top 96%', end: 'bottom top', scrub: 0.5 }) } return p })
    const tick = () => pics.forEach((p) => p.draw()); gsap.ticker.add(tick)
    rise(root); return { destroy: () => { gsap.ticker.remove(tick); pics.forEach((p) => p.destroy()) } }
  },
}
