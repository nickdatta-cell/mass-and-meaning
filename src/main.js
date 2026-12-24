import './styles/base.css'
import './styles/pages.css'
import './styles/brand.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
gsap.registerPlugin(ScrollTrigger, SplitText)

import { initScroll } from './scroll.js'
import { initGL, GL } from './gl/index.js'
import { preloadTextures } from './gl/plane.js'
import { initNav } from './ui/nav.js'
import { runLoader } from './ui/loader.js'
import { startRouter } from './router.js'
import { work } from './data/content.js'

function revealNav() {
  const nav = document.getElementById('nav')
  nav.style.transition = 'none'                       // CSS transition and GSAP must not fight over transform
  gsap.fromTo(nav, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay: 0.1, clearProps: 'transform,opacity', onComplete: () => { nav.style.transition = '' } })
  document.documentElement.classList.remove('booting')
}

async function boot() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.documentElement.classList.toggle('reduce', reduce)
  initScroll({ reduce })
  const glOk = initGL(document.getElementById('gl'))
  initNav()

  const ready = Promise.all([
    document.fonts.ready,
    glOk ? preloadTextures(work.slice(0, 5).map((w) => w.cover)) : Promise.resolve(),
  ])
  const apiPromise = startRouter()
  const loader = document.getElementById('loader')
  if (reduce) { loader?.remove(); document.documentElement.classList.remove('booting'); (await apiPromise)?.intro?.(); return }
  await runLoader(ready)
  const api = await apiPromise
  revealNav()
  api?.intro?.()
}
boot()
if (import.meta.env.DEV) { window.__gsap = gsap; window.__GL = GL }
