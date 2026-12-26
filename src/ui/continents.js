// Three continents, acted out by the same little people. Everyone runs to a place on the map; the one in white stands where we are.
import { continents } from '../data/content.js'
import { lands } from '../data/lands.js'
import { live } from './live.js'
import { reduced } from './fx.js'
export const continentsHTML = () => /* html */ `<section class="co" data-tone="dark" aria-labelledby="co-t"><canvas aria-hidden="true"></canvas><div class="co__t"><h2 id="co-t" class="mm">Three continents. <strong>One conversation.</strong></h2><ul>${continents.map((c, i) => `<li${i ? '' : ' class="is-on"'}><h3><button type="button" data-i="${i}" aria-expanded="${!i}">${c.h}</button></h3><div><div><p class="co__c"><b>${c.c}</b><time data-zone="${c.zone}" data-t="${c.t}"></time></p><p>${c.p}</p></div></div></li>`).join('')}</ul></div></section>`
export function mountContinents(root) {
  const sec = root.querySelector('.co'), cv = sec.querySelector('canvas'), li = [...sec.querySelectorAll('li')], times = [...sec.querySelectorAll('time')], phone = innerWidth < 760, red = reduced(); let C = null, k = 0, held = false, seen = false, begun = false
  const clock = () => times.forEach((t) => { t.textContent = `${new Intl.DateTimeFormat('en-US', { timeZone: t.dataset.zone, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date())}, ${t.dataset.t.toLowerCase()}` }); clock(); const ck = setInterval(clock, 10000)
  const lv = live(cv, async () => { const { Crowd } = await import('../three/crowd.js'); C = new Crowd(cv, { phone, lands: [lands.world, lands.americas, lands.europe, lands.asia] }); if (red) C.form(1); return C }, { still: (i) => `/cms/st-co-${i}.webp`, margin: '100% 0px' })
  const go = (i) => { k = i; li.forEach((l, n) => { l.classList.toggle('is-on', n === i); l.querySelector('button').setAttribute('aria-expanded', String(n === i)) }); lv.pose(i); C?.form(i + 1) }
  // the whole world first, then one continent after the other, until someone takes over
  let id = 0; const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !begun && !red) { begun = true; setTimeout(() => { if (!held) go(0) }, 1500); id = setInterval(() => { if (!held && seen && !document.hidden) go((k + 1) % 3) }, 9000) } }, { threshold: 0.35 }); io.observe(sec)
  li.forEach((l, i) => l.querySelector('button').addEventListener('click', () => { held = true; go(i) }))
  const at = (e) => { const r = cv.getBoundingClientRect(); C?.point((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)) }; sec.addEventListener('pointermove', at); cv.addEventListener('pointerdown', at); const no = () => C?.point(null); sec.addEventListener('pointerleave', no); cv.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') no() }); cv.addEventListener('pointercancel', no)
  if (location.search.includes('dbg')) window.__k = { go: (i) => { held = true; go(i) }, get C() { return C } }
  return () => { clearInterval(id); clearInterval(ck); io.disconnect(); lv.destroy() }
}
