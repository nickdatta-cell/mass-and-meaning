import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
export const reduced = () => document.documentElement.classList.contains('reduce')
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lerp = (a, b, t) => a + (b - a) * t

/** Progress of an element through the page, called on scroll: 0 when `start` is reached, 1 at `end`. */
export const track = (el, fn, { start = 'top top', end = 'bottom bottom', scrub = true } = {}) =>
  ScrollTrigger.create({ trigger: el, start, end, scrub, onUpdate: (s) => fn(s.progress, s), onRefresh: (s) => fn(s.progress, s) })

/** [data-up]: lines rise out of a mask when they arrive. */
export function rise(root) {
  root.querySelectorAll('[data-up]').forEach((el) => {
    if (reduced()) return
    SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, aria: 'none', onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) })
  })
  root.querySelectorAll('[data-in]').forEach((el) => { if (!reduced()) gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', delay: +el.dataset.in || 0, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }) })
}
/** [data-read]: a statement fills in word by word as you scroll through it. */
export function read(root) {
  root.querySelectorAll('[data-read]').forEach((el) => {
    if (reduced()) return
    const s = SplitText.create(el, { type: 'words', aria: 'none' }), w = s.words
    w.forEach((x) => { x.style.opacity = 0.16 })
    track(el, (p) => { const k = p * (w.length + 5); w.forEach((x, i) => { x.style.opacity = 0.16 + 0.84 * clamp((k - i) / 5) }) }, { start: 'top 78%', end: 'bottom 52%' })
  })
}
/** Scales one line of type so it fills its box exactly. */
export function fit(root) {
  const els = [...root.querySelectorAll('[data-fit]')]
  const go = () => els.forEach((el) => { const max = +el.dataset.fit || 9999, box = el.parentElement, cs = getComputedStyle(box), w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (!w) return; el.style.fontSize = '100px'; const r = w / el.scrollWidth; el.style.fontSize = Math.min(100 * r * 0.995, max, innerHeight * 0.62) + 'px' })
  go(); document.fonts?.ready.then(go); addEventListener('resize', go); return () => removeEventListener('resize', go)
}
/** The header takes the color the section beneath it asks for. */
export function navTone() {
  let last = ''
  const f = () => {
    let t = 'light'
    for (const s of document.querySelectorAll('#view [data-tone]')) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40 && r.height) t = s.dataset.tone }
    if (t !== last) document.documentElement.dataset.tone = last = t
  }
  let n = 0; const tick = () => { if (n++ % 4 === 0) f() }
  gsap.ticker.add(tick); f(); return () => gsap.ticker.remove(tick)
}
export function tidyText(root) {   // no single word left alone on a last line
  root.querySelectorAll('h2,h3,p').forEach((p) => { if (p.children.length || p.textContent.length < 30) return; p.textContent = p.textContent.replace(/\s+(\S{1,12})\s*$/, '\u00a0$1') })
}
