import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { GL, addRidge, downloadPNG } from '../gl/index.js'
import { revealLines, fadeUps, hairs, magnetic, bindThemes, wordFill } from '../ui/fx.js'
import { scrollToEl } from '../scroll.js'
import { store, CHAPTERS } from '../lab/store.js'
import { shortlist } from '../lab/shortlist.js'
import { noiseTest } from '../lab/noiseTest.js'
import { signalCheck } from '../lab/signalCheck.js'
import { boothTest } from '../lab/boothTest.js'
import { skimCost } from '../lab/skimCost.js'
import { onePager } from '../lab/onePager.js'
import { glossary } from '../lab/glossary.js'

const arrow = '<span class="btn__a">\u2192</span>'
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const chapters = [
  { id: 'shortlist', mod: shortlist, day: 'Monday', title: 'The shortlist', theme: 'dark',
    story: 'First, sit in the buyer\u2019s chair. A prime is building a supplier list and the capture manager has about three seconds per company. You are about to find out what that feels like.',
    principle: 'Specific beats impressive.', mission: 'Skim six suppliers. Call two.' },
  { id: 'noise', mod: noiseTest, day: 'Tuesday', title: 'The words', theme: 'ember',
    story: 'One of those six was Northgate, and you probably did not call it. Its headline could be about any company in the category. Fix it.',
    principle: 'If a sentence could be about anyone, it is about no one.', mission: 'Rewrite Northgate\u2019s headline until it scores under 15% filler.' },
  { id: 'check', mod: signalCheck, day: 'Wednesday', title: 'The audiences', theme: 'deep',
    story: 'Words are one problem. Who can actually find Northgate? Buyers, but also the engineers it wants to hire, the investors it wants to meet, and the people who write about it.',
    principle: 'Four audiences. One company. Four different questions.', mission: 'Score a company across all four audiences. Yours, or Northgate.' },
  { id: 'booth', mod: boothTest, day: 'Thursday morning', title: 'The aisle', theme: 'steel',
    story: 'The prime will walk the floor at the next trade show. Northgate\u2019s banner repeats the website. Nobody reads a website from thirty feet away.',
    principle: 'A banner is read in a glance, from a distance.', mission: 'Get the banner under eight words and readable from forty feet.' },
  { id: 'skim', mod: skimCost, day: 'Thursday night', title: 'The price', theme: 'dark',
    story: 'The board asks what all this is worth. Do not guess. Put your own numbers in and look at the arithmetic.',
    principle: 'Visibility has arithmetic.', mission: 'Change any slider. See what one extra point is worth.' },
  { id: 'pager', mod: onePager, day: 'Friday morning', title: 'The document', theme: 'bone',
    story: 'The capture manager asks for a capability statement by noon. Northgate has a draft. It is not good. Build the one you wish you had sent.',
    principle: 'Make it easy to say yes.', mission: 'Fix the draft until all four checks pass.' },
]

export default {
  title: 'Studio exercises',
  description: 'Studio exercises: a week at a fictional defense supplier. Six interactive chapters on getting understood, with a field guide to defense procurement vocabulary.',

  render() {
    return /* html */ `
    <section class="lhero" data-theme="dark" id="lhero">
      <div class="lhero__inner">
        <p class="mono mute" data-intro>Studio exercises</p>
        <h1 class="display t-1 lhero__title" data-wide>Six exercises in being understood</h1>
        <div class="lhero__row">
          <p class="lead" data-intro>A week at a company nobody has heard of. Six chapters, six challenges, one deadline. Learn how defense gets understood by playing it, not by reading about it.</p>
          <div class="lhero__cta" data-intro>
            <a class="btn btn--solid" href="#story"><span class="btn__t">Begin the week</span>${arrow}</a>
            <span class="mono mute" id="lheroProg"></span>
          </div>
        </div>
      </div>
    </section>

    <section class="stmt sec" id="story" data-theme="bone">
      <div class="wrap">
        <p class="mono stmt__tag" data-fade>Monday, 8:00</p>
        <p class="stmt__text" data-wordfill>Northgate Optics makes night-vision modules in a small plant in Ohio. They are very good. On Friday a prime will build a shortlist of suppliers for a ten-million-dollar program. Nobody there has heard of Northgate. You have been hired to change that. You have five days. This is that week.</p>
        <p class="mono mute story__note" data-fade>Northgate is fictional and the setting is defense. The lessons apply to any company with a hard story to tell.</p>
      </div>
    </section>

    ${chapters.map((c, i) => `
    <section class="chap" id="ch-${c.id}" data-theme="${c.theme}" data-chap="${c.id}">
      <div class="chap__head">
        <span class="chap__num display" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
        <div>
          <p class="mono mute chap__day">${c.day} \u00b7 Chapter ${i + 1} of ${chapters.length}</p>
          <h2 class="display t-1 chap__title" data-lines>${c.title}.</h2>
        </div>
      </div>
      <div class="chap__brief">
        <p class="lead chap__story" data-lines>${c.story}</p>
        <div class="chap__box">
          <p class="mono red">The principle</p><p class="chap__principle">${c.principle}</p>
          <p class="mono red">Your mission</p><p class="chap__mission">${c.mission}</p>
        </div>
      </div>
      <div class="chap__tool" id="tool-${c.id}">${c.mod.html()}</div>
      <div class="chap__done" id="done-${c.id}" hidden>
        <span class="chap__tick" aria-hidden="true">\u2713</span>
        <p><b>Chapter ${i + 1} complete.</b> ${i < chapters.length - 1 ? `Next up: ${chapters[i + 1].title.toLowerCase()}.` : 'The shortlist closes at noon.'}</p>
        <a class="btn" href="${i < chapters.length - 1 ? `#ch-${chapters[i + 1].id}` : '#finale'}"><span class="btn__t">${i < chapters.length - 1 ? chapters[i + 1].day : 'See Friday'}</span>${arrow}</a>
      </div>
    </section>`).join('')}

    <section class="fin" id="finale" data-theme="ember">
      <div class="fin__inner" id="finaleBody"></div>
    </section>

    <section class="guide sec" data-theme="dark" id="guide">
      <div class="wrap guide__grid">
        <div class="guide__head">
          <p class="mono mute" data-fade>Field guide</p>
          <h2 class="display t-2" data-lines style="margin-top:18px">The words you will hear.</h2>
          <p class="body" data-fade style="margin-top:22px">Defense procurement has its own vocabulary. Knowing it changes how you write, who you pitch and what you can say. Plain-language definitions, searchable.</p>
        </div>
        <div>${glossary.html()}</div>
      </div>
    </section>

    <section class="tune" data-theme="dark" id="tuner">
      <div class="tune__panel">
        <p class="mono mute">Bonus</p>
        <h2 class="display tune__title">The fold field</h2>
        <p class="body">Loosen the lines or let them settle into folds. Then keep the result as a wallpaper.</p>
        <div class="tune__presets" role="group" aria-label="Presets">
          <button type="button" class="chip" data-p="100,6,0">Loose</button>
          <button type="button" class="chip" data-p="55,55,-30">Tuning</button>
          <button type="button" class="chip" data-p="8,100,0">Folded</button>
        </div>
        <label class="tune__ctl"><span class="tune__row"><span class="mono">Loose</span><output class="mono" id="tNoiseV">20</output></span><input type="range" id="tNoise" min="0" max="100" value="20"></label>
        <label class="tune__ctl"><span class="tune__row"><span class="mono">Folded</span><output class="mono" id="tClarV">100</output></span><input type="range" id="tClar" min="0" max="100" value="100"></label>
        <label class="tune__ctl"><span class="tune__row"><span class="mono">Shift</span><output class="mono" id="tPulseV">0</output></span><input type="range" id="tPulse" min="-100" max="100" value="0"></label>
        <div class="tune__btns"><button type="button" class="btn" id="tDl"><span class="btn__t">Download PNG</span><span class="btn__a">\u2193</span></button><button type="button" class="btn" id="tReset"><span class="btn__t">Reset</span></button></div>
      </div>
    </section>

    <section class="cta cta--short" data-theme="signal">
      <div class="cta__inner">
        <h2 class="display t-1 cta__title" data-lines>Now do it<br>for real.</h2>
        <div class="cta__row">
          <p class="lead cta__lead">Bring your own headline, banner and document. We\u2019ll start with whichever is hardest.</p>
          <a class="btn btn--solid cta__btn" href="/contact" data-link><span class="btn__t">Start a project</span>${arrow}</a>
        </div>
      </div>
    </section>

    <aside class="labhud" id="labhud" aria-label="Your progress">
      <svg class="labhud__ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg" id="hudArc"/></svg>
      <div class="labhud__txt"><b id="hudPct">0%</b><span class="mono">Progress</span></div>
      <nav class="labhud__dots" aria-label="Chapters">${chapters.map((c, i) => `<a href="#ch-${c.id}" class="labhud__dot" data-id="${c.id}" aria-label="Chapter ${i + 1}: ${c.title}" title="${c.title}"><i></i></a>`).join('')}</nav>
    </aside>
    <div class="labtoast" id="labtoast" role="status" aria-live="polite"></div>`
  },

  mount({ root, setTheme }) {
    const cleanups = []
    const $ = (s) => root.querySelector(s)
    const ridge = addRidge()
    if (ridge) { GL.ridgeVisible = true; GL.ridgeScroll = true }
    const ridgeTarget = () => ({ noise: 0.92 - 0.74 * (store.pct / 100), clarity: 0.14 + 0.86 * (store.pct / 100) })
    const applyRidge = (dur = 1.6) => { if (!ridge) return; const t = ridgeTarget(); gsap.to(ridge.u.uNoise, { value: t.noise, duration: dur, ease: 'power2.inOut', overwrite: true }); gsap.to(ridge.u.uClarity, { value: t.clarity, duration: dur, ease: 'power2.inOut', overwrite: true }) }
    if (ridge) { ridge.u.uNoise.value = 1; ridge.u.uClarity.value = 0.12 }

    let finaleInView = false
    const mounted = {}
    const C = 2 * Math.PI * 19

    const ctx = gsap.context(() => {
      bindThemes(root, setTheme)
      gsap.set($('[data-wide]'), { opacity: 0 })
      gsap.set(root.querySelectorAll('[data-intro]'), { opacity: 0, y: 24 })
      revealLines(root); fadeUps(root); hairs(root)
      wordFill($('[data-wordfill]'))

      // ---------- progress ----------
      const toast = $('#labtoast'), arc = $('#hudArc'), pctEl = $('#hudPct')
      arc.style.strokeDasharray = C
      const dots = [...root.querySelectorAll('.labhud__dot')]
      function paintProgress() {
        pctEl.textContent = `${store.pct}%`
        gsap.to(arc, { strokeDashoffset: C * (1 - store.pct / 100), duration: 1.2, ease: 'expo.out' })
        dots.forEach((d) => d.classList.toggle('is-done', !!store.done[d.dataset.id]))
        chapters.forEach((c) => { $('#done-' + c.id).hidden = !store.done[c.id] })
        $('#lheroProg').textContent = store.count ? `${store.count} of ${CHAPTERS.length} chapters complete` : ''
        renderFinale()
      }
      function showToast(txt) {
        toast.textContent = txt
        gsap.killTweensOf(toast)
        gsap.timeline().fromTo(toast, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' }).to(toast, { y: 12, opacity: 0, duration: 0.5, delay: 3 })
      }
      const offStore = store.on((id) => {
        paintProgress(); applyRidge()
        if (id) {
          const n = CHAPTERS.indexOf(id) + 1
          showToast(`Chapter ${n} complete, ${store.pct}% of the week done`)
          const bar = $('#done-' + id); gsap.fromTo(bar, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out' })
        }
      })
      cleanups.push(offStore)

      function renderFinale() {
        const el = $('#finaleBody'), sec = $('#finale')
        const n = store.count, all = n === CHAPTERS.length
        sec.dataset.theme = all ? 'signal' : 'ember'
        if (finaleInView) setTheme(sec.dataset.theme)
        if (!all) {
          const left = chapters.filter((c) => !store.done[c.id])
          el.innerHTML = `
            <p class="mono">Friday, 11:00</p>
            <h2 class="display t-1 fin__title">${n ? 'Friday is coming.' : 'The deadline is Friday.'}</h2>
            <p class="lead fin__lead">${n} of ${CHAPTERS.length} chapters done. The shortlist closes at noon.${n ? '' : ' Start at the top and work down.'}</p>
            <ul class="fin__todo">${left.map((c) => `<li><a class="link" href="#ch-${c.id}">${c.day}: ${c.title}</a></li>`).join('')}</ul>`
        } else {
          const d = store.data
          el.innerHTML = `
            <p class="mono">Friday, 12:00</p>
            <h2 class="display t-mega fin__title">That works.</h2>
            <p class="lead fin__lead">Northgate made the shortlist. Next to its name the capture manager wrote one line: <b>specific, call first.</b></p>
            <div class="fin__card">
              <p class="mono">What you shipped this week</p>
              <ul>
                <li><span class="mono">The headline</span><b>${esc(d.noise?.text)}</b><i class="mono">${esc(d.noise?.score)}% filler</i></li>
                <li><span class="mono">The audiences</span><b>${esc(d.check?.avg)}% visible across four</b><i class="mono">Biggest gap: ${esc(d.check?.gap)}</i></li>
                <li><span class="mono">The banner</span><b>${esc(d.booth?.line)}</b><i class="mono">Readable to ${esc(d.booth?.readFt)} ft</i></li>
                <li><span class="mono">The price</span><b>${esc(d.skim?.cap)} in contracts, ${esc(d.skim?.tal)} in seats</b><i class="mono">Your numbers</i></li>
                <li><span class="mono">The document</span><b>${esc(d.pager?.company)} capability statement</b><i class="mono">All four checks</i></li>
              </ul>
            </div>
            <div class="fin__cta"><a class="btn btn--solid" href="/contact" data-link>Do this for your company ${arrow}</a><button type="button" class="chip" id="finReplay">Replay the week</button></div>`
          el.querySelector('#finReplay')?.addEventListener('click', () => { store.reset(); scrollToEl('#story') })
        }
      }
      ScrollTrigger.create({ trigger: '#finale', start: 'top 60%', end: 'bottom 40%', onToggle: (s) => { finaleInView = s.isActive } })

      // ---------- chapters: lazy mount + active dot ----------
      chapters.forEach((c) => {
        const sec = $('#ch-' + c.id)
        const doMount = () => { if (mounted[c.id]) return; mounted[c.id] = c.mod.mount($('#tool-' + c.id), { complete: (data) => store.complete(c.id, data) }) }
        ScrollTrigger.create({ trigger: sec, start: 'top 170%', once: true, onEnter: doMount })
        ScrollTrigger.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: (s) => { dots.find((d) => d.dataset.id === c.id)?.classList.toggle('is-active', s.isActive) } })
        // parallax number
        gsap.fromTo(sec.querySelector('.chap__num'), { yPercent: 20 }, { yPercent: -20, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      // HUD only while inside the journey
      ScrollTrigger.create({ trigger: '#story', start: 'top 80%', endTrigger: '#guide', end: 'top 70%', onToggle: (s) => $('#labhud').classList.toggle('is-on', s.isActive) })

      // ---------- field guide ----------
      mounted.guide = glossary.mount($('#guide'))

      // ---------- ridge: hero (scrolls away) and bonus tuner (fixed) ----------
      let heroOn = true, tunerOn = false
      const syncRidge = () => { if (!ridge) return; GL.ridgeScroll = !tunerOn; GL.ridgeVisible = heroOn || tunerOn }
      ScrollTrigger.create({ trigger: '#lhero', start: 'top top', end: 'bottom top', onToggle: (s) => { heroOn = s.isActive; syncRidge() } })
      if (ridge) {
        const n = $('#tNoise'), c = $('#tClar'), p = $('#tPulse')
        const apply = () => {
          ridge.u.uNoise.value = n.value / 100; ridge.u.uClarity.value = c.value / 100; ridge.u.uPulse.value = p.value / 100
          $('#tNoiseV').textContent = n.value; $('#tClarV').textContent = c.value; $('#tPulseV').textContent = p.value
        }
        ;[n, c, p].forEach((el) => el.addEventListener('input', apply))
        $('#tReset').addEventListener('click', () => { n.value = 20; c.value = 100; p.value = 0; apply() })
        root.querySelectorAll('.tune__presets .chip').forEach((b) => b.addEventListener('click', () => { const [a, bb, cc] = b.dataset.p.split(',').map(Number); n.value = a; c.value = bb; p.value = cc; apply() }))
        $('#tDl').addEventListener('click', () => downloadPNG())
        ScrollTrigger.create({ trigger: '#tuner', start: 'top 30%', end: 'bottom 70%', onToggle: (s) => { tunerOn = s.isActive; syncRidge(); if (s.isActive) apply(); else { ridge.u.uPulse.value = 0; applyRidge(0.6) } } })
      } else { $('#tuner').style.display = 'none' }

      paintProgress()
      cleanups.push(magnetic(root))
    }, root)

    return {
      intro() {
        const t = $('[data-wide]'); gsap.set(t, { opacity: 1 })
        const sp = SplitText.create(t, { type: 'lines', mask: 'lines', aria: 'none' })
        gsap.from(sp.lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12 })
        gsap.to(root.querySelectorAll('[data-intro]'), { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 0.5 })
        if (ridge) {
          gsap.to(ridge.u.uNoise, { value: ridgeTarget().noise, duration: 3.2, ease: 'power2.inOut', delay: 0.2 })
          gsap.to(ridge.u.uClarity, { value: ridgeTarget().clarity, duration: 3, ease: 'power2.inOut', delay: 0.2 })
        }
      },
      destroy() { ctx.revert(); Object.values(mounted).forEach((f) => typeof f === 'function' && f()); cleanups.forEach((f) => f()); GL.ridgeVisible = null; GL.ridgeScroll = true },
    }
  },
}
