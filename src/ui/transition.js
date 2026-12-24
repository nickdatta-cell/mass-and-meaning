import gsap from 'gsap'
import { foldClip } from './folds.js'
const curtain = () => document.getElementById('curtain')

/** A folded sheet of Ember crosses the screen between pages. */
export function curtainOut(text) {
  const c = curtain(), s = c.firstElementChild, l = s.firstElementChild
  l.textContent = text
  c.style.visibility = 'visible'; c.style.pointerEvents = 'all'
  foldClip(s)
  gsap.set(s, { yPercent: 102 }); gsap.set(l, { opacity: 0 })
  return gsap.timeline()
    .to(s, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' })
    .to(l, { opacity: 1, duration: 0.2 }, 0.36)
}
export function curtainIn() {
  const c = curtain(), s = c.firstElementChild
  return gsap.timeline({ onComplete: () => { c.style.visibility = 'hidden'; c.style.pointerEvents = 'none' } })
    .to(s, { yPercent: -102, duration: 0.72, ease: 'expo.inOut' }, 0.05)
}
