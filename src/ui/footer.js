import { site, nav } from '../data/content.js'
import { lockup } from './marks.js'
import { folds } from './folds.js'
import { scroll } from '../scroll.js'
const ext = (h, t) => (h ? `<a href="${h}" target="_blank" rel="noopener">${t}</a>` : '')
export function footerHTML() {
  return /* html */ `<footer class="foot" data-tone="light" id="footer">
    <div class="foot__folds" aria-hidden="true">${folds({ w: 1440, h: 420, half: 90, fill: '#FF501E' })}</div>
    <div class="foot__row"><p>A global design, creative and consultancy agency.<br>US, Europe and Asia.</p>
      <nav aria-label="Footer">${nav.map((n) => `<a href="${n.href}" data-link>${n.label}</a>`).join('')}<a href="/contact" data-link>Contact</a></nav>
      <div>${site.email ? `<a href="mailto:${site.email}">${site.email}</a>` : ''}${ext(site.linkedin, 'LinkedIn')}${ext(site.instagram, 'Instagram')}<button type="button" id="footUp">Back to top</button></div></div>
    <a class="foot__logo" href="/" data-link aria-label="Mass &amp; Meaning, home">${lockup}</a>
    <p class="foot__c">\u00a9 ${new Date().getFullYear()} Mass &amp; Meaning. Some pictures on this site are generated studies.</p></footer>`
}
export function mountFooter(root) {
  const up = root.querySelector('#footUp'), f = () => (scroll.lenis ? scroll.lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0 }))
  up?.addEventListener('click', f); return () => up?.removeEventListener('click', f)
}
