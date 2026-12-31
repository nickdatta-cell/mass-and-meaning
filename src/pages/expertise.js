import { services, engagement } from '../data/content.js'
import { practices } from '../data/practices.js'
import { Pleat } from '../ui/pleat.js'
import { rise, track, reduced, ease } from '../ui/fx.js'
import { lineHTML, mountLine } from '../ui/line.js'
import gsap from 'gsap'
import { by } from '../ui/picks.js'
import { services8 } from '../data/services.js'
const LOOK = { strategy: ['x-tiles', 'ash', 'dark', 'cop28'], brand: ['x-glass', 'ink on-dark', 'light', 'm-pact'], production: ['x-knot', 'ash', 'dark', 'samba'], distribution: ['x-ship', 'ink on-dark', 'light', 'artemis'] }
const GO = '<svg class="pk__go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>'
export default {
  name: 'Expertise', title: 'Brand strategy, design, websites, film and 3D', description: 'What Mass & Meaning does: brand strategy, identity, websites, product design, packaging, campaigns, 3D animation and trade show booths, by one team.',
  render: () => /* html */ `<header class="top ink" data-tone="light"><h1 data-up>Expertise</h1><p data-up>Four practices and one team. The people who write the idea are still in the room when it gets built.</p></header>
    <div class="xp">${services.map((s) => { const [, c, t, pj] = LOOK[s.id], w = by(pj), last = s.groups.length - 1, T = practices[s.id]; return `<section class="xp__c ${c}" id="${s.id}" data-tone="${t}"><div class="xp__l"><h2>${s.name}</h2><div class="xp__b"><p class="xp__s mm">${s.statement}</p><div class="xp__w"><p><b>What it is</b>${T.intro[0]}</p><p><b>How it helps</b>${T.intro[1]}</p></div><ul class="xp__k">${s.groups.slice(0, last).map((g, k) => `<li${k ? '' : ' class="is-on"'}><button type="button" aria-expanded="${!k}" aria-controls="${s.id}-${k}"><b>${g.h}</b><span>${g.items.join(', ')}</span><i aria-hidden="true"></i></button><div class="xp__m" id="${s.id}-${k}"><div><p>${T.parts[k][0]}</p><p>${T.parts[k][1]}</p></div></div></li>`).join('')}</ul><div class="xp__out"><b>${s.groups[last].h}</b><span>${s.groups[last].items.join(', ')}</span></div>${w ? `<a class="xp__a" href="/work/${w.slug}" data-link><span>See it in</span> <b>${w.title}</b>${GO}</a>` : ''}</div></div><div class="xp__o"><canvas aria-hidden="true"></canvas></div></section>` }).join('')}</div>
    <section class="sv__a ash" data-tone="dark"><h2 class="mm" data-up>What do you <strong>need?</strong></h2><ul>${services8.map((s) => `<li><a href="/expertise/${s.slug}" data-link>${s.name}${GO}</a></li>`).join('')}</ul></section>
    ${lineHTML()}
    <section class="st ash" data-tone="dark" style="position:relative;z-index:2"><h2 class="h mm" data-up>Ways to <strong>start</strong></h2><ol class="rows">${engagement.map((e) => `<li><h3 data-up>${e.name}</h3><div><p data-up>${e.body}</p><small>${e.meta}</small></div></li>`).join('')}</ol><a class="btn" style="margin-top:7vh" href="/contact" data-link>Start a project</a></section>`,
  mount({ root }) {
    const red = reduced(), pics = [...root.querySelectorAll('.xp__c')].map((c) => { const p = new Pleat(c.querySelector('canvas'), { n: 4 }); p.show(`/cms/ex-${c.id}.webp`).then(() => p.cur || p.show(`/img/${LOOK[c.id][0]}.webp`)); if (!red) p.film(`/cms/ex-${c.id}.mp4`); if (!red) { p.fold = 1; track(c, (k) => p.set(1 - ease(0.12, 0.9, k)), { start: 'top bottom', end: 'top top', scrub: 0.5 }) } return p })
    // a card taller than the screen scrolls to its end before the next one covers it
    const cards = [...root.querySelectorAll('.xp__c')], stick = () => cards.forEach((c) => { c.style.top = `${Math.min(0, innerHeight - c.offsetHeight)}px` }); stick(); document.fonts?.ready.then(stick); addEventListener('resize', stick); const ro = new ResizeObserver(stick); cards.forEach((c) => ro.observe(c))
    // one part open at a time, so a card keeps about the same height
    root.querySelectorAll('.xp__k').forEach((u) => { const l = [...u.children]; l.forEach((li) => li.querySelector('button').addEventListener('click', () => l.forEach((o) => { const on = o === li; o.classList.toggle('is-on', on); o.querySelector('button').setAttribute('aria-expanded', on) }))) })
    const tick = () => pics.forEach((p) => p.draw()); gsap.ticker.add(tick)
    rise(root); const line = mountLine(root.querySelector('.way')); return { destroy: () => { line(); removeEventListener('resize', stick); ro.disconnect(); gsap.ticker.remove(tick); pics.forEach((p) => p.destroy()) } }
  },
}
