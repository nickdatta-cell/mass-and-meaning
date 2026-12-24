import gsap from 'gsap'
import { work } from '../data/content.js'
import { scroll, stopScroll, startScroll } from '../scroll.js'
import { reduced, clamp } from '../ui/fx.js'
import { navigate } from '../router.js'
import nf from './notfound.js'
const find = (p) => work.find((w) => w.slug === p[0]), nextOf = (w) => work[(work.indexOf(w) + 1) % work.length], TONE = ['light', 'ink', 'light', 'ink']
export default {
  render({ params }) {
    const w = find(params); if (!w) return nf.render({}); const n = nextOf(w), i = work.indexOf(w)
    return /* html */ `<article class="rm rm--${TONE[i % 4]}"><div class="rm__st"><canvas aria-hidden="true"></canvas><p class="rm__bg" aria-hidden="true" style="background-image:url(${w.image})"></p>
      <div class="cap cap--work" data-k="cover"><img src="${w.image}" alt=""><p class="lab">${w.client}. ${w.tags.join(', ')}</p><h1>${w.title}</h1></div>
      <div class="cap cap--say2" data-k="words"><h2>${w.line}</h2><p>${w.summary}</p><p class="note">Made for ${w.client === 'Feature film' ? 'the film' : w.client} by people on our team, before Mass &amp; Meaning.</p><a class="btn" href="/contact?about=${w.slug}" data-link>Ask about this project</a></div>
      ${w.gallery.map((g, k) => `<div class="cap cap--pic" data-k="pic${k}"><img src="${g.src}" alt="${g.alt}" loading="lazy"><p>${g.alt}</p></div>`).join('')}
      <div class="cap cap--work" data-k="next"><p class="lab">Next</p><h2><a href="/work/${n.slug}" data-link data-next>${n.title}</a></h2><p class="cap__l">${n.line}</p></div>
      <a class="rm__all" href="/work" data-link>All projects</a></div></article>`
  },
  async mount({ root, params }) {
    const w = find(params); if (!w) return {}; const $ = (q) => root.querySelector(q), rm = $('.rm'), cv = $('.rm canvas'), n = nextOf(w), caps = [...root.querySelectorAll('.cap')], off = [], phone = innerWidth < 760; window.__seam = null
    const foot = root.querySelector('#footer'); if (reduced()) { rm.classList.add('is-flat'); return {} }
    let R; try { const { Room } = await import('../world/room.js'); await Promise.all([document.fonts.load('900 100px "Söhne"'), new Promise((r) => { const im = new Image(); im.onload = im.onerror = r; im.src = w.image; setTimeout(r, 4000) })]); R = new Room(cv, { cover: w.image, line: w.line || w.title, gallery: w.gallery, next: n.image, index: work.indexOf(w), phone }) } catch (e) { console.warn(e); rm.classList.add('is-flat'); return {} }
    rm.classList.add('is-live'); foot.hidden = true; rm.style.height = `${R.total * (phone ? 88 : 100) + 100}vh`; const range = () => rm.offsetHeight - innerHeight; let p = 0, gone = false, mouse = null, k = 0, near = ''
    const color = `#${R.bg.getHexString()}`; rm.style.background = color; document.body.style.backgroundColor = document.documentElement.style.backgroundColor = color; off.push(() => { document.body.style.backgroundColor = ''; document.documentElement.style.backgroundColor = '' })
    const leave = () => { if (gone) return; gone = true; stopScroll(); window.__seam = n.slug; navigate(`/work/${n.slug}`, { instant: true }).then(() => startScroll()) }
    // walk up to the next one, then through
    const goNext = () => { if (gone) return; const y = range(); caps.forEach((c) => c.classList.remove('is-on')); scroll.lenis ? scroll.lenis.scrollTo(y, { duration: 1.5, force: true, lock: true, easing: (t) => t * t * (3 - 2 * t) }) : scrollTo({ top: y, behavior: 'smooth' }) }
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-next]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); goNext() })
    cv.addEventListener('click', (e) => { const h = R.over(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); if (h?.object.userData.k === 'next' && h.object.userData.r > 0.5) goNext() }); rm.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; mouse = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; R.look.set(...mouse) })
    const lg = document.querySelector('.nav__logo').getBoundingClientRect(); R.headY = lg.top + lg.height / 2; const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); cv.lumAt = (x, _, r) => { const h = R.header; if (!h) return null; const i = Math.min(h.length / 4 - 1, Math.max(0, Math.round(x / r.width * h.length / 4))) * 4; return 0.2126 * lin(h[i]) + 0.7152 * lin(h[i + 1]) + 0.0722 * lin(h[i + 2]) }
    const tick = (t, ms) => {
      const y = scroll.lenis ? scroll.lenis.animatedScroll ?? scrollY : scrollY, want = clamp(y / range()); if (!gone) p += (want - p) * (1 - Math.exp(-ms / 1000 * 10)); if (Math.abs(want - p) < 1e-5) p = want
      if (k++ % 4 === 0) { R.hover = mouse ? R.over(...mouse) : null; cv.style.cursor = R.hover?.object.userData.k === 'next' ? 'pointer' : '' } R.tick(ms / 1000, p); rm.classList.toggle('is-full', !!R.whole); const q = R.near === 'go' ? '' : R.near; if (q !== near) { near = q; caps.forEach((c) => { const on = c.dataset.k === q; c.classList.toggle('is-on', on); c.inert = !on }) } if (p > 0.9985 && k > 60) leave()
    }
    R.tick(0.016, 0); caps.forEach((c) => { c.inert = c.dataset.k !== 'cover' }); rm.classList.add('is-full'); $('.rm__bg').classList.add('is-gone'); if (location.search.includes('dbg')) window.__r = R
    let on = false; off.push(() => { gsap.ticker.remove(tick); R.destroy() }); const go = () => { if (on) return; on = true; gsap.ticker.add(tick) }; setTimeout(go, 400)
    return { intro: go, destroy() { off.forEach((f) => f()) } }
  },
}
