import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { work, sectors } from '../data/content.js'
import { GL, addPlane } from '../gl/index.js'
import { revealLines, fadeUps, hairs, magnetic, bindThemes } from '../ui/fx.js'

gsap.registerPlugin(Flip)
const arrow = '<span class="btn__a">\u2192</span>'

export default {
  title: 'Work',
  description: 'Campaigns, identities, websites and key art by people on our team, from NASA to adidas.',

  render() {
    return /* html */ `
    <section class="phead phead--work" data-theme="dark">
      <div class="phead__inner phead__inner--split">
        <h1 class="display t-1 phead__title" data-wide>Work</h1>
        <p class="lead phead__lead phead__row">Seven projects from our team\u2019s earlier work, credited to the clients they were made for.</p>
      </div>
    </section>

    <section class="wlist" data-theme="dark">
      <div class="wlist__filters" role="group" aria-label="Filter by sector">
        ${sectors.map((s, i) => `<button type="button" class="chip" data-s="${s}" aria-pressed="${i === 0}">${s}<sup>${s === 'All' ? work.length : work.filter((w) => w.sector === s).length}</sup></button>`).join('')}
      </div>
      <div class="wgrid" id="wgrid">
        ${work.map((w, i) => `
        <a class="witem" href="/work/${w.slug}" data-link data-sector="${w.sector}" data-pos="${i % 4}">
          <div class="witem__media media" data-src="${w.cover}"><img src="${w.cover}" alt="${w.title} \u2014 ${w.client}" loading="lazy"></div>
          <div class="witem__meta">
            <h2 class="witem__title display">${w.title}</h2>
            <span class="mono mute">${w.client}. ${w.tags.join(', ')}</span>
          </div>
        </a>`).join('')}
      </div>
    </section>

    <section class="cta cta--short" data-theme="signal">
      <div class="cta__inner">
        <h2 class="display t-1 cta__title" data-lines>Working on something like this?</h2>
        <div class="cta__row">
          <p class="lead cta__lead">Tell us which project caught your eye and what you\u2019re making.</p>
          <a class="btn btn--solid cta__btn" href="/contact" data-link><span class="btn__t">Start a project</span>${arrow}</a>
        </div>
      </div>
    </section>`
  },

  mount({ root, setTheme }) {
    const cleanups = []
    const planes = []
    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)
      gsap.set(root.querySelector('[data-wide]'), { opacity: 0 })
      gsap.set('.phead__row', { opacity: 0 })
      revealLines(root); fadeUps(root)

      const items = [...root.querySelectorAll('.witem')]
      if (GL.ok) items.forEach((it) => {
        const p = addPlane(it.querySelector('.media'), it.querySelector('.media').dataset.src); planes.push(p)
        ScrollTrigger.create({ trigger: it, start: 'top 92%', once: true, onEnter: () => p?.show(0, 1.5) })
      })

      const chips = [...root.querySelectorAll('.chip')]
      chips.forEach((chip) => chip.addEventListener('click', () => {
        try { sessionStorage.setItem('mm-filter', chip.dataset.s) } catch (e) {}
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)))
        const s = chip.dataset.s
        const state = Flip.getState(items)
        let v = 0
        items.forEach((it) => {
          const show = s === 'All' || it.dataset.sector === s
          it.classList.toggle('is-off', !show)
          if (show) { it.dataset.pos = v % 4; v++ }
        })
        Flip.from(state, {
          duration: 1, ease: 'expo.inOut', absolute: true, nested: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' }),
          onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.3 }),
          onComplete: () => ScrollTrigger.refresh(),
        })
      }))
      try { const f = sessionStorage.getItem('mm-filter'); if (f && f !== 'All') chips.find((c) => c.dataset.s === f)?.click() } catch (e) {}
      cleanups.push(magnetic(root))
    }, root)

    return {
      intro() {
        const t = root.querySelector('[data-wide]'); gsap.set(t, { opacity: 1 })
        const sp = SplitText.create(t, { type: 'chars', mask: 'chars', aria: 'none' })
        gsap.from(sp.chars, { yPercent: 120, duration: 1.3, ease: 'expo.out', stagger: 0.06 })
        gsap.to('.phead__row', { opacity: 1, duration: 1.2, delay: 0.5 })
      },
      destroy() { ctx.revert(); cleanups.forEach((f) => f()) },
    }
  },
}
