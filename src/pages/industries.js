import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { industries } from '../data/industries.js'
import { work } from '../data/content.js'
import { revealLines, fadeUps, hairs, magnetic, bindThemes } from '../ui/fx.js'
import { scrollToEl } from '../scroll.js'
import { ModelViewer } from '../gl/viewer.js'

const arrow = '<span class="btn__a">\u2192</span>'

export default {
  title: 'Sectors',
  description: 'Defense and aerospace, technology and fintech. What each audience needs to see, and where we start.',

  render({ params }) {
    const pick = Math.max(0, industries.findIndex((d) => d.id === params?.[0]))
    return /* html */ `
    <section class="phead phead--ind" data-theme="dark">
      <div class="phead__inner">
        <h1 class="display t-1 phead__title" data-wide style="max-width:13ch">Defense, technology and fintech</h1>
        <div class="phead__row">
          <p class="lead phead__lead" data-lines>Different rooms, different rules, and the same two people in each one: somebody with a few seconds and somebody with half an hour. Pick a sector and turn the object around.</p>
        </div>
      </div>
    </section>

    <section class="ind" id="stage" data-theme="dark">
      <div class="ind__strip" id="indStrip" role="tablist" aria-label="Sectors">
        ${industries.map((d, i) => `<button type="button" role="tab" class="ind__tab" data-i="${i}" id="tab-${d.id}" aria-controls="indPanel" aria-selected="${i === pick}" tabindex="${i === pick ? 0 : -1}">${d.name}</button>`).join('')}
      </div>
      <div class="ind__grid">
        <div class="ind__viewer">
          <canvas id="indCv" aria-label="3D model. Drag to rotate." role="img"></canvas>
          <div class="ind__hud ind__hud--tl"><span class="mono" id="ivTag"></span></div>
          <div class="sector__models" id="models" role="group" aria-label="Choose an object"></div>
          <div class="ind__nav"><button type="button" id="indPrev" aria-label="Previous object">\u2190</button><button type="button" id="indNext" aria-label="Next object">\u2192</button></div>
        </div>
        <div class="ind__panel" id="indPanel" role="tabpanel" aria-live="polite">
          <h2 class="display t-2 ind__name" id="ipLine">${industries[pick].line}</h2>
          <p class="lead ind__problem" id="ipProblem">${industries[pick].problem}</p>
          <div class="ind__block"><h3 class="mono">Where we start</h3><p id="ipFirst">${industries[pick].first}</p></div>
          <div class="ind__block"><h3 class="mono">Who has to understand it</h3><ul class="chips" id="ipAud">${industries[pick].audiences.map((x) => `<li>${x}</li>`).join('')}</ul></div>
          <div class="ind__block"><h3 class="mono">What we make</h3><ul class="ind__build" id="ipBuild">${industries[pick].build.map((x) => `<li>${x}</li>`).join('')}</ul></div>
          <div class="ind__foot"><a class="btn btn--solid" id="ipCta" href="/contact" data-link><span class="btn__t">Start a project</span></a><a class="link mono" id="ipWork" href="/work" data-link hidden></a></div>
        </div>
      </div>
    </section>

    <section class="playbook sec" data-theme="bone" id="playbook">
      <div class="wrap">
        <h2 class="display t-2" data-lines style="margin:0 0 clamp(28px,5vh,56px);max-width:14ch">What we watch for in each one</h2>
        <div class="pb">
          ${industries.map((d, i) => `<button type="button" class="pb__row" data-i="${i}"><span class="pb__name">${d.name}</span><span>${d.line}</span><span class="pb__risk">${d.watch}</span></button>`).join('')}
        </div>
      </div>
    </section>

    <section class="cta cta--short" data-theme="signal">
      <div class="cta__inner">
        <h2 class="display t-1 cta__title" data-lines>Somewhere in between?</h2>
        <div class="cta__row">
          <p class="lead cta__lead">Our team has also worked in film, sport, culture and consumer brands. Tell us what you\u2019re building.</p>
          <a class="btn btn--solid cta__btn" href="/contact" data-link><span class="btn__t">Start a project</span>${arrow}</a>
        </div>
      </div>
    </section>`
  },

  mount({ root, setTheme, params }) {
    const cleanups = []
    let viewer = null
    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)
      gsap.set(root.querySelector('[data-wide]'), { opacity: 0 })
      revealLines(root); fadeUps(root); hairs(root)

      const $ = (s) => root.querySelector(s)
      const tabs = [...root.querySelectorAll('.ind__tab')]
      const N = industries.length
      let cur = -1

      try { viewer = new ModelViewer($('#indCv')) } catch (e) { $('.ind__viewer').classList.add('is-nogl') }

      let obj = 0
      const setObj = (k) => {
        const ms = industries[cur].models; obj = (k + ms.length) % ms.length
        $('#ivTag').textContent = ms[obj][1]
        $('#models').querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === obj)))
        viewer?.setModel(ms[obj][0])
      }
      function show(i, { scroll = false, animate = true, url = true } = {}) {
        i = (i + N) % N
        if (i !== cur) {
          cur = i
          const d = industries[i]
          tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1 })
          $('#indPanel').setAttribute('aria-labelledby', 'tab-' + d.id)
          $('#models').innerHTML = d.models.map((m, k) => `<button type="button" class="chip" data-k="${k}">${m[1]}</button>`).join('')
          $('#ipLine').textContent = d.line; $('#ipProblem').textContent = d.problem; $('#ipFirst').textContent = d.first
          const li = (a) => a.map((x) => `<li>${x}</li>`).join('')
          $('#ipAud').innerHTML = li(d.audiences); $('#ipBuild').innerHTML = li(d.build)
          $('#ipCta').href = `/contact?about=${d.id}`
          const w = d.work && work.find((x) => x.slug === d.work), wl = $('#ipWork')
          wl.hidden = !w; if (w) { wl.href = `/work/${w.slug}`; wl.textContent = `See ${w.title}` }
          setObj(0)
          if (url) history.replaceState(history.state, '', (location.hash.startsWith('#/') ? '#' : '') + `/sectors/${d.id}`)
          if (animate) gsap.fromTo([...$('#indPanel').children], { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.04, overwrite: true })
        }
        if (scroll) scrollToEl('#stage', { offset: -10 })
      }
      tabs.forEach((t) => t.addEventListener('click', () => show(+t.dataset.i)))
      $('#indStrip').addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(cur + (e.key === 'ArrowRight' ? 1 : -1)); tabs[cur].focus() }
      })
      $('#models').addEventListener('click', (e) => { const x = e.target.closest('button'); if (x) setObj(+x.dataset.k) })
      $('#indPrev').addEventListener('click', () => setObj(obj - 1))
      $('#indNext').addEventListener('click', () => setObj(obj + 1))
      root.querySelectorAll('.pb__row[data-i]').forEach((r) => r.addEventListener('click', () => show(+r.dataset.i, { scroll: true })))
      show(Math.max(0, industries.findIndex((d) => d.id === params?.[0])), { animate: false, url: false })
      cleanups.push(magnetic(root))
    }, root)

    return {
      intro() {
        const t = root.querySelector('[data-wide]'); gsap.set(t, { opacity: 1 })
        const sp = SplitText.create(t, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.from(sp.lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
        gsap.from('.phead__row', { opacity: 0, y: 24, duration: 1, delay: 0.5, ease: 'expo.out' })
      },
      destroy() { viewer?.destroy(); ctx.revert(); cleanups.forEach((f) => f()) },
    }
  },
}
