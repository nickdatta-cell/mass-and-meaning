import gsap from 'gsap'
import { initInk } from './ink.js'
import { stack } from './stack.js'
import { navigate } from '../router.js'
import { scroll, stopScroll, startScroll } from '../scroll.js'
let open = false
export function initNav() {
  const root = document.documentElement, burger = document.getElementById('burger'), menu = document.getElementById('menu'), pile = stack(menu)
  let lastY = 0; initInk()
  gsap.ticker.add(() => { const y = scroll.y; root.classList.toggle('scrolled', y > 120); if (Math.abs(y - lastY) > 6) { root.classList.toggle('nav-off', y > lastY && y > 300 && !open); lastY = y } })
  menu.inert = true
  const show = gsap.timeline({ paused: true }).set(menu, { visibility: 'visible' }).fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.5, ease: 'expo.inOut' })
  show.eventCallback('onReverseComplete', () => { gsap.set(menu, { visibility: 'hidden' }); pile.stop() })
  const toggle = (f) => {
    open = f ?? !open; burger.setAttribute('aria-expanded', open); burger.textContent = open ? 'Close' : 'Menu'
    menu.inert = !open; document.getElementById('view').inert = open; root.classList.toggle('menu-open', open)
    if (open) { stopScroll(); show.timeScale(1).play(); pile.drop() } else { startScroll(); show.timeScale(1.3).reverse() }
  }
  burger.addEventListener('click', () => toggle())
  // a tap gets an answer first, then the page goes; heard before anyone else, and passed on when the block has landed
  addEventListener('click', (e) => { const a = e.target.closest?.('.menu a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || root.classList.contains('reduce')) return; e.preventDefault(); e.stopPropagation(); if (menu.inert) return; menu.inert = true; pile.choose(a); setTimeout(() => { toggle(false); navigate(a.getAttribute('href')) }, 330) }, true)
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false) })
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { toggle(false); burger.focus() } })
}
export function setActiveNav(path) {
  document.querySelectorAll('.nav__links a,.menu a').forEach((a) => { const on = path.startsWith(a.getAttribute('href')); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') })
}
