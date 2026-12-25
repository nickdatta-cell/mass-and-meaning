import './styles/site.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
gsap.registerPlugin(ScrollTrigger, SplitText)
import { initScroll } from './scroll.js'
import { initNav } from './ui/nav.js'
import { initUp } from './ui/up.js'
import { runLoader } from './ui/loader.js'
import { startRouter } from './router.js'

async function boot() {
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  root.classList.toggle('reduce', reduce)
  ScrollTrigger.config({ ignoreMobileResize: true })
  initScroll({ reduce }); initUp(); initNav()
  const api = await startRouter()
  if (reduce) document.getElementById('loader')?.remove()
  else await runLoader(Promise.all([document.fonts.ready, api?.ready || 0]))
  root.classList.remove('booting'); api?.intro?.()
}
boot()
