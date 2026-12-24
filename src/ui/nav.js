import gsap from 'gsap'
import { scroll, stopScroll, startScroll } from '../scroll.js'

let open = false
export function initNav() {
  const nav = document.getElementById('nav'), burger = document.getElementById('burger'), menu = document.getElementById('menu')
  const root = document.documentElement
  let lastY = 0
  gsap.ticker.add(() => {
    if (open) return
    const y = scroll.y
    if (Math.abs(y - lastY) > 4) { nav.classList.toggle('is-hidden', y > lastY && y > 400); lastY = y }
  })

  const foot = document.getElementById('menuFoot')
  if (foot) foot.textContent = 'US, Europe and Asia'
  menu.inert = true
  const links = menu.querySelectorAll('.menu__links span')
  gsap.set(links, { yPercent: 105 })      // start state lives in GSAP so the reveal animates from a known value
  gsap.set(foot, { opacity: 0, y: 14 })
  const tl = gsap.timeline({ paused: true })
    .set(menu, { visibility: 'visible' })
    .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'expo.inOut' })
    .to(links, { yPercent: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out' }, 0.25)
    .to(foot, { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out' }, 0.7)
  tl.eventCallback('onReverseComplete', () => gsap.set(menu, { visibility: 'hidden' }))

  function toggle(force) {
    open = force ?? !open
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
    menu.inert = !open; document.getElementById('view').inert = open
    menu.setAttribute('aria-hidden', !open)
    root.classList.toggle('menu-open', open)
    if (open) { stopScroll(); tl.timeScale(1).play() } else { startScroll(); tl.timeScale(1.4).reverse() }
  }
  burger.addEventListener('click', () => toggle())
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false) })
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { toggle(false); burger.focus() } })
}

export function setActiveNav(path) {
  document.querySelectorAll('.nav__links a').forEach((a) => {
    const href = a.getAttribute('href')
    const on = href === '/' ? path === '/' : path.startsWith(href)
    a.classList.toggle('is-active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
  })
}
