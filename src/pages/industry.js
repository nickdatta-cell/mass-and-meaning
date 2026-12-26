import gsap from 'gsap'
import { industries } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { pick } from '../ui/picks.js'
import { scroll } from '../scroll.js'
import { rise, reduced, clamp, ease, track, mm } from '../ui/fx.js'
import { live } from '../ui/live.js'
import { big, spot } from './industries.js'
import nf from './notfound.js'
const FLY = ['plane', 'bee']
// to compare: ?before shows the realistic objects, ?device the quiet gray ones in a light hall, ?device=dark the same in the dark
const drawn = (d) => d.drawn && !/[?&]before/.test(location.search), device = (d) => (d.drawn && location.search.match(/[?&]device(=dark)?/)) || null, day = (d) => { const m = device(d); return !!m && !m[1] }, objs = (d) => (device(d) ? d.things.map((n) => `c-${n}`) : drawn(d) ? d.things.map((n) => `h-${n}`) : d.things)
/* the hall: scroll walks you past the four things on a computer; on a phone it is one screen you swipe or tap through */
function mountHall(root, d) {
  const sec = root.querySelector('.hl'), cv = sec.querySelector('canvas'), bs = [...sec.querySelectorAll('button')], ls = bs.map((b) => b.parentElement), phone = innerWidth <= 820, red = reduced(), pin = !phone && !red, N = bs.length; let cur = 0
  sec.classList.toggle('is-pin', pin); if (day(d)) { sec.classList.add('is-day'); sec.dataset.tone = 'dark' }
  const set = (i) => { cur = i; bs.forEach((b, k) => { ls[k].classList.toggle('is-on', k === i); b.setAttribute('aria-expanded', k === i) }); lv.pose(i); if (lv.scene && !pin) lv.scene.to = i }
  const lv = live(cv, async () => { const { Hall } = await import('../three/hall.js'); return Hall.make(cv, objs(d), { phone, fly: FLY, day: day(d), start: () => cur }) }, { still: (k) => (drawn(d) ? `/things/st-${d.id}-${k}.webp` : `/cms/st-hl-${d.id}-${k}.webp`), margin: '160% 0px', onReady(s) { s.to = s.at = cur; s.onSwipe = (k) => { const i = cur + k; if (i >= 0 && i < N) set(i) }; if (location.search.includes('dbg')) window.__h = s } })
  if (pin) track(sec, (p) => { const x = p * (N - 1), n = Math.round(x), f = x - n, t = n + Math.sign(f) * Math.max(0, Math.abs(f) - 0.3) * 2.5; if (lv.scene) lv.scene.to = clamp(t, 0, N - 1); if (n !== cur) set(n) }, { scrub: false })
  bs.forEach((b, i) => b.addEventListener('click', () => { if (!pin) { const L = scroll.lenis, go = (y, now) => (L ? (L.resize(), L.scrollTo(y, { immediate: now, force: true, duration: 0.7 })) : scrollTo({ top: y, behavior: now || red ? 'auto' : 'smooth' })), y = b.getBoundingClientRect().top; set(i); const d = b.getBoundingClientRect().top - y; if (Math.abs(d) > 1) go(scrollY + d, true); if (phone) go(scrollY + b.getBoundingClientRect().top - cv.clientHeight - 10); return } const r = sec.getBoundingClientRect(), y = scrollY + r.top + (r.height - innerHeight) * i / (N - 1); scroll.lenis ? scroll.lenis.scrollTo(y, { duration: 1.2 }) : scrollTo(0, y) }))
  return () => lv.destroy()
}
/* the same things fall into the question at the end, and you can throw them */
function mountFall(root, d) {
  if (reduced()) return () => {}
  const sec = root.querySelector('.iq'), cv = sec.querySelector('canvas'), phone = innerWidth <= 820; let P = null, st = null
  const lv = live(cv, async () => { const [{ things }, { Pile }] = await Promise.all([import('../three/hall.js'), import('../three/pile.js')]); P = await Pile.of(cv, await things(objs(d)), phone ? 2 : 3, { phone }); return P }, { margin: '100% 0px' })
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); let n = 0; const go = () => (P ? P.drop() : n++ < 80 && setTimeout(go, 150)); go() } }, { threshold: 0.45 }); io.observe(sec)
  const xy = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)] }
  cv.addEventListener('pointerdown', (e) => { if (!P) return; st = P.down(...xy(e)); if (st) { cv.setPointerCapture(e.pointerId); cv.classList.add('is-grab') } })
  let k = 0; cv.addEventListener('pointermove', (e) => { if (!P) return; P.move(...xy(e)); if (!st && e.pointerType === 'mouse' && k++ % 3 === 0) cv.style.cursor = P.cast(...xy(e)) ? 'grab' : '' })
  const end = () => { st = null; P?.up(); cv.classList.remove('is-grab') }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
  return () => { io.disconnect(); lv.destroy() }
}
const at = (p) => industries.findIndex((d) => d.id === p[0])
const FIELD = { cpg: 'consumer goods', family: 'products for kids', public: 'public service', technology: 'tech', finance: 'finance', arts: 'the arts', impact: 'this field' }
export default {
  render({ params }) {
    const i = at(params); if (i < 0) return nf.render({}); const d = industries[i], nx = industries[(i + 1) % industries.length], rows = d.picks.map(pick).join('')
    return /* html */ `<section class="iv" data-tone="light"><div class="iv__p"><canvas role="img" aria-label="${d.alt}"></canvas></div><div class="iv__t"><p>${d.name}</p><h1 class="mm" data-up>${mm(d.line, d.hit)}</h1></div></section>
    <section class="id__b ash" data-tone="dark"><p class="p mm" data-up>${d.body}</p></section>
    <section class="hl" data-tone="light" aria-label="What we can make"><div class="hl__st"><canvas aria-hidden="true"></canvas><h2>What we can make</h2><ol>${d.make.map((m, k) => `<li${k ? '' : ' class="is-on"'}><button type="button" aria-expanded="${!k}" aria-controls="mk${k}">${m}</button><div class="hl__d" id="mk${k}"><div><p><b>What it is</b>${d.about[k].what}</p><p><b>How it helps</b>${d.about[k].helps}</p></div><ul aria-label="What you get">${d.about[k].get.map((g) => `<li>${g}</li>`).join('')}</ul></div></li>`).join('')}</ol></div></section>
    <section class="st ash ik" data-tone="dark"><h2 class="h mm" data-up>Where it gets <strong>stuck</strong></h2><ol class="rows">${d.stuck.map(([h, p]) => `<li><h3 class="mm" data-up>${h}</h3><p data-up>${p}</p></li>`).join('')}</ol></section>
    ${rows ? `<section class="iw ash" data-tone="dark"><h2 class="mm" data-up>Who we <strong>did it for</strong></h2><div><ul class="pks">${rows}</ul><p class="note">Work by people on our team, before Mass &amp; Meaning.</p></div></section>` : ''}
    <section class="ask iq" data-tone="dark"><canvas aria-hidden="true"></canvas><p class="mm" data-up>Working on something in <strong>${FIELD[d.id] || d.name.split(' &')[0].toLowerCase()}?</strong></p><a class="btn" href="/contact?about=${d.id}" data-link>Tell us about it</a></section>
    <nav class="iv iv--n" data-tone="light" aria-label="More industries"><a href="/industries/${nx.id}" data-link><div class="iv__p"><canvas aria-hidden="true"></canvas></div><div class="iv__t"><p>Next industry</p><b>${nx.name}</b></div></a><a class="iv__all" href="/industries" data-link>All sixteen</a></nav>`
  },
  mount({ root, params }) {
    const i = at(params); if (i < 0) return {}
    const red = reduced(), n = innerWidth <= 820 ? 4 : 8, [ca, cb] = root.querySelectorAll('.iv canvas'), D = [industries[i], industries[(i + 1) % industries.length]]
    const pics = [ca, cb].map((c, k) => new Pleat(c, { n, focus: spot(D[k], c) })), [pic, nxt] = pics
    const load = (p, d) => p.show(big(d)).then(() => p.cur || p.show(`/img/${d.id}.webp`)), ready = load(pic, D[0]); ready.then(() => load(nxt, D[1])); if (!red) { pic.film(`/cms/in-${D[0].id}.mp4`); nxt.film(`/cms/in-${D[1].id}.mp4`) }
    let open = red ? 0 : 1, going = false; if (!red) { pic.fold = 1; nxt.fold = 1; track(root.querySelector('.iv--n'), (k) => nxt.set(1 - ease(0.1, 0.95, k)), { start: 'top bottom', end: 'top top', scrub: 0.4 }) }
    const tick = () => { if (going) open *= 0.945; const t = Math.max(open, clamp(Math.abs(scroll.vel || 0) / 90, 0, 0.5)), f = pic.fold + (t - pic.fold) * 0.14; pic.set(f < 0.006 ? 0 : f); pic.draw(); nxt.draw() }
    if (!red) gsap.ticker.add(tick)
    const rs = () => pics.forEach((p, k) => { p.focus = spot(D[k], p.c); p.dirty = true; p.draw() }); addEventListener('resize', rs)
    rise(root); const off = [mountHall(root, D[0]), mountFall(root, D[0])]
    return { ready, intro() { going = true }, destroy() { off.forEach((f) => f()); gsap.ticker.remove(tick); removeEventListener('resize', rs); pics.forEach((p) => p.destroy()) } }
  },
}
