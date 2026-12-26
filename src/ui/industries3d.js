import { industries } from '../data/content.js'
import { live } from './live.js'
import { reduced } from './fx.js'
import { has3d } from './gl.js'
export const thingsHTML = () => /* html */ `<section class="th" id="industries" data-tone="light" aria-label="Industries"><div class="th__st">
  <h2 class="th__big" aria-live="polite"><span>Pick one up.</span></h2><canvas aria-hidden="true"></canvas>
  <div class="th__top"><p class="lab">Industries</p><ul>${industries.map((d) => `<li><a href="/industries/${d.id}" data-link data-id="${d.id}">${d.name}</a></li>`).join('')}</ul></div>
  <div class="th__info" inert><p></p><a class="btn" data-link href="/industries">See what we do</a><button type="button">Put it back</button></div>
</div></section>`
export function mountThings(root) {
  const sec = root.querySelector('.th'), cv = sec.querySelector('canvas'), big = sec.querySelector('.th__big'), info = sec.querySelector('.th__info'), links = [...sec.querySelectorAll('.th__top a')], phone = innerWidth < 760, off = []
  if (reduced()) { sec.classList.add('is-off'); return () => {} }
  let P = null
  // as large as the words allow, on one or two lines
  const say = (t) => { const s = document.createElement('span'); s.textContent = t; big.replaceChildren(s); const held = !t.startsWith('Pick one'), W = sec.clientWidth * (held && !phone ? 0.56 : 0.92); s.style.fontSize = '100px'; const one = s.scrollWidth; let size = W / one * 100; if (held && t.includes(' ')) { const ws = t.split(' '); let best = 1e9, cut = 1; const m = document.createElement('canvas').getContext('2d'); m.font = '900 100px "Söhne"'; for (let i = 1; i < ws.length; i++) { const w = Math.max(m.measureText(ws.slice(0, i).join(' ')).width, m.measureText(ws.slice(i).join(' ')).width); if (w < best) { best = w; cut = i } } s.replaceChildren(ws.slice(0, cut).join(' '), document.createElement('br'), ws.slice(cut).join(' ')); size = W / best * 98 } s.style.fontSize = `${Math.min(size, sec.clientHeight * (phone ? 0.13 : held ? 0.27 : 0.42))}px` }
  const picked = (id) => { const d = industries.find((x) => x.id === id); sec.classList.toggle('is-held', !!d); info.inert = !d; links.forEach((a) => a.classList.toggle('is-on', a.dataset.id === id)); say(d ? d.name : 'Pick one up.'); if (d) { info.querySelector('p').textContent = d.line; const a = info.querySelector('a'); a.href = `/industries/${d.id}`; a.textContent = 'See what we make' } }
  const lv = live(cv, async () => { const { Pile } = await import('../three/pile.js'); P = await Pile.make(cv, industries.map((d) => [d.id, d.hero === 'menu' ? 'burger' : d.hero]), { phone, onPick: picked }); return P }, { still: () => '/things/st-pile.webp', margin: '150% 0px' })
  document.fonts?.ready.then(() => say(has3d() ? 'Pick one up.' : 'Pick one.')); say('Pick one up.')
  if (!has3d()) { sec.classList.add('is-still'); say('Pick one.') }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { const go = () => (P ? P.drop() : has3d() && setTimeout(go, 120)); go(); io.disconnect() } }, { threshold: 0.4 }); io.observe(sec); off.push(() => io.disconnect())
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)] }; let st = null
  cv.addEventListener('pointerdown', (e) => { if (!P) return; const hit = P.down(...at(e)); st = [e.clientX, e.clientY, hit ? P.held.q.id : null]; if (hit) { try { cv.setPointerCapture(e.pointerId) } catch (_) {} cv.classList.add('is-grab') } })
  let k = 0; cv.addEventListener('pointermove', (e) => { if (!P) return; P.move(...at(e)); if (!P.held && e.pointerType === 'mouse' && k++ % 3 === 0) cv.style.cursor = P.cast(...at(e)) ? 'grab' : '' })
  const end = (e) => { if (!P || !st) return; const tap = e.type === 'pointerup' && Math.hypot(e.clientX - st[0], e.clientY - st[1]) < 7; P.up(); cv.classList.remove('is-grab'); if (tap) { if (st[2] && st[2] !== P.picked?.id) P.pick(st[2]); else if (!st[2]) P.put() } st = null }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
  links.forEach((a) => { a.addEventListener('click', (e) => { if (!P || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); P.picked?.id === a.dataset.id ? P.put() : P.pick(a.dataset.id) }); a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') P?.hop(a.dataset.id) }) })
  info.querySelector('button').addEventListener('click', () => P?.put()); const rs = () => say(P?.picked ? industries.find((d) => d.id === P.picked.id).name : has3d() ? 'Pick one up.' : 'Pick one.'); addEventListener('resize', rs); off.push(() => removeEventListener('resize', rs)); if (location.search.includes('dbg')) window.__p = () => P
  return () => { off.forEach((f) => f()); lv.destroy() }
}
