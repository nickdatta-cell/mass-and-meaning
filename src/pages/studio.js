import { principles, story, trades, roles } from '../data/content.js'
import { rise, read, reduced, track, clamp, ease } from '../ui/fx.js'
import { clientsHTML, mountClients } from '../ui/clients.js'
import { reelHTML, mountReel } from '../ui/reel.js'
import { continentsHTML, mountContinents } from '../ui/continents.js'
import { live } from '../ui/live.js'
import { by, pick } from '../ui/picks.js'
// the sector pictures move: the same films as on the industry pages
const FILM = { 'tr-film': 'arts', 'tr-consumer': 'cpg', 'tr-digital': 'technology', 'tr-defense': 'defense' }
function films(root) {
  if (reduced()) return () => {}
  const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => { if (!isIntersecting) return v.pause(); if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('is-on'), { once: true }) } v.play().catch(() => {}) }), { rootMargin: '20% 0px' })
  root.querySelectorAll('.tr__i video').forEach((v) => io.observe(v)); return () => io.disconnect()
}
export default {
  name: 'Studio', title: 'About our design studio', description: 'A global design, creative and consultancy agency in the Americas, Europe and Asia. Our story, where we come from and who you\u2019ll work with.',
  render: () => /* html */ `<section class="gs" data-tone="light"><div class="gs__st"><canvas aria-hidden="true"></canvas>
      <div class="gs__c is-on"><h1>Studio</h1><p>We give weight to ideas. Three folds, three continents, one team.</p></div>
      <div class="gs__c"><h2>Mass</h2><p>The engineering, the research, the judgment and the hours that went into making something real.</p></div>
      <div class="gs__c"><h2 class="mm">Meaning</h2><p>What someone else takes away. A picture they can\u2019t forget, or the quiet certainty that they can safely close the app.</p></div><i class="gs__v" aria-hidden="true"></i></div></section>
    <section class="so ash" data-tone="dark"><h2 class="lab">Our story</h2>${story.map((p, i) => `<p${i === 0 || i === story.length - 1 ? ' class="so__b"' : ''} data-read>${p}</p>`).join('')}</section>
    <section class="tr ash" data-tone="dark"><h2 class="h mm" data-up>Where we <strong>come from</strong></h2><ol>${trades.map((t) => `<li><div class="tr__i"><img src="/cms/${t.img}.webp" alt="${t.alt}" width="1800" height="1200" loading="lazy" data-or="${by(t.picks[0])?.thumb || ''}"><video data-src="/cms/in-${FILM[t.img]}.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video></div><div><h3 data-up>${t.h}</h3><p data-up>${t.p}</p><ul class="pks">${t.picks.map(pick).join('')}</ul></div></li>`).join('')}</ol><p class="note">Work by people on our team, before Mass &amp; Meaning.</p></section>
    ${continentsHTML()}
    <section class="st ash" data-tone="dark"><h2 class="h mm" data-up>Who you\u2019ll <strong>work with</strong></h2><ol class="rows">${roles.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    ${reelHTML()}
    <section class="st ash" data-tone="dark"><h2 class="h mm" data-up>What we <strong>hold on to</strong></h2><ol class="rows">${principles.map((p) => `<li><h3 data-up>${p.h}</h3><p data-up>${p.p}</p></li>`).join('')}</ol></section>
    ${clientsHTML()}`,
  mount({ root }) {
    root.querySelectorAll('img[data-or]').forEach((i) => { const or = () => { if (i.dataset.or) { i.src = i.dataset.or; i.dataset.or = '' } }; i.complete && !i.naturalWidth && i.currentSrc ? or() : i.addEventListener('error', or, { once: true }) })
    const red = reduced(), sec = root.querySelector('.gs'), cv = sec.querySelector('canvas'), cs = [...sec.querySelectorAll('.gs__c')], veil = sec.querySelector('.gs__v'), phone = innerWidth < 760; let G = null, p = 0, cur = 0; if (red) sec.classList.add('is-flat')
    const lv = live(cv, async () => { const { Glass } = await import('../three/glass.js'); G = new Glass(cv, { phone }); G.p = G.q = red ? 0 : p; if (location.search.includes('dbg')) window.__g = G; return G }, { still: (i) => `/cms/st-gs-${i}.webp` })
    const show = (i) => { if (i === cur) return; cur = i; cs.forEach((c, n) => c.classList.toggle('is-on', n === i)); if (i >= 0) lv.pose(i) }
    if (!red) track(sec, (k) => { p = k; if (G) G.p = k; show(k < 0.17 ? 0 : k < 0.45 ? 1 : k < 0.72 ? 2 : -1); veil.style.opacity = ease(0.8, 0.9, k) }, { start: 'top top', end: 'bottom bottom' })
    const mv = (e) => { if (e.pointerType === 'mouse') G?.mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight * 2 - 1)) }; window.addEventListener('pointermove', mv, { passive: true })
    if (!red) root.querySelectorAll('.tr__i').forEach((a) => { const im = a.firstElementChild; track(a, (k) => { const r = ease(0.02, 0.42, k); a.style.setProperty('--r', r); im.style.transform = `scale(${1.16 - k * 0.12}) translateY(${(0.5 - k) * 5}%)` }, { start: 'top bottom', end: 'bottom top' }) })
    const a = mountReel(root, { reduced: red }), b = mountClients(root), c = mountContinents(root), d = films(root); rise(root); read(root)
    return { destroy() { window.removeEventListener('pointermove', mv); lv.destroy(); a?.(); b(); c(); d() } }
  },
}
