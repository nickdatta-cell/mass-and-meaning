import { services, process, engagement } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { rise, track, reduced, ease } from '../ui/fx.js'
import gsap from 'gsap'
const LOOK = { strategy: ['x-tiles', 'emb', 'dark'], brand: ['x-glass', 'ash', 'dark'], production: ['x-knot', 'ink on-dark', 'light'], distribution: ['x-ship', 'emb', 'dark'] }
export default {
  title: 'Expertise', description: 'Strategy, brand and design, digital and production, distribution and activation, held together by one team.',
  render: () => /* html */ `<header class="top ink" data-tone="light"><h1 data-up>Expertise</h1><p data-up>Four practices and one team. The people who write the idea are still in the room when it gets built.</p></header>
    <div class="xp">${services.map((s) => { const [o, c, t] = LOOK[s.id]; return `<section class="xp__c ${c}" id="${s.id}" data-tone="${t}" data-o="${o}"><div class="xp__l"><h2>${s.name}</h2><p>${s.statement}</p><div class="xp__g">${s.groups.map((g) => `<div><h3>${g.h}</h3><ul>${g.items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div></div><div class="xp__o"><canvas aria-hidden="true"></canvas></div></section>` }).join('')}</div>
    <section class="st ash" data-tone="dark" style="position:relative;z-index:2"><h2 class="h" data-up>How a project runs</h2><ol class="rows">${process.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    <section class="st ink on-dark" data-tone="light" style="position:relative;z-index:2"><h2 class="h" data-up>Ways to start</h2><ol class="rows">${engagement.map((e) => `<li><h3 data-up>${e.name}</h3><div><p data-up>${e.body}</p><small>${e.meta}</small></div></li>`).join('')}</ol><a class="btn" style="margin-top:7vh" href="/contact" data-link>Start a project</a></section>`,
  mount({ root }) {
    const red = reduced(), pics = [...root.querySelectorAll('.xp__c')].map((c) => { const p = new Pleat(c.querySelector('canvas'), { n: 4 }); p.show(`/img/${c.dataset.o}.webp`); if (!red) { p.fold = 1; track(c, (k) => p.set(1 - ease(0.12, 0.9, k)), { start: 'top bottom', end: 'top top', scrub: 0.5 }) } return p })
    const tick = () => pics.forEach((p) => p.draw()); gsap.ticker.add(tick)
    rise(root); return { destroy: () => { gsap.ticker.remove(tick); pics.forEach((p) => p.destroy()) } }
  },
}
