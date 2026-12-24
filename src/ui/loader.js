import gsap from 'gsap'
import { foldClip } from './folds.js'

/** Cover shown only until the first screen is ready. The mark holds still; the sheet lifts away. */
export function runLoader(ready) {
  const root = document.getElementById('loader')
  if (!root) return Promise.resolve()
  const s = root.firstElementChild
  foldClip(s)
  const cap = new Promise((r) => setTimeout(r, 1800))       // never hold the page for slow assets
  return new Promise((resolve) => {
    Promise.all([Promise.race([ready, cap]), new Promise((r) => setTimeout(r, 380))]).then(() => {
      resolve()
      gsap.to(s, { yPercent: -102, duration: 0.95, ease: 'expo.inOut', onComplete: () => root.remove() })
    })
  })
}
