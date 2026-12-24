import { site, nav } from '../data/content.js'
import { charify, weightPlay } from './fx.js'
import { folds } from './folds.js'
import { scroll } from '../scroll.js'

const ext = (href, t) => (href ? `<a href="${href}" target="_blank" rel="noopener">${t}</a>` : '')
export function footerHTML() {
  return /* html */ `
  <footer class="foot" data-theme="dark" id="footer">
    <div class="foot__top">
      <div class="foot__col">
        <p class="foot__blurb">${site.short}</p>
        <p style="margin-top:28px"><a class="btn" href="/contact" data-link><span class="btn__t">Start a project</span></a></p>
      </div>
      <nav class="foot__col" aria-label="Footer"><h2 class="sr">Pages</h2>${nav.map((n) => `<a href="${n.href}" data-link>${n.label}</a>`).join('')}<a href="/contact" data-link>Contact</a></nav>
      <div class="foot__col"><h2 class="sr">More</h2><a href="/lab" data-link>Studio exercises</a><a href="/lab#ch-noise" data-link>Test your message</a>${site.email ? `<a href="mailto:${site.email}">${site.email}</a>` : ''}${ext(site.linkedin, 'LinkedIn')}${ext(site.instagram, 'Instagram')}</div>
    </div>
    <p class="foot__word display" id="footWord">Giving weight to ideas.</p>
    <div class="foot__base"><span>\u00a9 ${new Date().getFullYear()} Mass & Meaning</span><button class="foot__up" id="footUp">Back to top</button></div>
    <div class="foot__folds" aria-hidden="true">${folds({ w: 1440, h: 270, half: 90 })}</div>
  </footer>`
}
export function mountFooter(root) {
  const word = root.querySelector('#footWord')
  let off = () => {}
  if (word) { charify(word); off = weightPlay(word) }
  const up = root.querySelector('#footUp')
  const onUp = () => { if (scroll.lenis) scroll.lenis.scrollTo(0, { duration: 1.4 }); else scrollTo({ top: 0, behavior: 'smooth' }) }
  up?.addEventListener('click', onUp)
  return () => { off(); up?.removeEventListener('click', onUp) }
}
