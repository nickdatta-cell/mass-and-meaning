import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { principles, process, story, roster, site } from '../data/content.js'
import { logos } from '../data/logos.js'
import { revealLines, fadeUps, hairs, magnetic, bindThemes, marquee, wordFill } from '../ui/fx.js'

const arrow = '<span class="btn__a">\u2192</span>'
const lines = ['Show us the moment in the demo when the conversation changes.', 'Show us the page everyone skips to.', 'Show us where a customer pauses.']
const nameMark = (n) => { const l = logos[n]; return l ? `<span class="lg" role="img" aria-label="${n}"><svg viewBox="${l.vb}" fill="currentColor" aria-hidden="true">${l.d ? `<path d="${l.d}"/>` : l.body}</svg></span>` : `<span class="lg lg--word">${n}</span>` }

export default {
  title: 'Studio',
  description: site.short,

  render() {
    return /* html */ `
    <section class="phead" data-theme="ember">
      <div class="phead__inner">
        <h1 class="display t-1 phead__title" data-wide>One studio in the US, Europe and Asia</h1>
        <div class="phead__row">
          <p class="lead phead__lead" data-lines>Mass & Meaning is a global design, creative and consultancy agency. We work with people who have spent years getting something right, and help the rest of the world see why it matters.</p>
        </div>
      </div>
    </section>

    <div data-theme="bone"><section class="mani" id="mani" aria-label="What we ask first">
      <div class="mani__stage">
        ${lines.map((t) => `<p class="mani__item display">${t}</p>`).join('')}
        <div class="mani__bar" aria-hidden="true"><i id="maniBar"></i></div>
      </div>
    </section></div>

    <section class="sec" data-theme="dark">
      <div class="wrap story">
        <h2 class="display t-2" data-lines>Why mass, and why meaning</h2>
        <div>${story.map((t) => `<p data-fade>${t}</p>`).join('')}</div>
      </div>
    </section>

    <section class="prin sec" data-theme="dark" style="padding-top:0">
      <div class="wrap">
        <h2 class="display t-2" data-lines style="margin:0 0 clamp(36px,7vh,80px)">Four habits</h2>
        <div class="prin__grid">
          ${principles.map((p) => `<article class="prin__item" data-fade><h3 class="display t-3">${p.h}</h3><p class="body">${p.p}</p></article>`).join('')}
        </div>
      </div>
    </section>

    <section class="proc sec" data-theme="ember" id="proc">
      <div class="wrap proc__grid">
        <div class="proc__head">
          <h2 class="display t-2" data-lines>How a project runs</h2>
        </div>
        <ol class="proc__list">
          <li class="proc__rail" aria-hidden="true"><i id="procRail"></i></li>
          ${process.map((s) => `<li class="proc__step"><h3 class="display t-3">${s.h}</h3><p class="body">${s.p}</p></li>`).join('')}
        </ol>
      </div>
    </section>

    <section class="sec" data-theme="dark">
      <div class="wrap">
        <h2 class="display t-2" data-lines style="max-width:15ch">Names from our team\u2019s earlier work</h2>
        <div class="names">${roster.map(nameMark).join('')}</div>
      </div>
    </section>

    <section class="cta cta--short" data-theme="signal">
      <div class="cta__inner">
        <h2 class="display t-1 cta__title" data-lines>Show us what you\u2019ve built.</h2>
        <div class="cta__row">
          <p class="lead cta__lead">We\u2019ll ask a lot of questions, and we\u2019ll want to see the demo.</p>
          <a class="btn btn--solid cta__btn" href="/contact" data-link><span class="btn__t">Start a project</span>${arrow}</a>
        </div>
      </div>
    </section>`
  },

  mount({ root, setTheme }) {
    const cleanups = []
    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)
      gsap.set(root.querySelector('[data-wide]'), { opacity: 0 })
      gsap.set('.phead__row', { opacity: 0 })
      revealLines(root); fadeUps(root); hairs(root)
      root.querySelectorAll('.lg svg').forEach((v) => { try { const b = v.getBBox(); if (b.width) v.setAttribute('viewBox', `${b.x} ${b.y} ${b.width} ${b.height}`) } catch (e) {} })

      // manifesto: pinned, one statement at a time
      const items = [...root.querySelectorAll('.mani__item')]
      const bar = root.querySelector('#maniBar')
      const reduced = document.documentElement.classList.contains('reduce')
      if (reduced) root.querySelector('#mani').classList.add('is-static')
      const tl = reduced ? null : gsap.timeline({
        scrollTrigger: {
          trigger: '#mani', start: 'top top', end: `+=${items.length * 60}%`, pin: true, scrub: 0.6, refreshPriority: 5,
          onUpdate: (s) => { bar.style.transform = `scaleX(${s.progress})` },
        },
      })
      if (tl) items.forEach((it, i) => {
        const sp = SplitText.create(it, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.set(sp.lines, { yPercent: 115 })
        tl.to(sp.lines, { yPercent: 0, stagger: 0.08, duration: 0.6, ease: 'power3.out' }, i * 1.5)
        if (i < items.length - 1) tl.to(sp.lines, { yPercent: -115, stagger: 0.05, duration: 0.5, ease: 'power3.in' }, i * 1.5 + 1.1)
      })

      // process rail
      gsap.fromTo('#procRail', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.proc__list', start: 'top 70%', end: 'bottom 60%', scrub: true } })
      root.querySelectorAll('.proc__step').forEach((st) => {
        gsap.from(st, { opacity: 0.2, x: 14, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: st, start: 'top 80%', toggleActions: 'play none none reverse' } })
      })
      root.querySelectorAll('[data-m]').forEach((el) => cleanups.push(marquee(el, { speed: 40, skew: false })))
      cleanups.push(magnetic(root))
    }, root)

    return {
      intro() {
        const t = root.querySelector('[data-wide]'); gsap.set(t, { opacity: 1 })
        const sp = SplitText.create(t, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.from(sp.lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
        gsap.to('.phead__row', { opacity: 1, duration: 1.2, delay: 0.6 })
      },
      destroy() { ctx.revert(); cleanups.forEach((f) => f()) },
    }
  },
}
