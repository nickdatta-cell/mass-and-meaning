import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { scroll } from '../scroll.js'

gsap.registerPlugin(ScrollTrigger, SplitText)
const reduced = () => document.documentElement.classList.contains('reduce')

/** Scroll-triggered masked line reveals for [data-lines] */
export function revealLines(root) {
  root.querySelectorAll('[data-lines]').forEach((el) => {
    if (el.closest('[data-no-auto]')) return
    el.style.visibility = 'visible'
    if (reduced()) return
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true, aria: 'none',
      onSplit(self) {
        gsap.set(self.lines, { yPercent: 112 })
        return gsap.to(self.lines, {
          yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.08,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      },
    })
  })
}

/** Fade-up for [data-fade] */
export function fadeUps(root) {
  const els = [...root.querySelectorAll('[data-fade]')]
  if (reduced()) { els.forEach((e) => { e.style.opacity = 1 }); return }
  els.forEach((el) => {
    const d = parseFloat(el.dataset.fade) || 0
    gsap.fromTo(el, { y: 44, opacity: 0 }, {
      y: 0, opacity: 1, duration: 1.2, delay: d, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    })
  })
}

/** Hairlines draw in */
export function hairs(root) {
  if (reduced()) return
  root.querySelectorAll('.hair').forEach((h) => {
    gsap.fromTo(h, { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 94%', once: true } })
  })
}

/** Word-by-word scrubbed fill */
export function wordFill(el, { start = 'top 78%', end = 'bottom 48%' } = {}) {
  const split = SplitText.create(el, { type: 'words', aria: 'none' })
  if (reduced()) return split
  gsap.set(split.words, { opacity: 0.2 })
  gsap.to(split.words, {
    opacity: 1, ease: 'none', stagger: 0.5,
    scrollTrigger: { trigger: el, start, end, scrub: 0.6 },
  })
  return split
}

/** Parallax for [data-parallax] */
export function parallax(root) {
  if (reduced()) return
  root.querySelectorAll('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax) || 80
    gsap.fromTo(el, { y: -amt / 2 }, {
      y: amt / 2, ease: 'none',
      scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
    })
  })
}

/** Velocity-aware marquee. Returns cleanup. */
export function marquee(el, { speed = 60, dir = -1, skew = true } = {}) {
  const track = el.querySelector('.marquee__track')
  if (!track) return () => {}
  const clone = track.cloneNode(true); clone.setAttribute('aria-hidden', 'true')
  el.appendChild(clone)
  const tracks = [track, clone]
  let x = 0, w = track.offsetWidth
  const measure = () => { w = track.offsetWidth }
  addEventListener('resize', measure)
  const tick = (_, dtMs) => {
    const dt = Math.min(dtMs, 50) / 1000
    const v = scroll.vel || 0
    const boost = 1 + Math.min(Math.abs(v) * 0.35, 6)
    const flip = v !== 0 && Math.sign(v) === Math.sign(dir) ? -1 : 1
    x += dir * speed * dt * boost * flip
    if (w > 0) { while (x <= -w) x += w; while (x > 0) x -= w }
    tracks.forEach((t) => { t.style.transform = `translate3d(${x}px,0,0)` })
    if (skew) el.style.transform = `skewX(${gsap.utils.clamp(-7, 7, v * -0.3)}deg)`
  }
  if (!reduced()) gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); removeEventListener('resize', measure); clone.remove(); el.style.transform = '' }
}

/** Magnetic hover. Returns cleanup. */
export function magnetic(root) {
  if (matchMedia('(hover: none)').matches || reduced()) return () => {}
  const offs = []
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1,.45)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1,.45)' })
    const mv = (e) => {
      const r = el.getBoundingClientRect()
      xTo((e.clientX - (r.left + r.width / 2)) * 0.28); yTo((e.clientY - (r.top + r.height / 2)) * 0.34)
    }
    const lv = () => { xTo(0); yTo(0) }
    el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv)
    offs.push(() => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', lv) })
  })
  return () => offs.forEach((f) => f())
}

/** Wrap each character in [data-ch] spans; the readable text stays in one piece for assistive tech */
export function charify(el) {
  const text = el.textContent
  el.innerHTML = `<span class="sr">${text}</span><span aria-hidden="true">${text.split(' ').map((w) => `<span style="display:inline-block">${[...w].map((c) => `<span data-ch>${c}</span>`).join('')}</span>`).join(' ')}</span>`
}

/** Letters are light until the pointer comes near, then gain weight. Returns cleanup. */
export function weightPlay(el, { min = 200, max = 900, radius = 340 } = {}) {
  const chars = [...el.querySelectorAll('[data-ch]')]
  if (matchMedia('(hover: none)').matches || reduced()) return () => {}
  const cur = chars.map(() => max), tgt = chars.map(() => max)
  let on = false
  const mv = (e) => {
    on = true
    chars.forEach((c, i) => { const r = c.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)) / radius; tgt[i] = gsap.utils.interpolate(max, min, Math.min(1, d)) })
  }
  const lv = () => { tgt.fill(max) }
  const tick = () => { if (!on) return; let live = false; chars.forEach((c, i) => { const d = tgt[i] - cur[i]; if (Math.abs(d) > 1) { cur[i] += d * 0.14; c.style.fontWeight = Math.round(cur[i]); live = true } }); if (!live) on = tgt.some((x) => x !== max) }
  el.addEventListener('pointermove', mv); el.addEventListener('pointerleave', lv)
  gsap.ticker.add(tick)
  return () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerleave', lv); gsap.ticker.remove(tick) }
}

/** Section theme switching on scroll */
export function bindThemes(root, setTheme) {
  const secs = [...root.querySelectorAll('[data-theme]')]
  secs.forEach((s) => {
    ScrollTrigger.create({
      trigger: s, start: 'top 52%', end: 'bottom 52%', refreshPriority: 0,
      onToggle: (self) => { if (self.isActive) setTheme(s.dataset.theme) },
    })
  })
  if (secs[0]) setTheme(secs[0].dataset.theme)
}

/** Count-up */
export function countUp(el, to, { duration = 1.6, pad = 2 } = {}) {
  const o = { v: 0 }
  gsap.to(o, {
    v: to, duration, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(pad, '0') },
  })
}

/** Typesetting: glue the last two words of text blocks so no line ends on a lone word, in every browser. */
export function tidyText(root) {
  root.querySelectorAll('p,li,.lead,h2,h3,h4').forEach((el) => {
    if (el.children.length) return
    const t = el.textContent
    if (!t || t.trim().split(/\s+/).length < 4) return
    el.textContent = t.replace(/\s+(\S+)\s*$/, '\u00a0$1')
  })
}
