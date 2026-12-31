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
    SplitText.create(el, { type: 'lines', wordDelimiter: { delimiter: / /, replaceWith: ' ' }, reduceWhiteSpace: false, mask: 'lines', linesClass: 'ln', autoSplit: true, aria: 'none', onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }) })
  })
  root.querySelectorAll('[data-in]').forEach((el) => { if (!reduced()) gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', delay: +el.dataset.in || 0, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }) })
}
/** [data-read]: a statement fills in word by word as you scroll through it. */
export function read(root) {
  root.querySelectorAll('[data-read]').forEach((el) => {
    if (reduced()) return
    const s = SplitText.create(el, { type: 'words', wordDelimiter: { delimiter: / /, replaceWith: ' ' }, reduceWhiteSpace: false, aria: 'none' }), w = s.words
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
// Where lines may break. Our name, a number with its unit and the heavy part of a headline stay together;
// no new sentence starts with one word at the end of a line, and no line ends on a small word or a last word on its own.
const N = '\u00a0', SMALL = 'a|an|the|I|we|of|to|in|on|at|by|as|is|it|or|and|if|no|for|your|our|how|what|you\u2019re|we\u2019re|it\u2019s'
export function tidyText(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode)
  for (const n of L) {
    const e = n.parentElement; if (!e || e.closest('script,style,svg,textarea,.vh')) continue
    let t = n.nodeValue; if (t.trim().length < 6) continue
    t = t.replace(/Mass (&|and) Meaning/g, `Mass${N}$1${N}Meaning`).replace(/(\d+) (%|mm|weeks?|days?|seconds?|minutes?|people|years?|pages?|percent)\b/g, `$1${N}$2`)
      .replace(/([.?!:]) (\S{1,10}) (?=\S)/g, `$1 $2${N}`)
    const head = e.closest('h1,h2,h3,.mm')
    if (head && t.length < 70) t = t.replace(new RegExp(`(?<=^|\\s)(${SMALL}) (?=\\S)`, 'gi'), `$1${N}`)
    // the last word takes the one before it along
    if (e.lastChild === n && t.trim().length > 26) t = t.replace(/ (\S{1,11})(\s*)$/, `${N}$1$2`)
    if (t !== n.nodeValue) n.nodeValue = t
  }
  // glue that makes a headline too wide for its box comes off again
  const fit = () => { root.querySelectorAll('h1,h2,h3,p').forEach((h) => { if (!h.clientWidth || h.scrollWidth <= h.clientWidth + 2) return; const t = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); while (t.nextNode()) t.currentNode.nodeValue = t.currentNode.nodeValue.replace(/(?<!Mass|&)\u00a0/g, ' ') }) }
  fit(); document.fonts?.ready.then(fit)
}

/** Mass and meaning: a sentence is light, the part that matters is heavy. `hit` is that part, word for word. */
export const mm = (text, hit) => { const i = hit ? text.indexOf(hit) : -1; if (i < 0) return text; const e = i + hit.length, end = /[.?!]/.test(text[e] || '') ? e + 1 : e; return `${text.slice(0, i)}<strong>${text.slice(i, end)}</strong>${text.slice(end)}` }
