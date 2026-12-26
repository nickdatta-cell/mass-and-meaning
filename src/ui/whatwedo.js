import { services } from '../data/content.js'
import { live } from './live.js'
import { reduced } from './fx.js'
export const whatHTML = () => /* html */ `<section class="ww" id="what" data-tone="dark" aria-label="What we do"><canvas aria-hidden="true"></canvas><div class="ww__t"><h2 class="lab">What we do</h2><ul>${services.map((s, i) => `<li${i ? '' : ' class="is-on"'}><a href="/expertise#${s.id}" data-link data-i="${i}">${s.name}</a><div><p>${s.short}</p></div></li>`).join('')}</ul></div></section>`
export function mountWhat(root) {
  const sec = root.querySelector('.ww'), cv = sec.querySelector('canvas'), li = [...sec.querySelectorAll('li')], phone = innerWidth < 760, red = reduced(); let C = null, k = 0, held = false, seen = false
  const lv = live(cv, async () => { const { Crowd } = await import('../three/crowd.js'); C = new Crowd(cv, { phone, lead: '#ff501e' }); if (red) C.form(1); return C }, { still: (i) => `/cms/st-ww-${i}.webp`, margin: '100% 0px' })
  const go = (i) => { k = i; li.forEach((l, n) => l.classList.toggle('is-on', n === i)); lv.pose(i); C?.form(i) }
  // it moves on by itself until someone takes over
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { threshold: 0.35 }); io.observe(sec); const id = setInterval(() => { if (!held && seen && !red && !document.hidden) go((k + 1) % 4) }, 5200)
  li.forEach((l, i) => { const a = l.querySelector('a'); a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { held = true; go(i) } }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { held = true; go(i) } }); a.addEventListener('click', (e) => { if (phone && k !== i) { e.preventDefault(); e.stopPropagation(); held = true; go(i) } }) }); sec.addEventListener('pointerleave', () => { held = false })
  const at = (e) => { const r = cv.getBoundingClientRect(); C?.point((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)) }; sec.addEventListener('pointermove', at); cv.addEventListener('pointerdown', at); const no = () => C?.point(null); sec.addEventListener('pointerleave', no); cv.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') no() }); cv.addEventListener('pointercancel', no)
  if (location.search.includes('dbg')) window.__c = { go, get C() { return C } }
  return () => { clearInterval(id); io.disconnect(); lv.destroy() }
}
