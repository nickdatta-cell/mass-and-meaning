import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export const scroll = { y: 0, vel: 0, lenis: null, reduce: false }

export function initScroll({ reduce }) {
  scroll.reduce = reduce
  if (!reduce) {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.35, anchors: false })
    scroll.lenis = lenis
    lenis.on('scroll', (e) => {
      scroll.y = e.scroll
      scroll.vel = e.velocity
      ScrollTrigger.update()
    })
    gsap.ticker.add((t) => lenis.raf(t * 1000))
    gsap.ticker.lagSmoothing(0)
  } else {
    addEventListener('scroll', () => { scroll.y = scrollY }, { passive: true })
  }
}

export const stopScroll = () => scroll.lenis?.stop()
export const startScroll = () => scroll.lenis?.start()

export function scrollToTop() {
  if (scroll.lenis) scroll.lenis.scrollTo(0, { immediate: true, force: true })
  scrollTo(0, 0)
  scroll.y = 0
}

export function scrollToEl(target, opts = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return
  if (scroll.lenis) scroll.lenis.scrollTo(el, { offset: -80, duration: 1.4, ...opts })
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
