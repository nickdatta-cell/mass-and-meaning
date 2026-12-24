import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { work, services, industries } from '../data/content.js'
import { heroFilm } from '../ui/film.js'
import { Pleat } from '../ui/pleat.js'
import { scroll } from '../scroll.js'
import { rise, read, fit, track, reduced, clamp, ease, lerp } from '../ui/fx.js'
import { live as scene3d } from '../ui/live.js'
import { clientsHTML } from '../ui/clients.js'
import { edge } from '../ui/folds.js'
import { navigate } from '../router.js'

const picks = ['m-pact', 'artemis', 'dunkirk', 'weapon-hunter'].map((s) => work.find((w) => w.slug === s))
const STEPS = ['One sheet.', 'Two cuts.', 'Three folds.', 'One idea with weight.']
const HARD = ['a radar the size of a shoebox', 'a bank account that waits for you', 'forty pages of test results', 'a machine nobody is allowed to see', 'why the grid needs a battery']
// The mark, in its own units
const BANDS = [0, 32, 64].map((y) => [[0, 24], [32, 0], [64, 24], [96, 0], [128, 24], [128, 48], [96, 24], [64, 48], [32, 24], [0, 48]].map(([a, b]) => [a - 64, b + y - 56]))

export default {
  title: '',
  render() {
    return /* html */ `
    <section class="hero" id="hero" data-tone="dark">
      <div class="hero__stage">
        <h1 class="hero__h" aria-label="Giving weight to ideas."><span aria-hidden="true">Giving weight</span><span aria-hidden="true">to ideas.</span></h1>
        <canvas class="hero__film" id="heroFilm" aria-hidden="true"></canvas>
        <div class="hero__steps" aria-hidden="true">${STEPS.map((s) => `<p>${s}</p>`).join('')}</div>
        <p class="hero__intro">Mass &amp; Meaning is a global design, creative and consultancy agency.</p>
        <p class="hero__cue" aria-hidden="true"><span>Scroll to fold</span></p>
      </div>
    </section>

    <section class="say" data-tone="light">
      <p class="say__p" data-read>You have something that took years to get right. Most people will give it a few seconds. We make those seconds count, with strategy, design, film and products that are easy to see, hold and remember.</p>
    </section>

    <section class="stack" id="work" aria-label="Selected work">
      ${picks.map((w, i) => `<a class="panel" href="/work/${w.slug}" data-link data-tone="light" data-slug="${w.slug}" style="z-index:${i + 1}">
        <canvas aria-hidden="true"></canvas>
        <span class="panel__c">${w.client}</span><span class="panel__t">${w.tags.join(', ')}</span>
        <h2>${w.title}</h2></a>`).join('')}
    </section>
    <section class="more" data-tone="dark"><a href="/work" data-link class="big"><span data-fit="420">All seven projects</span></a>
      <p class="note">Earlier work by people on our team.</p></section>
    ${clientsHTML()}

    <section class="ind" id="industries" data-tone="light" aria-label="Industries">
      <div class="ind__stage">
        <canvas aria-hidden="true"></canvas>
        <div class="ind__mask"><ol class="ind__list">${industries.map((d, i) => `<li><a href="/industries/${d.id}" data-link data-i="${i}">${d.name}<span class="ind__say"> ${d.line}</span></a></li>`).join('')}</ol></div>
        <p class="ind__line" aria-hidden="true"></p>
        <div class="ind__bar"><span aria-hidden="true">${industries.map(() => '<i></i>').join('')}</span><a href="/industries" data-link>See all ${industries.length}</a></div>
      </div>
    </section>

    <section class="do" id="do" data-tone="dark" aria-label="What we do">
      <div class="do__st"><canvas aria-hidden="true"></canvas><h2 class="lab">What we do</h2>
      <ol>${services.map((s, i) => `<li${i ? '' : ' class="is-on"'}><a href="/expertise#${s.id}" data-link><span class="do__n">${s.name}</span><span class="do__q"><i>${s.short}</i></span></a></li>`).join('')}</ol></div>
    </section>

    <section class="ask" data-tone="dark">
      <form id="ask"><label for="askIn" data-up>What are you trying to explain?</label>
        <div class="ask__in"><input id="askIn" name="q" autocomplete="off" maxlength="240"><span id="askPh" aria-hidden="true"></span><button type="submit">Start here</button></div></form>
    </section>`
  },

  mount({ root }) {
    const off = [], films = [], red = reduced(), $ = (q) => root.querySelector(q)
    const phone = innerWidth < 760
    // ---------------------------------------------------------------- the sheet
    const hero = $('#hero'), stage = $('.hero__stage'), lines = [...root.querySelectorAll('.hero__h span')], steps = [...root.querySelectorAll('.hero__steps p')], intro = $('.hero__intro'), cue = $('.hero__cue')
    let zoom = 0, last = null, grow = 0, mark = null
    const film = heroFilm($('#heroFilm'), {
      fit: 'cover', feather: phone ? 0.09 : 0,
      // smaller than the screen it sits low and right, against the edge; once it fills the screen it is centered
      focus: (W, H, w, h) => [w < W ? W - w + (1 - grow) * W * 0.05 : (W - w) / 2, h < H ? (phone ? lerp(H * 0.42, (H - h) / 2, grow) : H - h + (1 - grow) * H * 0.02) : (H - h) / 2],
      scale: (W, H) => (W / H < 1.2 ? clamp((W * 1.3) / (Math.max(W / 16 * 9, H) / 9 * 16), 0.2, 1) * lerp(0.94, 1, grow) : lerp(0.6, 1, grow)),
      after: (ctx, f) => {
        if (zoom <= 0) return true
        // the last frame is the mark seen from 35 degrees above: draw it flat, then walk into it
        const u = f.box.w * (4 / 7.2) / 128, k = ease(0.0, 0.22, zoom), z = Math.pow(ease(0.24, 1, zoom), 2.2), need = (0.75 * f.W / 2 + f.H / 2) / 12
        const s = lerp(u, need * 1.04, z), cx = f.box.x + f.box.w / 2, cy = f.box.y + f.box.h / 2
        const oy = lerp(0, -12 * s, ease(0, 1, z))          // drift to the middle of the center band
        mark = { s, cx, cy: cy + oy }
        if (k < 1) { ctx.globalAlpha = 1 - k; const im = last?.naturalWidth ? last : f.frames[f.n - 1]; if (im) ctx.drawImage(im, f.box.x, f.box.y, f.box.w, f.box.h) }
        ctx.globalAlpha = k; ctx.fillStyle = '#121211'
        BANDS.forEach((b) => { ctx.beginPath(); b.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](cx + x * s, cy + y * s + oy)); ctx.closePath(); ctx.fill() })
        return false
      },
    }); films.push(film)
    film.pick = (x, y) => { if (zoom <= 0 || !mark) return undefined; const X = (x - mark.cx) / mark.s + 64, Y = (y - mark.cy) / mark.s + 56, t = 0.75 * Math.abs((X % 64) - 32); return X >= 0 && X <= 128 && [0, 32, 64].some((b) => Y - b >= t && Y - b <= t + 24) ? 0.006 : null }
    if (!phone) { film.leftOnly = true; film.feather = 0.08; last = new Image(); last.src = '/film/hero/end.webp' }
    const place = (p) => {
      const play = clamp(p / 0.8); zoom = clamp((p - 0.8) / 0.2)
      grow = ease(0, 0.17, p); if (!phone) film.feather = grow < 1 ? 0.08 : 0
      film.f = play * (film.n - 1); film.draw()
      const out = ease(0.03, 0.2, p)
      lines.forEach((l, i) => { l.style.transform = `translate3d(${(i ? 1 : -1) * out * (i ? 190 : 118)}%,0,0)` })
      const o = 1 - ease(0, 0.05, p); intro.style.opacity = cue.style.opacity = o
      const at = [[0.13, 0.24], [0.27, 0.4], [0.43, 0.6], [0.66, 0.8]]
      steps.forEach((s, i) => { const [a, b] = at[i], x = ease(a, a + 0.035, p), y = ease(b, b + 0.03, p); s.style.transform = `translate3d(0,${(1 - x) * 105 - y * 105}%,0)`; s.style.visibility = x > 0 && y < 1 ? 'visible' : 'hidden' })
      hero.dataset.tone = zoom > 0.93 ? 'light' : 'dark'
    }
    if (red) { hero.classList.add('is-still'); film.get(film.n - 1).then(() => { film.f = film.n - 1; film.draw() }) } else { place(0); track(hero, place, { scrub: 0.6 }) }

    // ---------------------------------------------------------------- the work: each sheet folds over the last
    root.querySelectorAll('.panel').forEach((p, i) => {
      const f = new Pleat(p.querySelector('canvas'), { n: phone ? 2 : 4 }), h = p.querySelector('h2'); films.push(f)
      if (red) { f.show(`/work/${p.dataset.slug}.webp`); return }
      f.fold = 1; ScrollTrigger.create({ trigger: p, start: 'top 300%', once: true, onEnter: () => f.show(`/work/${p.dataset.slug}.webp`) })
      const s = SplitText.create(h, { type: 'chars', mask: 'chars', aria: 'none' }); gsap.set(s.chars, { yPercent: 110 })
      const tw = gsap.to(s.chars, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.028, paused: true })
      const slot = p, teeth = phone ? 2 : 4
      // sticky boxes don't move, so read the position from the slot the panel sits in
      const y0 = () => { let t = 0; const g = parseFloat(getComputedStyle(slot).marginBottom) + innerHeight; t = root.querySelector('.stack').getBoundingClientRect().top + scrollY + i * g; return t }
      ScrollTrigger.create({ start: () => y0() - innerHeight, end: () => y0() + innerHeight * 1.6, scrub: 0.4, invalidateOnRefresh: true,
        onUpdate: (st) => {
          const k = st.progress * 2.6, a = clamp(1 - k); f.zoom = 1 + clamp(k / 2.6) * 0.07; f.fold = ease(0.06, 1, a); f.dirty = true; f.draw()
          p.style.clipPath = a > 0.002 ? edge(innerWidth, ease(0, 0.9, a), teeth) : 'none'
          k > 0.62 ? tw.play() : tw.reverse()
        } })
    })

    // ---------------------------------------------------------------- industries: the names scroll, the picture folds between them.
    // On touch it is one screen you swipe sideways, so it never holds up the page.
    const ind = $('#industries'), st = $('.ind__stage'), list = $('.ind__list'), as = [...list.querySelectorAll('a')], line = $('.ind__line'), cv = st.querySelector('canvas'), mask = $('.ind__mask'), bars = [...st.querySelectorAll('.ind__bar i')]
    const swipe = phone || matchMedia('(pointer: coarse)').matches; ind.classList.toggle('is-swipe', swipe)
    const pic = new Pleat(cv, { n: phone ? 2 : 4 }); films.push(pic)
    let cur = -1, rowH = 1, kick = 0, live = false, turn = 0
    const src = (i) => `/img/${industries[i].id}.webp`
    const measure = () => { rowH = as[0].parentElement.offsetHeight }
    const show = (i) => {
      if (i === cur) return; const d = industries[i]; if (cur >= 0 && !swipe) kick = 1; cur = i; bars.forEach((b, k) => b.classList.toggle('is-on', k === i))
      st.style.background = d.bg; st.classList.toggle('on-light', d.tone === 'dark'); ind.dataset.tone = d.tone
      as.forEach((a, k) => { a.classList.toggle('is-on', k === i); a.classList.toggle('is-near', Math.abs(k - i) === 1) })
      line.textContent = d.line; if (!swipe) list.style.transform = `translate3d(0,${-(i + 0.5) * rowH}px,0)`
      pic.show(src(i)); if (i + 1 < industries.length) pic.load(src(i + 1)); if (i + 2 < industries.length) pic.load(src(i + 2))
    }
    // it folds while you move and lies flat when you stop
    const tick = () => { if (!live) return; if (swipe) { pic.set(turn); pic.draw(); return } kick *= 0.9; const v = clamp(Math.abs(scroll.vel || 0) / 60, 0, 0.9), t = Math.max(kick, v); const f = pic.fold + (t - pic.fold) * (t > pic.fold ? 0.35 : 0.085); pic.set(f < 0.006 ? 0 : f); pic.draw() }
    measure(); addEventListener('resize', measure); off.push(() => removeEventListener('resize', measure)); document.fonts?.ready.then(() => { measure(); const c = cur; cur = -1; show(Math.max(0, c)) })
    show(0)
    if (swipe) {
      const slide = () => { const x = mask.scrollLeft / as[0].parentElement.offsetWidth, i = clamp(Math.round(x), 0, industries.length - 1); turn = red ? 0 : ease(0, 1, clamp(Math.abs(x - i) * 2)); if (turn < 0.01) turn = 0; show(i); if (red) pic.draw() }
      mask.addEventListener('scroll', slide, { passive: true })
    }
    if (!red) {
      gsap.ticker.add(tick); off.push(() => gsap.ticker.remove(tick))
      ScrollTrigger.create({ trigger: ind, start: 'top bottom', end: 'bottom top', onToggle: (s) => { live = s.isActive } })
      if (!swipe) track(ind, (p) => show(Math.min(industries.length - 1, Math.floor(p * industries.length))), { scrub: true })
      if (!swipe) st.addEventListener('focusin', (e) => { const i = e.target.dataset?.i; if (i != null) show(+i) })
    } else if (!swipe) { ind.classList.add('is-still'); as.forEach((a) => { a.addEventListener('pointerenter', () => show(+a.dataset.i)); a.addEventListener('focus', () => show(+a.dataset.i)) }) }

    // ---------------------------------------------------------------- what we do: the same pieces build four different things
    const doo = $('#do'), dc = doo.querySelector('canvas'), li = [...doo.querySelectorAll('li')]; let at = 0
    const lv = scene3d(dc, async () => { const { Pieces } = await import('../three/pieces.js'); const p = new Pieces(dc, { shapes: ['field', 'mark', 'screen', 'globe'], n: phone ? 760 : 1500, bias: phone ? [0, 0.12] : [0.2, 0], zoom: phone ? 0.84 : 1 }); p.to = red ? 1 : at; p.t = p.to; return p }); off.push(() => lv.destroy())
    if (!red) {
      track(doo, (p) => { const x = p * 3.999, i = Math.floor(x), f = x - i; at = i + ease(0.62, 1, f) * (i < 3 ? 1 : 0); if (lv.scene) lv.scene.to = at; const on = Math.min(3, Math.round(at)); li.forEach((l, k) => l.classList.toggle('is-on', k === on)) }, { scrub: true })
      const mv = (e) => { if (e.pointerType === 'mouse') lv.scene?.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1) }; doo.addEventListener('pointermove', mv)
    } else doo.classList.add('is-still')

    // ---------------------------------------------------------------- the question
    const form = $('#ask'), input = $('#askIn'), ph = $('#askPh'); let n = 0, timer = 0
    const type = () => {
      const t = HARD[n++ % HARD.length]; let k = 0; clearInterval(timer)
      timer = setInterval(() => { ph.textContent = t.slice(0, ++k); if (k >= t.length) { clearInterval(timer); timer = setTimeout(type, 2200) } }, 38)
    }
    if (red) ph.textContent = HARD[0]; else ScrollTrigger.create({ trigger: form, start: 'top bottom', once: true, onEnter: type })
    const sync = () => { ph.hidden = !!input.value }
    input.addEventListener('input', sync); off.push(() => { clearInterval(timer); clearTimeout(timer) })
    form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (v) try { const d = JSON.parse(sessionStorage.getItem('mm-draft') || '{}'); d.message = v; sessionStorage.setItem('mm-draft', JSON.stringify(d)) } catch (_) {} navigate('/contact') })

    off.push(fit(root)); rise(root); read(root)
    const ready = film.get(red ? film.n - 1 : 0, true).then(() => { setTimeout(() => film.all(6), 60) })
    return {
      ready,
      intro() {
        if (red || scrollY > 40) return
        gsap.from(lines, { yPercent: 118, duration: 1.3, ease: 'expo.out', stagger: 0.1, clearProps: 'transform' })
        gsap.from('#heroFilm', { yPercent: 26, rotate: 9, scale: 0.86, opacity: 0, duration: 1.7, ease: 'expo.out', delay: 0.12, clearProps: 'transform,opacity' })
        gsap.from([intro, cue], { opacity: 0, duration: 0.9, delay: 0.7, clearProps: 'opacity' })
      },
      destroy() { off.forEach((f) => f()); films.forEach((f) => f.destroy()) },
    }
  },
}
