// The way back up: a square like the logo's, in the bottom corner. At the end of the page it opens into a labeled button.
import gsap from 'gsap'
import { scroll } from '../scroll.js'
// places that already use that corner
const BUSY = '.wd.is-live,.rm,.dr,.shw,.ix,.ng'
export function initUp() {
  const b = document.getElementById('up'); let n = 0
  const set = () => {
    const h = innerHeight, y = scrollY, foot = document.querySelector('.foot:not([hidden]) .foot__b'), end = !!foot && foot.getBoundingClientRect().top < h - 24
    const busy = !end && [...document.querySelectorAll(BUSY)].some((e) => { const r = e.getBoundingClientRect(); return r.top < h && r.bottom > h - 90 }), on = y > h * 0.8 && !busy
    b.classList.toggle('is-on', on); b.classList.toggle('is-end', on && end); b.tabIndex = on ? 0 : -1
  }
  gsap.ticker.add(() => { if (n++ % 8 === 0) set() })
  b.addEventListener('click', () => { scroll.lenis ? scroll.lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0 }); document.getElementById('view').focus({ preventScroll: true }) })
}
