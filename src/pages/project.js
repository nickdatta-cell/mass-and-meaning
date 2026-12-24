import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { work } from '../data/content.js'
import { Pleat } from '../ui/pleat.js'
import { rise, track, reduced, ease } from '../ui/fx.js'
import nf from './notfound.js'
const tone = (w) => (w.slug === 'boyd-institute' ? 'dark' : 'light')
const MORE = { artemis: ['/work/artemis-2.webp', 'Artemis campaign wall with portraits of the crew'], 'm-pact': ['/work/m-pact-2.webp', 'Trade show advertisement for Ultra Defense Corp ammunition'] }
const find = (p) => work.find((w) => w.slug === p[0])
export default {
  render({ params }) {
    const w = find(params); if (!w) return nf.render({}); const n = work[(work.indexOf(w) + 1) % work.length]
    return /* html */ `<section class="pj" data-tone="${tone(w)}"><div class="pj__st"><canvas aria-hidden="true"></canvas><h1>${w.title}</h1></div></section>
    <section class="pj__b ash" data-tone="dark"><dl><div><dt>Client</dt><dd>${w.client}</dd></div><div><dt>What we made</dt><dd>${w.tags.join('<br>')}</dd></div></dl>
      <div><h2 data-up>${w.line}</h2><p class="p" data-up>${w.summary}</p><p class="note">Made for ${w.client === 'Feature film' ? 'the film' : w.client} by people on our team, before Mass &amp; Meaning.</p><a class="btn" href="/contact?about=${w.slug}" data-link>Ask about this project</a></div></section>
    ${MORE[w.slug] ? `<figure class="im ash" data-tone="dark"><img src="${MORE[w.slug][0]}" alt="${MORE[w.slug][1]}" loading="lazy"></figure>` : ''}
    <a class="nx" href="/work/${n.slug}" data-link data-tone="${tone(n)}" data-slug="${n.slug}"><canvas aria-hidden="true"></canvas><span class="lab">Next</span><h2>${n.title}</h2></a>`
  },
  mount({ root, params }) {
    const w = find(params); if (!w) return {}
    const red = reduced(), nx = root.querySelector('.nx'), N = { n: innerWidth < 760 ? 2 : 4 }, a = new Pleat(root.querySelector('.pj canvas'), N), b = new Pleat(nx.querySelector('canvas'), N)
    const seam = window.__seam === w.slug; window.__seam = null; let open = red || seam ? 0 : 1, going = false; if (!red) { a.fold = seam ? 0 : 1; b.fold = 1 }
    const ready = a.show(`/work/${w.slug}.webp`); b.show(`/work/${nx.dataset.slug}.webp`)
    const tick = () => { if (going && open) { open = open < 0.004 ? 0 : open * 0.94; a.set(open) } a.draw(); b.draw() }; gsap.ticker.add(tick)
    if (!red) { track(root.querySelector('.pj'), (p) => { a.zoom = 1 + p * 0.12; if (going && !open) a.set(ease(0.45, 1, p) * 0.7); a.dirty = true }, { start: 'top top', end: 'bottom top', scrub: 0.4 }); track(nx, (p) => { b.set(1 - ease(0.1, 0.95, p)) }, { start: 'top bottom', end: 'bottom bottom', scrub: 0.4 }) }
    rise(root); const t = root.querySelector('.pj h1')
    return { ready, intro() { going = true; if (red) return; const s = SplitText.create(t, { type: 'chars', mask: 'chars', aria: 'none' }); gsap.from(s.chars, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: 0.03 }) }, destroy() { gsap.ticker.remove(tick); a.destroy(); b.destroy() } }
  },
}
