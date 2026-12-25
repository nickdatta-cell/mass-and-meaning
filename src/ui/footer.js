import { site, nav } from '../data/content.js'
import { lockup } from './marks.js'
import { live } from './live.js'
import { reduced, track } from './fx.js'
import { scroll } from '../scroll.js'
const ext = (h, t) => (h ? `<a href="${h}" target="_blank" rel="noopener">${t}</a>` : '')
export function footerHTML() {
  return /* html */ `<footer class="foot" data-tone="light" id="footer">
    <a class="foot__go" href="/contact" data-link><span>Tell us what you\u2019re making.</span><b>Start a project</b></a>
    <canvas class="foot__3d" aria-hidden="true"></canvas>
    <div class="foot__row"><p>A global design, creative and consultancy agency.<br>US, Europe and Asia.</p>
      <nav aria-label="Footer">${nav.map((n) => `<a href="${n.href}" data-link>${n.label}</a>`).join('')}<a href="/contact" data-link>Contact</a><a href="/test-your-line" data-link>Test your first line</a></nav>
      <div>${site.email ? `<a href="mailto:${site.email}">${site.email}</a>` : ''}${ext(site.linkedin, 'LinkedIn')}${ext(site.instagram, 'Instagram')}<button type="button" id="footUp">Back to top</button></div></div>
    <a class="foot__logo" href="/" data-link aria-label="Mass &amp; Meaning, home">${lockup}</a>
    <p class="foot__c">\u00a9 ${new Date().getFullYear()} Mass &amp; Meaning. Some pictures on this site are generated studies.</p></footer>`
}
export function mountFooter(root) {
  const foot = root.querySelector('#footer'), cv = foot.querySelector('.foot__3d'), red = reduced(), world = !!root.querySelector('.wd'); let open = 0
  if (world) { cv.hidden = true; foot.querySelector('.foot__go').hidden = true; foot.classList.add('foot--w') } else if (root.querySelector('.ask,.ct')) foot.querySelector('.foot__go').hidden = true
  const lv = live(cv, async () => { const { Sheets } = await import('../three/sheets.js'); const s = new Sheets(cv); s.open = red ? 1 : open; return s })
  const st = red || world ? null : track(cv, (p) => { open = p; if (lv.scene) lv.scene.open = p }, { start: 'top 96%', end: 'center 52%', scrub: 0.5 })
  const mv = (e) => { const r = cv.getBoundingClientRect(); lv.scene?.point((e.clientX - r.left) / r.width * 2 - 1, 1) }, out = () => lv.scene?.point(0, 0)
  cv.addEventListener('pointermove', mv); cv.addEventListener('pointerleave', out)
  const up = root.querySelector('#footUp'), f = () => (scroll.lenis ? scroll.lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0 }))
  up?.addEventListener('click', f); return () => { up?.removeEventListener('click', f); lv.destroy(); st?.kill() }
}
