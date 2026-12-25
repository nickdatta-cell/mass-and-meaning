import gsap from 'gsap'
import { edge } from './folds.js'
export function runLoader(ready) {
  const r = document.getElementById('loader'); if (!r) return Promise.resolve()
  // only on the first page of a visit
  if (document.documentElement.classList.contains('seen')) { r.remove(); return Promise.resolve() } try { sessionStorage.setItem('mm-in', 1) } catch (_) {}
  const cap = new Promise((s) => setTimeout(s, 2600))
  return Promise.race([ready, cap]).then(() => new Promise((s) => {
    r.style.clipPath = edge(innerWidth, 0, 4, true)
    gsap.to(r.querySelector('svg'), { opacity: 0, duration: 0.25 })
    gsap.to(r, { opacity: 0, duration: 0.45, delay: 0.1, ease: 'power2.inOut', onStart: s, onComplete: () => r.remove() })
  }))
}
