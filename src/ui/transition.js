import gsap from 'gsap'
import { edge } from './folds.js'
// Three folded sheets cross the screen between pages: Oxide, Ink, Ember.
const c = () => document.getElementById('curtain')
const sheets = () => [...c().querySelectorAll('i')]
export function curtainOut() {
  const k = c(), s = sheets(); k.style.visibility = 'visible'; k.style.pointerEvents = 'all'
  s.forEach((x) => { x.style.clipPath = edge(innerWidth, 1, innerWidth < 760 ? 2 : 4, true) })
  gsap.set(s, { yPercent: 100 }); gsap.set(k.querySelector('div'), { opacity: 0, scale: 0.9 })
  return gsap.timeline().to(s, { yPercent: 0, duration: 0.62, ease: 'expo.inOut', stagger: 0.07 }).to(k.querySelector('div'), { opacity: 1, scale: 1, duration: 0.3, ease: 'expo.out' }, 0.5)
}
export function curtainIn() {
  const k = c(), s = sheets().reverse()
  return gsap.timeline({ onComplete: () => { k.style.visibility = 'hidden'; k.style.pointerEvents = 'none' } })
    .to(k.querySelector('div'), { opacity: 0, duration: 0.18 }, 0.05).to(s, { yPercent: -100, duration: 0.7, ease: 'expo.inOut', stagger: 0.06 }, 0.05)
}
