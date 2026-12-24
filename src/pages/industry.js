import gsap from 'gsap'
import { industries } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { pick } from '../ui/picks.js'
import { scroll } from '../scroll.js'
import { rise, reduced, clamp, ease, track } from '../ui/fx.js'
import { big, spot } from './industries.js'
import nf from './notfound.js'
const at = (p) => industries.findIndex((d) => d.id === p[0])
const FIELD = { cpg: 'consumer goods', family: 'products for kids', public: 'public service', technology: 'tech', finance: 'finance', arts: 'the arts', impact: 'this field' }
export default {
  render({ params }) {
    const i = at(params); if (i < 0) return nf.render({}); const d = industries[i], nx = industries[(i + 1) % industries.length], rows = d.picks.map(pick).join('')
    return /* html */ `<section class="iv" data-tone="light"><div class="iv__p"><canvas role="img" aria-label="${d.alt}"></canvas></div><div class="iv__t"><p>${d.name}</p><h1 data-up>${d.line}</h1></div></section>
    <section class="id__b ash" data-tone="dark"><p class="p" data-up>${d.body}</p><div><h2>What we can make</h2><ul>${d.make.map((m) => `<li data-in>${m}</li>`).join('')}</ul></div></section>
    ${rows ? `<section class="iw ash" data-tone="dark"><h2 data-up>Who we did it for</h2><div><ul class="pks">${rows}</ul><p class="note">Work by people on our team, before Mass &amp; Meaning.</p></div></section>` : ''}
    <section class="ask iq" data-tone="dark"><p data-up>Working on something in ${FIELD[d.id] || d.name.split(' &')[0].toLowerCase()}?</p><a class="btn" href="/contact?about=${d.id}" data-link>Tell us about it</a></section>
    <nav class="iv iv--n" data-tone="light" aria-label="More industries"><a href="/industries/${nx.id}" data-link><div class="iv__p"><canvas aria-hidden="true"></canvas></div><div class="iv__t"><p>Next industry</p><b>${nx.name}</b></div></a><a class="iv__all" href="/industries" data-link>All sixteen</a></nav>`
  },
  mount({ root, params }) {
    const i = at(params); if (i < 0) return {}
    const red = reduced(), n = innerWidth <= 820 ? 4 : 8, [ca, cb] = root.querySelectorAll('.iv canvas'), D = [industries[i], industries[(i + 1) % industries.length]]
    const pics = [ca, cb].map((c, k) => new Pleat(c, { n, focus: spot(D[k], c) })), [pic, nxt] = pics
    const load = (p, d) => p.show(big(d)).then(() => p.cur || p.show(`/img/${d.id}.webp`)), ready = load(pic, D[0]); ready.then(() => load(nxt, D[1]))
    let open = red ? 0 : 1, going = false; if (!red) { pic.fold = 1; nxt.fold = 1; track(root.querySelector('.iv--n'), (k) => nxt.set(1 - ease(0.1, 0.95, k)), { start: 'top bottom', end: 'top top', scrub: 0.4 }) }
    const tick = () => { if (going) open *= 0.945; const t = Math.max(open, clamp(Math.abs(scroll.vel || 0) / 90, 0, 0.5)), f = pic.fold + (t - pic.fold) * 0.14; pic.set(f < 0.006 ? 0 : f); pic.draw(); nxt.draw() }
    if (!red) gsap.ticker.add(tick)
    const rs = () => pics.forEach((p, k) => { p.focus = spot(D[k], p.c); p.dirty = true; p.draw() }); addEventListener('resize', rs)
    rise(root)
    return { ready, intro() { going = true }, destroy() { gsap.ticker.remove(tick); removeEventListener('resize', rs); pics.forEach((p) => p.destroy()) } }
  },
}
