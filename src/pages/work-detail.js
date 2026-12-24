import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { work } from '../data/content.js'
import { GL, addPlane } from '../gl/index.js'
import { revealLines, fadeUps, hairs, magnetic, bindThemes, parallax } from '../ui/fx.js'

const arrow = '<span class="btn__a">\u2192</span>'
const find = (slug) => work.find((w) => w.slug === slug) || work[0]

export default {
  title: 'Work',
  description: 'Earlier work by people on our team.',

  render({ params }) {
    const w = find(params[0]); const i = work.indexOf(w); const next = work[(i + 1) % work.length]
    return /* html */ `
    <section class="wd-hero" data-theme="dark">
      <div class="wd-hero__inner">
        <a class="mono mute link wd-back" href="/work" data-link>All work</a>
        <h1 class="display t-mega wd-title" data-wide>${w.title}</h1>
        <p class="lead wd-line">${w.line}</p>
      </div>
    </section>

    <section class="wd-media" data-theme="dark">
      <div class="wd-media__frame media" data-src="${w.cover}"><img src="${w.cover}" alt="${w.title} \u2014 ${w.client}"></div>
    </section>

    <section class="wd-info sec" data-theme="dark">
      <div class="wd-info__grid wrap">
        <dl class="wd-meta">
          <div data-fade><dt class="mono mute">Client</dt><dd>${w.client}</dd></div>
          <div data-fade><dt class="mono mute">Sector</dt><dd>${w.sector}</dd></div>
          <div data-fade><dt class="mono mute">What we made</dt><dd>${w.tags.join(', ')}</dd></div>
        </dl>
        <div class="wd-copy">
          <p class="lead" data-lines>${w.summary}</p>
          <p class="credit" data-fade style="margin-top:28px">Made for ${w.client} by people on our team, before Mass & Meaning. ${w.still ? '' : 'The image above is an illustration standing in for approved stills.'}</p>
          <p style="margin-top:32px" data-fade><a class="btn btn--solid" href="/contact?about=${w.slug}" data-link><span class="btn__t">Ask about this project</span></a></p>
        </div>
      </div>
    </section>
    ${w.two ? `
    <section class="sec" data-theme="bone" style="padding-top:clamp(70px,12vh,140px)">
      <div class="wrap">
        <h2 class="display t-2" data-lines style="max-width:12ch;margin-bottom:clamp(30px,6vh,70px)">The same mark at two distances</h2>
        <div class="two">
          <figure data-fade><div class="fr"><img src="${w.cover}" alt="" loading="lazy"></div><figcaption><b>Across the floor</b>A shape and a name, large enough to stop someone.</figcaption></figure>
          <figure data-fade><div class="fr" style="background:#BDBEB8"><div class="page"><img src="${w.cover}" alt="" loading="lazy"><i class="b" style="width:80%"></i><i class="b" style="width:52%"></i><i></i><i></i><i></i><i></i><i style="width:60%"></i></div></div><figcaption><b>Across the desk</b>The same shape at the size of a thumbnail, next to the explanation it belongs to.</figcaption></figure>
        </div>
        <p class="note">Illustrations, not photographs of the finished work.</p>
      </div>
    </section>` : ''}

    <a class="wd-next" href="/work/${next.slug}" data-link data-theme="ember">
      <span class="mono">Next project</span>
      <span class="display t-mega wd-next__title">${next.title}</span>
      <span class="wd-next__arrow">\u2192</span>
    </a>`
  },

  mount({ root, setTheme, params }) {
    const w = find(params[0])
    document.title = `${w.title}, ${w.client}. Mass & Meaning`
    document.querySelector('meta[name="description"]')?.setAttribute('content', w.summary)
    const cleanups = []
    let plane = null
    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)
      gsap.set(root.querySelector('[data-wide]'), { opacity: 0 })
      revealLines(root); fadeUps(root)
      const m = root.querySelector('.wd-media__frame')
      if (GL.ok) { plane = addPlane(m, w.cover) }
      gsap.fromTo(m, { clipPath: 'inset(0 12% 0 12%)' }, { clipPath: 'inset(0 0% 0 0%)', ease: 'none', scrollTrigger: { trigger: '.wd-media', start: 'top 85%', end: 'top 15%', scrub: true } })
      ScrollTrigger.create({ trigger: '.wd-media', start: 'top 95%', once: true, onEnter: () => plane?.show(0, 1.6) })
      cleanups.push(magnetic(root))
    }, root)
    return {
      intro() {
        const t = root.querySelector('[data-wide]'); gsap.set(t, { opacity: 1 })
        const sp = SplitText.create(t, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.from(sp.lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
        gsap.from('.wd-line, .wd-back', { opacity: 0, y: 20, duration: 1, delay: 0.5, ease: 'expo.out' })
        plane?.show(0.4, 1.8)
      },
      destroy() { ctx.revert(); cleanups.forEach((f) => f()) },
    }
  },
}
