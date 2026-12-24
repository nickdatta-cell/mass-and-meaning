import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { services, engagement } from '../data/content.js'
import { revealLines, fadeUps, hairs, magnetic, bindThemes } from '../ui/fx.js'
import { strategyViz, globeViz, specimen, filmViz } from '../ui/visuals.js'

const themes = { strategy: 'dark', brand: 'bone', production: 'ember', distribution: 'dark' }
const arrow = '<span class="btn__a">\u2192</span>'

function visual(s) {
  if (s.id === 'strategy') return '<canvas class="viz viz--canvas" data-viz="strategy"></canvas>'
  if (s.id === 'brand') return `<div class="specimen viz" data-viz="brand">
      <div class="specimen__stage"><div class="specimen__glyph display" id="spGlyph">Aa</div></div>
      <div class="specimen__panel">
        <p class="specimen__read mono"></p>
        <div class="specimen__row"><span class="mono">Type</span><input class="specimen__text" value="Aa" maxlength="5" aria-label="Specimen text" spellcheck="false"></div>
        <div class="specimen__row"><span class="mono">Letters</span><div class="specimen__sws" data-target="ink">${['#121211','#FFFFFF','#FF501E','#BDBEB8','#E9EAE6','#3D1008'].map((c) => `<button type="button" class="sw" data-c="${c}" aria-label="${c}" style="background:${c}"></button>`).join('')}</div><input class="specimen__pick" type="color" value="#FFFFFF" aria-label="Custom ink color"></div>
        <div class="specimen__row"><span class="mono">Ground</span><div class="specimen__sws" data-target="ground">${['#121211','#3D1008','#E9EAE6','#BDBEB8','#FF501E','#FFFFFF'].map((c) => `<button type="button" class="sw" data-c="${c}" aria-label="${c}" style="background:${c}"></button>`).join('')}</div><input class="specimen__pick" type="color" value="#121211" aria-label="Custom ground color"></div>
      </div>
    </div>`
  if (s.id === 'production') return `<div class="film viz" data-viz="production"><video muted loop playsinline preload="none" data-src="/media/orbit.mp4" poster="/media/orbit-poster.jpg"></video><div class="film__blur"></div><div class="film__hud"><span class="film__rec mono"><i></i><span>REC</span></span><span class="film__tc mono">00:00:00:00</span><span class="film__br film__br--tl"></span><span class="film__br film__br--tr"></span><span class="film__br film__br--bl"></span><span class="film__br film__br--br"></span><span class="film__meta mono">2.39:1 \u00b7 24 FPS</span><span class="film__ap mono"></span><span class="film__focus"><i></i></span></div><i class="film__scrub"><b></b></i></div>`
  return '<canvas class="viz viz--canvas viz--globe" data-viz="distribution"></canvas>'
}

export default {
  title: 'Expertise',
  description: 'Strategy, brand and design, digital and production, distribution and activation. Four practices, one team.',

  render() {
    return /* html */ `
    <section class="phead" data-theme="deep">
      <div class="phead__inner">
        <h1 class="display t-1 phead__title" data-wide>What do you need people to do?</h1>
        <div class="phead__row">
          <p class="lead phead__lead" data-lines>Understand something, recognize you, use it, or show up. Start with the question that brought you here and you\u2019ll find the people, the work and what you take away.</p>
          <ul class="phead__jump">${services.map((s) => `<li><a href="#${s.id}">${s.name}</a></li>`).join('')}</ul>
        </div>
      </div>
    </section>

    ${services.map((s) => `
    <section class="spanel" id="${s.id}" data-theme="${themes[s.id]}">
      <div class="spanel__grid">
        <div class="spanel__vis"><div class="spanel__visInner">${visual(s)}</div></div>
        <div class="spanel__body">
          <p class="mono spanel__n">${s.short}</p>
          <h2 class="display t-2" data-lines>${s.name}</h2>
          <p class="lead spanel__statement" data-lines>${s.statement}</p>
          <div class="spanel__groups">
            ${s.groups.map((g) => `<div class="sgroup" data-fade><h3 class="mono">${g.h}</h3><ul>${g.items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('')}
          </div>
          ${s.note ? `<p class="spanel__note mono" data-fade>${s.note}</p>` : ''}
        </div>
      </div>
    </section>`).join('')}

    <section class="engage sec" data-theme="steel">
      <div class="wrap">
        <h2 class="display t-2" data-lines style="margin:0 0 clamp(36px,7vh,80px)">Three ways to start</h2>
        <div class="engage__grid">
          ${engagement.map((e) => `
          <article class="eng ${e.hot ? 'eng--hot' : ''}" data-fade>
            <h3 class="display t-3">${e.name}</h3>
            <p class="mono eng__meta">${e.meta}</p>
            <p class="body">${e.body}</p>
          </article>`).join('')}
        </div>
      </div>
    </section>

    <section class="cta cta--short" data-theme="signal">
      <div class="cta__inner">
        <h2 class="display t-1 cta__title" data-lines>Show us what you\u2019ve built.</h2>
        <div class="cta__row">
          <p class="lead cta__lead">Bring the demo, the drawing or the document. We\u2019ll tell you what we would change first.</p>
          <a class="btn btn--solid cta__btn" href="/contact" data-link><span class="btn__t">Start a project</span>${arrow}</a>
        </div>
      </div>
    </section>`
  },

  mount({ root, setTheme }) {
    const cleanups = []
    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)
      const t = root.querySelector('[data-wide]')
      gsap.set(t, { opacity: 0 })
      revealLines(root); fadeUps(root); hairs(root)

      // visuals: start/stop on visibility
      const starters = {
        strategy: (el) => strategyViz(el),
        brand: (el) => specimen(el),
        distribution: (el) => globeViz(el),
        production: (el) => filmViz(el),
      }
      root.querySelectorAll('[data-viz]').forEach((el) => {
        let stop = null
        ScrollTrigger.create({
          trigger: el.closest('.spanel'), start: 'top 85%', end: 'bottom 15%',
          onToggle: (s) => { if (s.isActive && !stop) stop = starters[el.dataset.viz](el); else if (!s.isActive && stop) { stop(); stop = null } },
        })
        cleanups.push(() => { stop?.(); stop = null })
      })
      cleanups.push(magnetic(root))
    }, root)

    return {
      intro() {
        const t = root.querySelector('[data-wide]')
        gsap.set(t, { opacity: 1 })
        const sp = SplitText.create(t, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.from(sp.lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
        gsap.from('.phead__row > *', { opacity: 0, y: 30, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 0.5 })
      },
      destroy() { ctx.revert(); cleanups.forEach((f) => f()) },
    }
  },
}
