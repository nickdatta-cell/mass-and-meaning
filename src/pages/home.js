import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { work, services, regions, site } from '../data/content.js'
import { Build, PHASES } from '../gl/build.js'
import { folds } from '../ui/folds.js'
import { symbol } from '../ui/marks.js'
import { GL, addRidge, addPlane } from '../gl/index.js'
import { revealLines, fadeUps, hairs, wordFill, magnetic, bindThemes } from '../ui/fx.js'
import { miniWave } from '../ui/wave.js'

const BEFORE = 'Innovative, trusted partner delivering next-generation solutions at the edge.'
const AFTER = 'We make the radar that lets a ship see the missile before the missile sees it.'
const GLYPH = '\u2571\u2572\u2571\u2572\u2015\u2571\u2572'
const esc = (c) => (c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c)

const previewMap = { strategy: '/media/radar.mp4', brand: '/media/flow.mp4', production: '/media/orbit.mp4', distribution: '/media/signal.mp4' }
const arrow = '<span class="btn__a" aria-hidden="true">\u2192</span>'
const ACTS = [
  { model: 'satellite', tag: 'Defense and aerospace', line: 'Six years as a drawing. Six seconds to explain it.' },
  { model: 'drone', tag: 'Technology', line: 'Show us the part that makes people lean in.' },
  { model: 'card', tag: 'Fintech', line: 'It says sent. Has the money arrived yet?' },
]

export default {
  title: '',
  description: site.intro,

  render() {
    const feat = work.slice(0, 5)
    return /* html */ `
    <section class="hero" data-theme="signal" id="top">
      <div class="hero__inner">
        <h1 class="hero__title display" data-hero-title aria-label="Giving weight to ideas."><span class="ln wA" aria-hidden="true">Giving</span><span class="ln wB" aria-hidden="true">weight</span><span class="ln wC" aria-hidden="true">to ideas.</span></h1>
        <div class="hero__aside">
          <p class="hero__sub" data-intro>${site.intro}</p>
          <div class="hero__cta" data-intro>
            <a class="btn btn--solid" href="/work" data-link><span class="btn__t">Explore our work</span></a>
            <a class="btn" href="/contact" data-link><span class="btn__t">Start a project</span></a>
          </div>
        </div>
      </div>
    </section>

    <div data-theme="dark"><section class="hwork" id="hwork">
      <div class="hwork__head">
        <h2 class="display t-2" data-lines>Selected work by our team</h2>
        <div class="hwork__right"><span class="hwork__now mono" id="hworkNow"></span><a class="link mono" href="/work" data-link>All seven projects</a></div>
      </div>
      <div class="hwork__track" id="hworkTrack">
        ${feat.map((w, i) => `
        <a class="wcard" href="/work/${w.slug}" data-link data-i="${i}">
          <div class="wcard__media media" data-src="${w.cover}"><img src="${w.cover}" alt="" width="1600" height="1102" ${i ? 'loading="lazy"' : ''}></div>
          <div class="wcard__meta"><h3 class="wcard__title">${w.title}</h3><span class="mono mute">${w.client}</span></div>
        </a>`).join('')}
        <a class="wcard wcard--end" href="/work" data-link><span class="display t-2">All seven projects</span><span class="wcard__arrow" aria-hidden="true">\u2192</span></a>
      </div>
      <div class="hwork__bar" aria-hidden="true"><i id="hworkBar"></i></div>
    </section></div>

    <section class="stmt sec" data-theme="bone">
      <div class="wrap">
        <p class="stmt__text" data-wordfill>Someone walking past a trade show stand gives you a couple of seconds. The engineer who takes the document back to the office might spend half an hour on a single page. Chances are, you need <b>both of them.</b></p>
      </div>
    </section>

    <div data-theme="dark"><section class="resolve" id="resolve" aria-label="A sentence, before and after">
      <div class="resolve__stage">
        <div class="resolve__top"><span class="mono">The same company, described twice</span><span class="mono resolve__pct" id="resolvePct">Before</span></div>
        <p class="sr">Before: ${BEFORE} After: ${AFTER}</p>
        <p class="resolve__text" id="resolveText" aria-hidden="true">${AFTER}</p>
        <div class="resolve__bottom">
          <canvas class="resolve__wave" id="resolveWave" aria-hidden="true"></canvas>
          <p class="mono mute resolve__hint">An example we wrote. Not a client.</p>
        </div>
      </div>
    </section></div>

    <div data-theme="dark"><section class="build" id="build" aria-label="From drawing to the real thing">
      <div class="build__stage">
        <canvas class="build__cv" id="buildCv" aria-hidden="true"></canvas>
        <div class="build__ui">
          <div class="build__top"><span class="mono">From drawing to the real thing</span><a class="mono" href="#film">Skip</a></div>
          <div class="build__copy" aria-hidden="true">
            <p class="mono build__tag" id="buildTag">${ACTS[0].tag}</p>
            <p class="display build__line" id="buildLine">${ACTS[0].line}</p>
            <ol class="build__steps mono">${PHASES.map((x, i) => `<li data-s="${i}">${x[0]}</li>`).join('')}</ol>
          </div>
          <ul class="sr">${ACTS.map((x) => `<li>${x.tag}: ${x.line}</li>`).join('')}</ul>
        </div>
      </div>
    </section></div>

    <div data-theme="dark" id="film"><section class="reel" id="reel">
      <div class="reel__sticky">
        <div class="reel__frame" id="reelFrame">
          <video id="reelVideo" muted loop playsinline preload="none" poster="/media/film-poster.jpg" aria-label="Black and white film with the Mass and Meaning symbol held still"><source src="/media/film.mp4" type="video/mp4"></video>
          <div class="reel__shade"></div>
        </div>
        <div class="reel__ui"><span class="mono">Art direction study. Generated imagery.</span><button type="button" class="mono" id="reelBtn">Pause</button></div>
        <h2 class="reel__title display t-1" id="reelTitle">Hold one<br>detail still.</h2>
      </div>
    </section></div>

    <section class="hsvc sec" data-theme="ember" id="what">
      <div class="wrap">
        <div class="hsvc__head"><h2 class="hsvc__lead" data-lines>What do you need people to understand, recognize or do?</h2></div>
        <ul class="svc-list" id="svcList">
          ${services.map((x) => `
          <li class="svc-row" data-preview="${previewMap[x.id]}">
            <a href="/expertise#${x.id}" data-link>
              <span class="svc-row__name display t-2">${x.name}</span>
              <span class="svc-row__desc">${x.short}</span>
              <span class="svc-row__arrow" aria-hidden="true">\u2192</span>
            </a>
          </li>`).join('')}
        </ul>
        <div class="svc-preview" id="svcPreview" aria-hidden="true"><video muted loop playsinline preload="none"></video></div>
      </div>
    </section>

    <section class="sec" data-theme="bone" id="sectors">
      <div class="wrap">
        <h2 class="display t-2" data-lines style="margin-bottom:clamp(32px,6vh,72px)">Defense, technology and fintech</h2>
        <div class="posters">
          <a class="poster poster--photo" href="/sectors/defense" data-link><img src="/img/study-concrete.webp" alt="" loading="lazy" style="object-position:72% 50%"><span class="poster__t"><span>Defense and aerospace</span><strong>What does the engineer need to see?</strong></span>${symbol.replace('<svg', '<svg class="sym"')}</a>
          <a class="poster poster--ember" href="/sectors/technology" data-link><span class="poster__t"><span>Technology</span><strong>Show us the part that makes people lean in.</strong></span>${folds({ w: 640, h: 420, half: 160, fill: '#fff' })}</a>
          <a class="poster poster--photo" href="/sectors/fintech" data-link><img src="/img/study-portrait.webp" alt="" loading="lazy" style="object-position:58% 50%"><span class="poster__t"><span>Fintech</span><strong>It says sent. Has the money arrived yet?</strong></span>${symbol.replace('<svg', '<svg class="sym sym--big"')}</a>
        </div>
        <p class="note">Photographs are generated art direction studies.</p>
      </div>
    </section>

    <section class="where sec" data-theme="dark" id="studio">
      <div class="wrap">
        <h2 class="where__h" data-lines>Where we are</h2>
        <ul class="where__list" aria-hidden="true">${regions.map((r) => `<li class="hind__word is-fill">${r}</li>`).join('')}</ul>
        <div class="where__foot">
          <p class="lead" data-lines>Designers, strategists, engineers and filmmakers who stay on the work from the first look at the problem through the day it goes out into the world.</p>
          <a class="btn" href="/studio" data-link><span class="btn__t">About the studio</span></a>
        </div>
      </div>
    </section>

    <section class="cta" data-theme="signal" id="cta">
      <div class="cta__inner">
        <h2 class="display t-mega cta__title" data-cta-title>Tell us what you\u2019re building.</h2>
        <div class="cta__row">
          <p class="lead cta__lead">What needs to change, who is it for, and is there a date we should know about? A few lines are enough.</p>
          <a class="btn btn--solid cta__btn" href="/contact" data-link><span class="btn__t">Start a project</span>${arrow}</a>
        </div>
      </div>
    </section>`
  },

  mount({ root, setTheme }) {
    const cleanups = []
    const reduced = document.documentElement.classList.contains('reduce')
    let heroLines = [], introDone = false
    const ridge = addRidge()
    if (ridge) { ridge.u.uNoise.value = 1; ridge.u.uClarity.value = 0.05; ridge.ember() }

    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)

      // --- hero text prep
      const title = root.querySelector('[data-hero-title]')
      heroLines = [...title.querySelectorAll('.ln')]
      title.style.visibility = 'visible'
      if (!reduced) { gsap.set(heroLines, { opacity: 0 }); heroLines.forEach((l) => { l.style.fontWeight = 200 }) }
      if (!reduced) gsap.set(root.querySelectorAll('[data-intro]'), { opacity: 0, y: 24 })

      // --- hero scroll-out
      gsap.to('.hero__inner', {
        yPercent: -7, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      })

      // --- statement
      wordFill(root.querySelector('[data-wordfill]'))
      revealLines(root); fadeUps(root); hairs(root)

      // --- noise -> signal (pinned, scrubbed)
      const n = Math.max(BEFORE.length, AFTER.length)
      const A = BEFORE.padEnd(n, ' '), B = AFTER.padEnd(n, ' ')
      const th = Array.from({ length: n }, (_, i) => (i / n) * 0.72 + Math.random() * 0.22)
      const rt = root.querySelector('#resolveText'), pct = root.querySelector('#resolvePct')
      const state = { p: 0 }
      const paint = (p) => {
        let h = ''
        for (let i = 0; i < n; i++) {
          if (p >= th[i] + 0.05) h += B[i] === ' ' ? ' ' : `<span class="c">${esc(B[i])}</span>`
          else if (p >= th[i] - 0.13 && p > 0.001) h += `<span class="g">${GLYPH[(i * 7 + Math.floor(p * 160)) % GLYPH.length]}</span>`
          else h += A[i] === ' ' ? ' ' : `<span class="n">${esc(A[i])}</span>`
        }
        rt.innerHTML = h.trimEnd()
        const noise = 1 - p
        pct.textContent = noise > 0.5 ? 'Before' : 'After'
        pct.classList.toggle('is-hot', p > 0.985)
      }
      paint(reduced ? 1 : 0); if (reduced) state.p = 1
      cleanups.push(miniWave(root.querySelector('#resolveWave'), () => 1 - state.p))
      if (!reduced) ScrollTrigger.create({
        trigger: '#resolve', start: 'top top', end: '+=90%', pin: true, scrub: true, refreshPriority: 5,
        onUpdate: (s) => { state.p = Math.min(1, Math.max(0, (s.progress - 0.06) / 0.82)); paint(state.p) },
      })

      // --- drawing to object: three acts, one per sector
      {
        const cv = root.querySelector('#buildCv'), n = ACTS.length
        const $ = (q) => root.querySelector(q), steps = [...root.querySelectorAll('.build__steps li')]
        let b = null, cur = -1
        try { b = new Build(cv, ACTS.map((x) => x.model)); cleanups.push(() => b.destroy()) } catch (e) { $('#build').classList.add('is-nogl') }
        const label = (i) => {
          if (i === cur) return
          const first = cur < 0; cur = i
          const set = () => { $('#buildTag').textContent = ACTS[i].tag; $('#buildLine').textContent = ACTS[i].line }
          if (first) return set()
          gsap.to('#buildTag, #buildLine', { opacity: 0, duration: 0.16, overwrite: true, onComplete: () => { set(); gsap.fromTo('#buildTag, #buildLine', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' }) } })
        }
        const go = (p) => {
          const v = Math.min(n - 1e-4, Math.max(0, p * n)), i = Math.floor(v), f = v - i
          b?.set(i, f); label(i)
          let s = 0; PHASES.forEach((x, k) => { if (f >= x[1]) s = k })
          steps.forEach((el, k) => { el.classList.toggle('is-on', k === s); el.classList.toggle('is-done', k < s) })
        }
        if (reduced) { if (b) b.still = true; go(0.28) }
        else { go(0); ScrollTrigger.create({ trigger: '#build', start: 'top top', end: () => '+=' + innerHeight * n * 0.8, pin: true, scrub: true, refreshPriority: 5, onUpdate: (s) => go(s.progress) }) }
      }

      // --- work: GL planes + horizontal scroll
      const planes = []
      if (GL.ok) root.querySelectorAll('.wcard .media').forEach((el) => planes.push(addPlane(el, el.dataset.src)))
      ScrollTrigger.create({ trigger: '#hwork', start: 'top 75%', once: true, onEnter: () => planes.forEach((p, i) => p?.show(i * 0.12, 1.4)) })

      const mm = gsap.matchMedia()
      if (!reduced) mm.add('(min-width: 901px)', () => {
        const track = root.querySelector('#hworkTrack'), bar = root.querySelector('#hworkBar'), now = root.querySelector('#hworkNow')
        const feat = work.slice(0, 5)
        const setNow = (p) => {
          const i = Math.min(feat.length - 1, Math.round(p * feat.length))
          now.innerHTML = i >= feat.length ? '<b>All work</b>' : `<b>${feat[i].title}</b>, ${feat[i].client}`
        }
        setNow(0)
        const dist = () => Math.max(0, track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft))
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: {
            trigger: '#hwork', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, refreshPriority: 5,
            onUpdate: (s) => { bar.style.transform = `scaleX(${s.progress})`; setNow(s.progress * (feat.length / (feat.length + 0.6))) },
          },
        })
      })

      // --- reel expand
      const frame = root.querySelector('#reelFrame'), vid = root.querySelector('#reelVideo'), btn = root.querySelector('#reelBtn')
      let held = reduced
      if (reduced) { gsap.set(frame, { clipPath: 'none' }); gsap.set('#reelTitle', { opacity: 1 }) }
      else gsap.timeline({ scrollTrigger: { trigger: '#reel', start: 'top top', end: '+=80%', pin: true, scrub: 0.7, refreshPriority: 5 } })
        .fromTo(frame, { clipPath: 'inset(24% 32% 24% 32%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 }, 0)
        .fromTo(vid, { scale: 1.3 }, { scale: 1, ease: 'none', duration: 1 }, 0)
        .fromTo('#reelTitle', { opacity: 0, y: 60 }, { opacity: 1, y: 0, ease: 'power2.out', duration: 0.5 }, 0.5)
      ScrollTrigger.create({
        trigger: '#reel', start: 'top 80%', end: 'bottom 10%',
        onToggle: (s) => { s.isActive && !held ? vid.play().catch(() => {}) : vid.pause() },
      })
      const lab = () => { btn.textContent = held ? 'Play' : 'Pause' }; lab()
      btn.addEventListener('click', () => { held = !held; held ? vid.pause() : vid.play().catch(() => {}); lab() })

      // --- services: cursor-follow video preview
      if (!matchMedia('(hover: none)').matches) {
        const prev = root.querySelector('#svcPreview'), pv = prev.querySelector('video'), list = root.querySelector('#svcList')
        const xTo = gsap.quickTo(prev, 'x', { duration: 0.7, ease: 'power3' }), yTo = gsap.quickTo(prev, 'y', { duration: 0.7, ease: 'power3' })
        gsap.set(prev, { opacity: 0, scale: 0.7, xPercent: -50, yPercent: -50 })
        list.addEventListener('pointermove', (e) => { xTo(e.clientX + 30); yTo(e.clientY) })
        root.querySelectorAll('.svc-row').forEach((row) => {
          row.addEventListener('pointerenter', () => {
            if (pv.dataset.src !== row.dataset.preview) { pv.dataset.src = row.dataset.preview; pv.src = row.dataset.preview }
            pv.play().catch(() => {})
            gsap.to(prev, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' })
          })
          row.addEventListener('pointerleave', () => gsap.to(prev, { opacity: 0, scale: 0.7, duration: 0.45, ease: 'power3.in', overwrite: 'auto' }))
        })
      }


      // --- CTA
      const ct = root.querySelector('[data-cta-title]')
      SplitText.create(ct, {
        type: 'lines', mask: 'lines', autoSplit: true, aria: 'none',
        onSplit(self) {
          gsap.set(self.lines, { yPercent: 110 })
          return gsap.to(self.lines, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: ct, start: 'top 85%', once: true } })
        },
      })
      cleanups.push(magnetic(root))
    }, root)

    return {
      intro() {
        introDone = true
        const tl = gsap.timeline()
        // the sentence gains weight, line by line
        const W = [200, 400, 900]
        heroLines.forEach((l, i) => {
          const o = { w: 200 }
          tl.to(l, { opacity: 1, duration: 0.25, ease: 'none' }, 0.1 + i * 0.16)
          if (i) tl.to(o, { w: W[i], duration: 1.1, ease: 'expo.inOut', onUpdate: () => { l.style.fontWeight = Math.round(o.w) } }, 0.2 + i * 0.16)
        })
        tl.to(root.querySelectorAll('[data-intro]'), { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.3)
        if (ridge) {
          gsap.to(ridge.u.uNoise, { value: 0, duration: 2.4, ease: 'power2.inOut', delay: 0.2 })
          gsap.to(ridge.u.uClarity, { value: 1, duration: 2.6, ease: 'power2.inOut', delay: 0.2 })
        }
        return tl
      },
      destroy() { ctx.revert(); cleanups.forEach((f) => f()) },
    }
  },
}
