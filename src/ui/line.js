// How a project runs: pick what you need, then walk it through five machines. Scroll does it on a computer; on a phone you tap or swipe.
import { process, kinds } from '../data/content.js'
import { reduced, clamp, track, mm } from './fx.js'
import { live } from './live.js'
import { scroll } from '../scroll.js'
const K0 = 1, chips = (l) => l.map((g) => `<li>${g}</li>`).join('')
export const lineHTML = () => `<section class="st ash way-h" data-tone="dark"><h2 class="h mm" data-up>How a project <strong>runs</strong></h2><p data-up>Pick what you need and follow it down the line. You see what happens, what you get and what we need from you.</p></section>
<section class="way" data-tone="light" aria-label="How a project runs"><div class="way__st"><canvas aria-hidden="true"></canvas>
  <div class="way__k" role="group" aria-label="What are we making?"><span>What are we making?</span><div>${kinds.map((k, i) => `<button type="button" aria-pressed="${i === K0}">${k.name}</button>`).join('')}</div></div>
  <div class="way__ps">${process.map((p, i) => `<article id="way${i}" class="way__p${i ? '' : ' is-on'}"${i ? ' aria-hidden="true"' : ''}><h3>${p.h}</h3><p class="way__s mm">${mm(p.say, p.hit)}</p><p>${p.p}</p><div><div><b>You get</b><ul>${chips(p.get || kinds[K0].get)}</ul></div><p><b>We need</b>${p.need}</p></div></article>`).join('')}</div>
  <div class="way__r"><p class="way__w"></p><button type="button" class="way__go">Next</button><div class="way__t"><ol>${process.map((p, i) => `<li><button type="button" aria-controls="way${i}"${i ? '' : ' aria-current="step"'}><i aria-hidden="true"></i><b>${p.h}</b><small></small></button></li>`).join('')}</ol><em aria-hidden="true"></em></div><p class="way__n">A typical plan. Yours gets its own dates.</p></div>
</div></section>`
export function mountLine(sec) {
  const $ = (s) => sec.querySelector(s), $$ = (s) => [...sec.querySelectorAll(s)], cv = $('canvas'), phone = innerWidth <= 820, red = reduced(), pin = !phone && !red, N = process.length, REST = 0.24
  const ps = $$('.way__p'), bs = $$('.way__t button'), ks = $$('.way__k button'), li = $$('.way__t li'), head = $('.way__t em'), wk = $('.way__w'); let cur = 0, kind = K0, u = pin ? -0.35 : REST, shown = ''
  sec.classList.toggle('is-pin', pin)
  const lv = live(cv, async () => { const { Line } = await import('../three/line.js'); return Line.make(cv, { phone, kind: kinds[kind].thing, start: u }) }, { still: (n) => `/things/st-ln-${kinds[n / 10 | 0].id}-${n % 10}.webp`, margin: '140% 0px', onReady(s) { s.pin = pin; s.to = u; s.kind(kinds[kind].thing) } })
  // the bar: every step is as long as its weeks
  const starts = () => kinds[kind].weeks.reduce((a, w) => [...a, a[a.length - 1] + w], [0]), clock = () => {
    const S = starts(), all = S[N], i = clamp(Math.floor(u + 0.5), 0, N - 1), f = clamp(u - i + 0.5), w = S[i] + f * (S[i + 1] - S[i]); { const l = li[i], g = clamp((w - S[i]) / (S[i + 1] - S[i])); head.style.transform = `translateX(${l.offsetLeft + g * l.offsetWidth}px)` } const t = `Week ${clamp(Math.ceil(w), 1, all)} of ${all}`; if (t !== shown) wk.textContent = shown = t; li.forEach((l, k) => l.style.setProperty('--f', clamp((w - S[k]) / (S[k + 1] - S[k]))))
  }
  const plan = () => { const S = starts(); li.forEach((l, i) => { l.style.flexGrow = S[i + 1] - S[i]; l.querySelector('i').style.setProperty('--n', S[i + 1] - S[i]); l.querySelector('small').textContent = S[i + 1] - S[i] > 1 ? `Week ${S[i] + 1}\u2013${S[i + 1]}` : `Week ${S[i + 1]}` }); clock() }
  const next = $('.way__go'), show = (i) => { cur = i; next.textContent = i === N - 1 ? 'Start over' : 'Next'; ps.forEach((p, k) => { p.classList.toggle('is-on', k === i); k === i ? p.removeAttribute('aria-hidden') : p.setAttribute('aria-hidden', 'true') }); bs.forEach((b, k) => (k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'))); lv.pose(kind * 10 + i) }
  let raf = 0; const glide = () => { cancelAnimationFrame(raf); const from = u, to = cur + REST, t0 = performance.now(), T = red ? 1 : 900; const f = (t) => { const k = clamp((t - t0) / T); u = from + (to - from) * k * k * (3 - 2 * k); clock(); if (k < 1) raf = requestAnimationFrame(f) }; raf = requestAnimationFrame(f) }
  const set = (i) => { i = clamp(i, 0, N - 1); if (i !== cur) show(i); if (lv.scene) lv.scene.to = i + REST; glide() }
  if (pin) track(sec, (p) => { u = -0.35 + p * (N - 1 + 0.7); if (lv.scene) lv.scene.to = u; const i = clamp(Math.round(u), 0, N - 1); if (i !== cur) show(i); clock() }, { scrub: false })
  bs.forEach((b, i) => b.addEventListener('click', () => { if (!pin) return set(i); const r = sec.getBoundingClientRect(), y = scrollY + r.top + (r.height - innerHeight) * (i + REST + 0.35) / (N - 1 + 0.7); scroll.lenis ? scroll.lenis.scrollTo(y, { duration: 1.4 }) : scrollTo(0, y) }))
  ks.forEach((b, i) => b.addEventListener('click', () => { kind = i; ks.forEach((o, k) => o.setAttribute('aria-pressed', k === i)); ps[2].querySelector('ul').innerHTML = chips(kinds[i].get); ps[2].querySelector(':scope>p:not(.way__s)').textContent = kinds[i].p || process[2].p; lv.scene?.kind(kinds[i].thing); lv.pose(kind * 10 + cur); plan() }))
  next.addEventListener('click', () => set((cur + 1) % N)); const ro = new ResizeObserver(clock); ro.observe($('.way__t ol')); $('.way__t ol').addEventListener('transitionend', clock)
  let x = 0, y = 0; const over = (e) => { const r = cv.getBoundingClientRect(); lv.scene?.point((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1) }; if (!phone) sec.addEventListener('pointermove', over)
  if (!pin) { cv.addEventListener('pointerdown', (e) => { x = e.clientX; y = e.clientY }); cv.addEventListener('pointerup', (e) => { const d = e.clientX - x; if (Math.abs(d) > 34 && Math.abs(d) > Math.abs(e.clientY - y)) set(cur + (d < 0 ? 1 : -1)) }) }
  // on a phone the button back to the top would sit on the timeline
  const io = new IntersectionObserver(([e]) => document.documentElement.classList.toggle('at-way', e.isIntersecting)); io.observe($('.way__st'))
  plan(); return () => { ro.disconnect(); io.disconnect(); document.documentElement.classList.remove('at-way'); cancelAnimationFrame(raf); lv.destroy() }
}
