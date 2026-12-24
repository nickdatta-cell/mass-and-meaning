import gsap from 'gsap'
import { initInk } from './ink.js'
import { scroll, stopScroll, startScroll } from '../scroll.js'
let open = false
export function initNav() {
  const root = document.documentElement, burger = document.getElementById('burger'), menu = document.getElementById('menu'), links = menu.querySelectorAll('a span')
  let lastY = 0; initInk()
  gsap.ticker.add(() => { const y = scroll.y; root.classList.toggle('scrolled', y > 120); if (Math.abs(y - lastY) > 6) { root.classList.toggle('nav-off', y > lastY && y > 300 && !open); lastY = y } })
  menu.inert = true; gsap.set(links, { yPercent: 110 })
  const tl = gsap.timeline({ paused: true }).set(menu, { visibility: 'visible' }).fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'expo.inOut' }).to(links, { yPercent: 0, duration: 0.8, stagger: 0.05, ease: 'expo.out' }, 0.3)
  tl.eventCallback('onReverseComplete', () => gsap.set(menu, { visibility: 'hidden' }))
  const toggle = (f) => {
    open = f ?? !open; burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'
    menu.inert = !open; document.getElementById('view').inert = open; root.classList.toggle('menu-open', open)
    if (open) { stopScroll(); tl.timeScale(1).play() } else { startScroll(); tl.timeScale(1.5).reverse() }
  }
  burger.addEventListener('click', () => toggle())
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false) })
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { toggle(false); burger.focus() } })
}
export function setActiveNav(path) {
  document.querySelectorAll('.nav__links a').forEach((a) => { const on = path.startsWith(a.getAttribute('href')); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') })
}
