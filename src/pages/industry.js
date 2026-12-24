import gsap from 'gsap'
import { industries, work } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { scroll } from '../scroll.js'
import { rise, reduced, clamp } from '../ui/fx.js'
import nf from './notfound.js'
const at = (p) => industries.findIndex((d) => d.id === p[0])
const card = (d) => `<a href="/industries/${d.id}" data-link data-t="${d.tone}" style="background:${d.bg}"><img src="/img/${d.id}.webp" alt="" loading="lazy"><span>${d.name}</span></a>`
export default {
  render({ params }) {
    const i = at(params); if (i < 0) return nf.render({}); const d = industries[i], N = industries.length, rel = d.work.map((s) => work.find((w) => w.slug === s))
    return /* html */ `<section class="id" data-tone="${d.tone}" style="background:${d.bg};color:${d.tone === 'dark' ? '#121211' : '#fff'}"><canvas aria-hidden="true"></canvas><div class="id__t"><p>${d.name}</p><h1 data-up>${d.line}</h1></div></section>
    <section class="id__b ash" data-tone="dark"><p class="p" data-up>${d.body}</p><div><h2>What we can make</h2><ul>${d.make.map((m) => `<li data-in>${m}</li>`).join('')}</ul></div></section>
    ${rel.length ? `<section class="id__w ash" data-tone="dark"><h2>Related earlier work by our team</h2>${rel.map((w) => `<a href="/work/${w.slug}" data-link>${w.title}</a>`).join('')}</section>` : ''}
    <section class="ask" data-tone="dark"><p style="font-weight:900;font-size:clamp(40px,7vw,140px);letter-spacing:-.05em;line-height:.9;max-width:9em" data-up>Working on something in ${d.id === 'cpg' ? 'consumer goods' : d.id === 'family' ? 'products for kids' : d.id === 'public' ? 'public service' : d.id === 'technology' ? 'tech' : d.id === 'finance' ? 'finance' : d.id === 'arts' ? 'the arts' : d.id === 'impact' ? 'this field' : d.name.split(' &')[0].toLowerCase()}?</p><a class="btn" style="margin-top:6vh" href="/contact?about=${d.id}" data-link>Tell us about it</a></section>
    <nav class="pn" aria-label="Other industries">${card(industries[(i + N - 1) % N])}${card(industries[(i + 1) % N])}</nav>`
  },
  mount({ root, params }) {
    const i = at(params); if (i < 0) return {}
    const red = reduced(), pic = new Pleat(root.querySelector('.id canvas'), { n: innerWidth < 760 ? 2 : 4 }), ready = pic.show(`/img/${industries[i].id}.webp`)
    let open = red ? 0 : 1, going = false; if (!red) pic.fold = 1
    const tick = () => { if (going) open *= 0.945; const t = Math.max(open, clamp(Math.abs(scroll.vel || 0) / 60, 0, 0.8)); const f = pic.fold + (t - pic.fold) * 0.14; pic.set(f < 0.006 ? 0 : f); pic.draw() }
    if (!red) gsap.ticker.add(tick)
    rise(root)
    return { ready, intro() { going = true }, destroy() { gsap.ticker.remove(tick); pic.destroy() } }
  },
}
