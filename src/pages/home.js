import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { featured } from '../data/content.js'
import { whatHTML, mountWhat } from '../ui/whatwedo.js'
import { thingsHTML, mountThings } from '../ui/industries3d.js'
import { clientsHTML, mountClients } from '../ui/clients.js'
import { scroll, stopScroll, startScroll } from '../scroll.js'
import { reduced, clamp, rise } from '../ui/fx.js'
import { navigate } from '../router.js'
const ORDER = featured
const MARK = '<path d="M0 24L32 0L64 24L96 0L128 24L128 48L96 24L64 48L32 24L0 48Z"/><path d="M0 56L32 32L64 56L96 32L128 56L128 80L96 56L64 80L32 56L0 80Z"/><path d="M0 88L32 64L64 88L96 64L128 88L128 112L96 88L64 112L32 88L0 112Z"/>'
const FLY = { '/work': 'work0' }, BELOW = { '/industries': '#industries', '/expertise': '#what' }
export default {
  title: '',
  render: () => /* html */ `<section class="wd" id="world" aria-label="Mass &amp; Meaning"><div class="wd__st"><canvas aria-hidden="true"></canvas>
    <div class="cap cap--hero" data-k="hero"><h1>Giving weight<br>to ideas.</h1><p>Mass &amp; Meaning is a global design, creative and consultancy agency.</p></div>
    <div class="cap cap--say" data-k="say"><p>You have something that took years to get right. Most people will give it a few seconds.</p></div>
    ${ORDER.map((w, i) => `<div class="cap cap--work" data-k="work${i}"><img src="${w.thumb}" alt="" loading="lazy"><p class="lab">${w.client}. ${w.tags.join(', ')}</p><h2><a href="/work/${w.slug}" data-link data-open="${i}">${w.title}</a></h2><p class="cap__l">${w.line}</p></div>`).join('')}
    <div class="cap cap--end" data-k="end"><h2><a href="/work" data-link>More<br>projects</a></h2></div>
    <div class="wd__hud"><button type="button" id="snd" aria-pressed="false">Sound off</button><button type="button" class="wd__map" id="map" aria-label="Back to the start"><svg viewBox="-14 -14 156 146" aria-hidden="true">${MARK}<g class="wd__fill">${MARK}</g><circle r="7" cx="64" cy="56"/></svg></button></div>
    <p class="wd__cue" aria-hidden="true">Scroll to go in</p>
  </div></section>${whatHTML()}${thingsHTML()}
    <section class="nd on-dark" data-tone="light"><img src="/img/line.webp" alt="A dark hall. The blocks “Trusted”, “partner” and “for innovative” float away. The orange block “since 1987” stays on the floor" loading="lazy" width="1800" height="1012"><form class="nd__t" id="line"><h2>What does your first line weigh?</h2><p>Type the first sentence of your website. See which words stay down, and leave with a better one.</p><label class="ng__i"><span class="vh">Your first line</span><input name="line" type="text" maxlength="160" autocomplete="off" enterkeyhint="go" placeholder="We help…"></label><button type="submit" class="btn">Drop it</button></form></section>${clientsHTML()}
    <section class="ask" data-tone="dark"><form id="ask"><label for="askIn" data-up>What are you trying to explain?</label><div class="ask__in"><input id="askIn" name="q" autocomplete="off" maxlength="240" placeholder="Write it here"><button type="submit">Start a project</button></div></form></section>`,

  async mount({ root }) {
    const $ = (q) => root.querySelector(q), wd = $('.wd'), cv = $('.wd canvas'), caps = [...root.querySelectorAll('.cap')], red = reduced(), phone = innerWidth < 760, off = []
    const input = $('#askIn'), form = $('#ask')
    form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (v) try { const d = JSON.parse(sessionStorage.getItem('mm-draft') || '{}'); d.message = [v]; sessionStorage.setItem('mm-draft', JSON.stringify(d)) } catch (_) {} navigate('/contact') })
    $('#line').addEventListener('submit', (e) => { e.preventDefault(); const v = e.target.line.value.trim(); if (v) try { sessionStorage.setItem('mm-line-go', v) } catch (_) {} navigate('/test-your-line') })
    const flat = () => { wd.classList.add('is-flat'); return { destroy: () => off.forEach((f) => f()) } }
    off.push(mountWhat(root), mountThings(root), mountClients(root)); rise(root)
    if (red) return flat()
    let W, sound; try { const m = await import('../world/world.js'); sound = await import('../world/sound.js'); await document.fonts.load('900 100px "Söhne"'); W = new m.World(cv, { projects: ORDER, phone, onArrive: (n) => arrive(n) }) } catch (e) { console.warn(e); return flat() }
    wd.classList.add('is-live'); wd.style.height = `${W.total * (phone ? 74 : 88) + 100}vh`
    const paint = () => { const c = `#${W.bg.getHexString()}`; if (c !== wd.dataset.c) { wd.dataset.c = c; wd.style.background = c; document.body.style.backgroundColor = c; document.documentElement.style.backgroundColor = c } }; off.push(() => { document.body.style.backgroundColor = ''; document.documentElement.style.backgroundColor = '' })
    const cue = $('.wd__cue'), dot = $('.wd__map circle'), hud = $('.wd__hud'), fills = [...root.querySelectorAll('.wd__fill path')]; let p = 0, seen = true, going = false, want = 0, hold = !!history.state?.stop
    const range = () => wd.offsetHeight - innerHeight, y = (n) => W.at(n) * range() + wd.offsetTop, jump = (v) => { scroll.lenis?.resize(); scroll.lenis?.scrollTo(v, { immediate: true, force: true }); scrollTo(0, v); want = clamp(v / range()) }
    function arrive(n) { caps.forEach((c) => { const on = c.dataset.k === n; c.classList.toggle('is-on', on); c.inert = !on }); cue.classList.toggle('is-on', n === 'hero'); if (n && n !== 'hero') sound.thud(0.5) }
    arrive('hero')
    const to = (n) => { const v = y(n); W.fly(W.at(n)); jump(v); p = W.at(n) }
    // coming back from a project puts you where you left
    const back = history.state?.stop; if (back) p = want = W.at(back)
    // the menu flies you over the walls instead of loading a page
    const nav = (e) => { const a = e.target.closest('.nav__links a,.menu a,.nav__logo'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; const h = a.getAttribute('href'), n = h === '/' ? 'hero' : FLY[h], sec = BELOW[h] && root.querySelector(BELOW[h]); if (!n && !sec) return; e.preventDefault(); e.stopPropagation(); if (a.closest('.menu')) { document.getElementById('burger').click() } if (sec) { const v = sec.getBoundingClientRect().top + scrollY; if (scrollY < range() - 10) jump(v); else scroll.lenis ? scroll.lenis.scrollTo(v, { force: true, duration: 1.2 }) : scrollTo(0, v) } else to(n) }
    document.addEventListener('click', nav, true); off.push(() => document.removeEventListener('click', nav, true)); $('#map').addEventListener('click', () => to('hero'))
    const enter = (m, href) => { if (going) return; going = true; const k = W.lastNear; if (k) history.replaceState({ ...(history.state || {}), stop: k }, ''); stopScroll(); wd.classList.add('is-in'); window.__seam = href.split('/').pop(); W.enter(m, () => navigate(href, { instant: true }).then(() => startScroll())) }
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-open]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); enter(W.work[+a.dataset.open], a.getAttribute('href')) })
    const at = (e) => [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; let down = null, mouse = null
    wd.addEventListener('pointermove', (e) => { const [a, b] = at(e); if (e.pointerType === 'mouse') { mouse = [a, b]; W.look.set(a, b) } })
    cv.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY] }); cv.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) return; const h = W.pick(...at(e)); if (!h) { sound.thud(1); return } enter(h.object, h.object.userData.href) })
    let on = false; $('#snd').addEventListener('click', (e) => { on = !on; on ? sound.on() : sound.off(); e.currentTarget.textContent = on ? 'Sound on' : 'Sound off'; e.currentTarget.setAttribute('aria-pressed', on) }); off.push(() => sound.off())
    const head = document.querySelector('.nav__logo'), hy = () => { const r = head.getBoundingClientRect(); W.headY = r.top + r.height / 2; const m = $('#map').getBoundingClientRect(); W.hudAt = [m.left, m.width, Math.min(innerHeight - 4, m.top + m.height / 2)] }; hy(); addEventListener('resize', hy); off.push(() => removeEventListener('resize', hy))
    const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); cv.lumAt = (x, _, r) => { const h = W.header; if (!h) return 0.27; const i = Math.min(h.length / 4 - 1, Math.max(0, Math.round(x / r.width * h.length / 4))) * 4; return 0.2126 * lin(h[i]) + 0.7152 * lin(h[i + 1]) + 0.0722 * lin(h[i + 2]) }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; document.documentElement.classList.toggle('world', seen); if (!seen) { document.body.style.backgroundColor = ''; document.documentElement.style.backgroundColor = '' } else delete wd.dataset.c }); io.observe(wd); off.push(() => { io.disconnect(); document.documentElement.classList.remove('world') })
    let k = 0; const tick = (t, ms) => {
      if (!seen && !W.open) return; if (!hold) want = clamp((scroll.lenis ? scroll.lenis.animatedScroll ?? scrollY : scrollY) / range()); if (!W.open) p += (want - p) * (1 - Math.exp(-ms / 1000 * 9)); if (Math.abs(want - p) < 1e-6) p = want
      if (k++ % 4 === 0) { const h = mouse && !W.open ? W.pick(...mouse) : null; W.hover = h; cv.style.cursor = h ? 'pointer' : '' }
      W.tick(ms / 1000, p); if (k % 6 === 0) paint(); if (k % 12 === 0 && W.hudPx) { let l = 0; for (let i = 0; i < W.hudPx.length; i += 4) l += 0.2126 * lin(W.hudPx[i]) + 0.7152 * lin(W.hudPx[i + 1]) + 0.0722 * lin(W.hudPx[i + 2]); l /= W.hudPx.length / 4; hud.classList.toggle('is-dark', l > (hud.classList.contains('is-dark') ? 0.16 : 0.21)) } sound.wind(W.vel); const m = W.mapped, done = clamp((p - 0.07) / 0.8) * 3; hud.classList.toggle('is-up', !m && p < 0.5); dot.style.opacity = m ? 1 : 0; fills.forEach((f, i) => { const v = Math.round(clamp(done - i) * 1000) / 10; if (f.v !== v) { f.v = v; f.style.clipPath = i === 1 ? `inset(-5% -5% -5% ${100 - v}%)` : `inset(-5% ${100 - v}% -5% -5%)` } }); if (m) { dot.setAttribute('cx', clamp(m[0], -8, 136)); dot.setAttribute('cy', clamp(m[1], -8, 126)) }
    }
    gsap.ticker.add(tick); W.tick(0.016, p); if (import.meta.env.DEV || location.search.includes('dbg')) window.__w = W
    off.push(() => { gsap.ticker.remove(tick); W.destroy() })
    return { ready: new Promise((r) => setTimeout(r, 250)), intro() { if (back) { const go = () => { if (W.at(back) - scrollY / range() > 0.01) { jump(y(back)); p = want } }; go(); setTimeout(go, 60); setTimeout(() => { go(); hold = false }, 700); return } if (scrollY > 40) return; gsap.from('.cap--hero h1,.cap--hero p', { yPercent: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, clearProps: 'all' }); ScrollTrigger.refresh() }, destroy() { off.forEach((f) => f()) } }
  },
}
