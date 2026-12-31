import { site, nav, continents } from '../data/content.js'
import { lockup } from './marks.js'
import { live } from './live.js'
import { reduced, track } from './fx.js'
import { finHTML, mountFin } from './fin.js'
import { services8 } from '../data/services.js'
const ICON = {
  LinkedIn: '<path d="M4 9.2h3.4V20H4zM5.7 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9.6 9.2h3.2v1.5c.6-1 1.8-1.8 3.5-1.8 3 0 4.2 1.9 4.2 5V20h-3.40v-5.50c0-1.6-.5-2.7-1.9-2.7-1.5 0-2.2 1.1-2.2 2.70V20H9.60z"/>',
  Instagram: '<path fill-rule="evenodd" d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2.10A2.9 2.9 0 0 0 5.1 8v8A2.9 2.9 0 0 0 8 18.90h8a2.9 2.9 0 0 0 2.9-2.90V8A2.9 2.9 0 0 0 16 5.10zM12 7.50a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2.10a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.80zM17 5.90a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.30z"/>',
  Facebook: '<path d="M13.6 21v-8.10h2.80l.45-3.30H13.60V7.60c0-.95.3-1.6 1.65-1.60H17V3.10C16.7 3.05 15.65 3 14.45 3 11.9 3 10.2 4.5 10.2 7.25V9.60H7.30v3.30h2.90V21z"/>',
}
// an icon without an address yet shows, but doesn't pretend to be a link
export const icon = (t, h) => { const s = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>`; return `<li>${h ? `<a href="${h}" target="_blank" rel="noopener" aria-label="${t}">${s}</a>` : `<span title="${t}: address to follow">${s}</span>`}</li>` }
export const socials = () => `<ul class="foot__so" aria-label="Follow us">${icon('LinkedIn', site.linkedin)}${icon('Instagram', site.instagram)}${icon('Facebook', site.facebook)}</ul>`
export function footerHTML(path, own) {
  return /* html */ `${own ? '' : finHTML(path)}<footer class="foot" data-tone="light" id="footer">
    <canvas class="foot__3d" aria-hidden="true"></canvas>
    <div class="foot__row"><nav aria-label="Footer">${[...nav, { href: '/contact', label: 'Contact' }].map((n) => `<a href="${n.href}" data-link>${n.label}</a>`).join('')}</nav>
      <div class="foot__s"><p>A global design, creative and consultancy agency.</p>
        <ul class="foot__t">${continents.map((c) => `<li><span>${c.c}</span><time data-zone="${c.zone}"></time></li>`).join('')}</ul>
        ${site.email ? `<a class="foot__e" href="mailto:${site.email}">${site.email}</a>` : ''}<a class="foot__e" href="/test-your-line" data-link>Test your first line</a>
        ${socials()}</div></div>
    <nav class="foot__sv" aria-label="What we make">${services8.map((s) => `<a href="/expertise/${s.slug}" data-link>${s.name}</a>`).join('')}</nav>
    <a class="foot__logo" href="/" data-link aria-label="Mass &amp; Meaning, home">${lockup}</a>
    <div class="foot__b"><p>\u00a9 ${new Date().getFullYear()} Mass &amp; Meaning</p><p><a href="/privacy" data-link>Privacy Policy</a><a href="/terms" data-link>Terms &amp; Conditions</a></p></div></footer>`
}
export function mountFooter(root) {
  const foot = root.querySelector('#footer'), cv = foot.querySelector('.foot__3d'), red = reduced(), times = [...foot.querySelectorAll('time')]; let open = 0
  const fin = mountFin(root.querySelector('.fin'))
  foot.querySelectorAll('nav:not(.foot__sv) a').forEach((a) => location.pathname.startsWith(a.getAttribute('href')) && a.setAttribute('aria-current', 'page'))
  const clock = () => times.forEach((t) => { t.textContent = new Intl.DateTimeFormat('en-US', { timeZone: t.dataset.zone, hour: 'numeric', minute: '2-digit' }).format(new Date()) }); clock(); const ck = setInterval(clock, 10000)
  const lv = live(cv, async () => { const { Sheets } = await import('../three/sheets.js'); const s = new Sheets(cv); s.open = red ? 1 : open; return s })
  const st = red ? null : track(cv, (p) => { open = p; if (lv.scene) lv.scene.open = p }, { start: 'top 96%', end: 'center 60%', scrub: 0.5 })
  const mv = (e) => { const r = cv.getBoundingClientRect(); lv.scene?.point((e.clientX - r.left) / r.width * 2 - 1, 1) }, out = () => lv.scene?.point(0, 0)
  cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv); cv.addEventListener('pointerleave', out)
  return () => { clearInterval(ck); fin(); lv.destroy(); st?.kill() }
}
