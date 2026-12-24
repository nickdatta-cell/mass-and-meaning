import { principles, story, trades, roles, work, liveMarks } from '../data/content.js'
import { rise, read, reduced, track, clamp, ease } from '../ui/fx.js'
import { clientsHTML, mountClients } from '../ui/clients.js'
import { reelHTML, mountReel } from '../ui/reel.js'
import { continentsHTML, mountContinents } from '../ui/continents.js'
import { live } from '../ui/live.js'
import { logos } from '../data/logos.js'
const by = (s) => work.find((w) => w.slug === s), marks = { ...logos, ...liveMarks }, GO = '<svg class="pk__go" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>'
const mark = (n) => { const l = marks[n]; return l ? `<svg viewBox="${l.vb}" aria-hidden="true">${l.d ? `<path fill="currentColor" d="${l.d}"/>` : l.body.replace(/<path (?!fill)/g, '<path fill="currentColor" ')}</svg>` : '' }
// a project you can open, or a client whose work has no page yet
const pick = (s) => { const w = by(s); return w ? `<li><a class="pk" href="/work/${w.slug}" data-link><img src="${w.thumb}" alt="" loading="lazy"><b>${w.title}</b><span>${w.tags.slice(0, 2).join(', ')}</span>${GO}</a></li>` : marks[s] ? `<li><div class="pk"><i>${mark(s)}</i><b>${s}</b><span>Client</span></div></li>` : '' }
export default {
  title: 'Studio', description: 'A global design, creative and consultancy agency in the Americas, Europe and Asia. Our story, where we come from and who you\u2019ll work with.',
  render: () => /* html */ `<section class="gs" data-tone="light"><div class="gs__st"><canvas aria-hidden="true"></canvas>
      <div class="gs__c is-on"><h1>Studio</h1><p>We give weight to ideas. Three folds, three continents, one team.</p></div>
      <div class="gs__c"><h2>Mass</h2><p>The engineering, the research, the judgment and the hours that went into making something real.</p></div>
      <div class="gs__c"><h2>Meaning</h2><p>What someone else takes away. A picture they can\u2019t forget, or the quiet certainty that they can safely close the app.</p></div><i class="gs__v" aria-hidden="true"></i></div></section>
    <section class="so ash" data-tone="dark"><h2 class="lab">Our story</h2>${story.map((p, i) => `<p${i === 0 || i === story.length - 1 ? ' class="so__b"' : ''} data-read>${p}</p>`).join('')}</section>
    <section class="tr ash" data-tone="dark"><h2 class="h" data-up>Where we come from</h2><ol>${trades.map((t) => `<li><div class="tr__i"><img src="/cms/${t.img}.webp" alt="${t.alt}" width="1800" height="1200" loading="lazy" onerror="this.onerror=null;this.src='${by(t.picks[0])?.thumb || ''}'"></div><div><h3 data-up>${t.h}</h3><p data-up>${t.p}</p><ul class="pks">${t.picks.map(pick).join('')}</ul></div></li>`).join('')}</ol><p class="note">Work by people on our team, before Mass &amp; Meaning.</p></section>
    ${continentsHTML()}
    <section class="st ash" data-tone="dark"><h2 class="h" data-up>Who you\u2019ll work with</h2><ol class="rows">${roles.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    ${reelHTML()}
    <section class="st ash" data-tone="dark"><h2 class="h" data-up>What we hold on to</h2><ol class="rows">${principles.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    ${clientsHTML()}`,
  mount({ root }) {
    const red = reduced(), sec = root.querySelector('.gs'), cv = sec.querySelector('canvas'), cs = [...sec.querySelectorAll('.gs__c')], veil = sec.querySelector('.gs__v'), phone = innerWidth < 760; let G = null, p = 0, cur = 0; if (red) sec.classList.add('is-flat')
    const lv = live(cv, async () => { const { Glass } = await import('../three/glass.js'); G = new Glass(cv, { phone }); G.p = G.q = red ? 0 : p; if (location.search.includes('dbg')) window.__g = G; return G })
    const show = (i) => { if (i === cur) return; cur = i; cs.forEach((c, n) => c.classList.toggle('is-on', n === i)) }
    if (!red) track(sec, (k) => { p = k; if (G) G.p = k; show(k < 0.17 ? 0 : k < 0.45 ? 1 : k < 0.74 ? 2 : -1); veil.style.opacity = ease(0.84, 0.95, k); veil.style.pointerEvents = k > 0.88 ? 'auto' : 'none' }, { start: 'top top', end: 'bottom bottom' })
    const mv = (e) => { if (e.pointerType === 'mouse') G?.mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)) }; window.addEventListener('pointermove', mv, { passive: true })
    if (!red) root.querySelectorAll('.tr__i').forEach((a) => { const im = a.firstElementChild; track(a, (k) => { const r = ease(0.02, 0.42, k); a.style.setProperty('--r', r); im.style.transform = `scale(${1.16 - k * 0.12}) translateY(${(0.5 - k) * 5}%)` }, { start: 'top bottom', end: 'bottom top' }) })
    const a = mountReel(root, { reduced: red }), b = mountClients(root), c = mountContinents(root); rise(root); read(root)
    return { destroy() { window.removeEventListener('pointermove', mv); lv.destroy(); a?.(); b(); c() } }
  },
}
