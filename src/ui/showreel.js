// The showreel: starts as a small picture folded like the mark, opens flat while you scroll and ends up filling the screen (the full width on a phone).
import { site } from '../data/content.js'
import { track, reduced } from './fx.js'
export const showreelHTML = () => /* html */ `<section class="shw on-dark" data-tone="light" aria-label="Showreel"><div class="shw__st"><h2>Showreel</h2>
    <div class="shw__v"><video src="${site.showreel || '/cms/reel.mp4'}" poster="/cms/in-travel.webp" muted loop playsinline preload="none" aria-label="Showreel"></video></div>
    <div class="shw__b">${site.showreel ? '<button type="button" class="btn" data-snd aria-pressed="false">Sound on</button>' : '<p>Placeholder. The real one is in the edit.</p>'}<button type="button" class="btn" data-stop>Pause</button></div></div></section>`
const mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k)
export function mountShowreel(root) {
  const sec = root.querySelector('.shw'), st = sec.querySelector('.shw__st'), box = sec.querySelector('.shw__v'), v = sec.querySelector('video'), h = sec.querySelector('h2'), bar = sec.querySelector('.shw__b'), snd = sec.querySelector('[data-snd]'), stop = sec.querySelector('[data-stop]'), red = reduced(); let on = false, held = red, p = 0
  const play = () => { if (on && !held) v.play().catch(() => {}); else v.pause(); stop.textContent = v.paused && held ? 'Play' : 'Pause' }
  const put = () => {
    const W = st.clientWidth, H = st.clientHeight, phone = W <= 820, pad = parseFloat(getComputedStyle(h).left) || 20, k = ease(Math.min(1, p / 0.8)), R = 16 / 9
    const w0 = phone ? W * 0.62 : W * 0.3, h0 = w0 / R, x0 = W - pad - w0, y0 = phone ? H * 0.5 - h0 / 2 : pad * 1.2 + 70, w1 = W, h1 = phone ? W / R : H, y1 = phone ? (H - h1) / 2 : 0
    const w = mix(w0, w1, k), hh = mix(h0, h1, k), f = (1 - Math.min(1, k * 1.5)) * 22
    box.style.cssText = `width:${w.toFixed(1)}px;height:${hh.toFixed(1)}px;transform:translate(${mix(x0, 0, k).toFixed(1)}px,${mix(y0, y1, k).toFixed(1)}px);clip-path:${f > 0.05 ? `polygon(0 ${f}%,25% 0,50% ${f}%,75% 0,100% ${f}%,100% 100%,75% ${100 - f}%,50% 100%,25% ${100 - f}%,0 100%)` : 'none'}`
    h.style.transform = `translateY(${(-k * (phone ? 6 : 14)).toFixed(2)}vh)`; const full = p > 0.74; bar.classList.toggle('is-on', full); bar.inert = !full
  }
  if (red) { sec.classList.add('is-flat'); v.controls = true; bar.hidden = true; return () => {} }
  const tr = track(sec, (k) => { p = k; put() }, { start: 'top top', end: 'bottom bottom' }), ro = new ResizeObserver(put); ro.observe(st); put()
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; play(); if (!on && snd) mute(true) }, { rootMargin: '10%' }); io.observe(sec)
  const mute = (m) => { v.muted = m; snd.setAttribute('aria-pressed', !m); snd.textContent = m ? 'Sound on' : 'Sound off' }
  snd?.addEventListener('click', () => mute(!v.muted)); stop.addEventListener('click', () => { held = !held; play() })
  // the small one is a button too: it takes you to the full picture
  box.addEventListener('click', () => { if (p < 0.7) scrollTo({ top: sec.offsetTop + (sec.offsetHeight - innerHeight) * 0.92, behavior: 'smooth' }) })
  return () => { io.disconnect(); ro.disconnect(); tr?.kill?.(); v.pause(); v.removeAttribute('src'); v.load() }
}
