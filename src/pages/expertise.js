import { services, process, engagement } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { rise, track, reduced, ease } from '../ui/fx.js'
import gsap from 'gsap'
import { by } from '../ui/picks.js'
const LOOK = { strategy: ['x-tiles', 'emb', 'dark', 'cop28'], brand: ['x-glass', 'ash', 'dark', 'm-pact'], production: ['x-knot', 'ink on-dark', 'light', 'samba'], distribution: ['x-ship', 'emb', 'dark', 'artemis'] }
const GO = '<svg class="pk__go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>'
export default {
  title: 'Expertise', description: 'Strategy, brand and design, digital and production, distribution and activation, held together by one team.',
  render: () => /* html */ `<header class="top ink" data-tone="light"><h1 data-up>Expertise</h1><p data-up>Four practices and one team. The people who write the idea are still in the room when it gets built.</p></header>
    <div class="xp">${services.map((s) => { const [, c, t, pj] = LOOK[s.id], w = by(pj), last = s.groups.length - 1; return `<section class="xp__c ${c}" id="${s.id}" data-tone="${t}"><div class="xp__l"><h2>${s.name}</h2><div class="xp__b"><p>${s.statement}</p><dl>${s.groups.map((g, k) => `<div${k === last ? ' class="xp__out"' : ''}><dt>${g.h}</dt><dd>${g.items.join(', ')}</dd></div>`).join('')}</dl>${w ? `<a class="xp__a" href="/work/${w.slug}" data-link><span>See it in</span> <b>${w.title}</b>${GO}</a>` : ''}</div></div><div class="xp__o"><canvas aria-hidden="true"></canvas></div></section>` }).join('')}</div>
    <section class="st ash" data-tone="dark" style="position:relative;z-index:2"><h2 class="h" data-up>How a project runs</h2><ol class="rows">${process.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    <section class="st ink on-dark" data-tone="light" style="position:relative;z-index:2"><h2 class="h" data-up>Ways to start</h2><ol class="rows">${engagement.map((e) => `<li><h3 data-up>${e.name}</h3><div><p data-up>${e.body}</p><small>${e.meta}</small></div></li>`).join('')}</ol><a class="btn" style="margin-top:7vh" href="/contact" data-link>Start a project</a></section>`,
  mount({ root }) {
    const red = reduced(), pics = [...root.querySelectorAll('.xp__c')].map((c) => { const p = new Pleat(c.querySelector('canvas'), { n: 4 }); p.show(`/cms/ex-${c.id}.webp`).then(() => p.cur || p.show(`/img/${LOOK[c.id][0]}.webp`)); if (!red) p.film(`/cms/ex-${c.id}.mp4`); if (!red) { p.fold = 1; track(c, (k) => p.set(1 - ease(0.12, 0.9, k)), { start: 'top bottom', end: 'top top', scrub: 0.5 }) } return p })
    // a card taller than the screen scrolls to its end before the next one covers it
    const cards = [...root.querySelectorAll('.xp__c')], stick = () => cards.forEach((c) => { c.style.top = `${Math.min(0, innerHeight - c.offsetHeight)}px` }); stick(); document.fonts?.ready.then(stick); addEventListener('resize', stick)
    const tick = () => pics.forEach((p) => p.draw()); gsap.ticker.add(tick)
    rise(root); return { destroy: () => { removeEventListener('resize', stick); gsap.ticker.remove(tick); pics.forEach((p) => p.destroy()) } }
  },
}
