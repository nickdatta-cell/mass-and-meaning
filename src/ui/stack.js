// The menu is a stack of blocks. They drop, the floor feels it, and little people walk along whatever is on top.
import gsap from 'gsap'
const LEAN = [0.62, 0.3, 0.9, 0.1, 0.72, 0.34], TILT = [-3.2, 0, 0, 0, 0, 0] // where each block lies in the room it has left
export function stack(menu) {
  const nav = menu.querySelector('nav'), as = [...nav.querySelectorAll('a')], cv = menu.querySelector('canvas'), x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches; let W = 0, H = 0, D = 1, run = false, ways = [], folk = [], tl = null, T = 0
  const lay = () => { // positions, and the free tops people can walk on
    W = menu.clientWidth; H = menu.clientHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; const w = nav.clientWidth, d = parseFloat(getComputedStyle(as[1], '::before').height) || 12, n = nav.getBoundingClientRect(), m = menu.getBoundingClientRect(); let y = nav.offsetHeight + n.top - m.top
    y = n.bottom - m.top; const R = []; as.forEach((a, i) => { a.style.marginLeft = `${Math.max(0, w - a.offsetWidth) * LEAN[i]}px` }); for (let i = as.length - 1; i >= 0; i--) { const h = as[i].offsetHeight; y -= h; R[i] = { l: n.left - m.left + as[i].offsetLeft, r: n.left - m.left + as[i].offsetLeft + as[i].offsetWidth, y } }
    const g = d * 0.45; ways = [{ a: -24, b: W + 24, y: n.bottom - m.top + d * 2.7, k: 1.3, floor: true }]
    R.forEach((r, i) => { const u = R[i - 1], add = (a, b) => b - a > 34 && ways.push({ a: a + g, b: b + g, y: r.y - g, k: 1, at: i }); if (!u) return add(r.l + 6, r.r - 6); add(r.l + 6, Math.min(r.r, u.l) - 8); add(Math.max(r.l, u.r + d) + 8, r.r - 6) })
    folk = []; ways.forEach((q, j) => { const c = q.floor ? 5 : Math.max(1, Math.min(3, Math.round((q.b - q.a) / 90))); for (let i = 0; i < c; i++) folk.push({ q, x: q.a + (q.b - q.a) * ((i + 0.5 + Math.sin(j * 7 + i * 3) * 0.3) / c), v: (i + j) % 2 ? 1 : -1, s: 13 + ((i * 7 + j * 5) % 8), ph: i * 1.7 + j, t: 0, wait: 0, hop: 0, on: 0, o: q.floor && i === 2 }) })
  }
  const one = (p) => { // a person, seen from the side
    const h = 25 * p.q.k * Math.min(1.15, W / 390), u = h / 25, y = p.q.y - p.hop, st = p.wait > 0 ? 0 : Math.sin(p.ph), f = p.v; x.save(); x.translate(p.x, y); x.globalAlpha = p.on; x.strokeStyle = x.fillStyle = p.o ? '#fff' : '#121211'; x.lineCap = 'round'; x.lineWidth = 2.7 * u
    const leg = (s) => { const a = s * 0.62, kx = Math.sin(a) * 5.4 * u * f, ky = -11 * u + Math.cos(a) * 5.4 * u, b = a - Math.max(0, -s) * 0.5 - 0.12; x.beginPath(); x.moveTo(0, -11 * u); x.lineTo(kx, ky); x.lineTo(kx + Math.sin(b) * 5.4 * u * f, ky + Math.cos(b) * 5.4 * u); x.stroke() }; leg(st); leg(-st)
    x.lineWidth = 4.4 * u; x.beginPath(); x.moveTo(0, -11.5 * u); x.lineTo(0.5 * u * f, -18 * u); x.stroke(); x.lineWidth = 1.9 * u; for (const s of [st, -st]) { x.beginPath(); x.moveTo(0.4 * u * f, -18.4 * u); x.lineTo(-Math.sin(s * 0.6) * 7 * u * f, -18 * u + Math.cos(s * 0.6) * 7 * u); x.stroke() } x.beginPath(); x.arc(0.8 * u * f, -23 * u, 2.5 * u, 0, 7); x.fill(); x.restore()
  }
  const tick = (t, ms) => {
    const dt = Math.min(0.05, ms / 1000); T += dt; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H)
    for (const p of folk) { if (T > p.t) p.on = Math.min(1, p.on + dt * 5); p.vy = (p.vy || 0) - 620 * dt; p.hop = Math.max(0, p.hop + p.vy * dt); if (!p.hop) p.vy = 0
      if (!still && !p.hop) { p.wait -= dt; if (p.wait < 0) { p.x += p.v * p.s * p.q.k * dt; p.ph += dt * p.s * 0.52; if (p.x > p.q.b || p.x < p.q.a) { if (p.q.floor) p.x = p.v > 0 ? p.q.a : p.q.b; else { p.x = Math.min(p.q.b, Math.max(p.q.a, p.x)); p.v *= -1; p.wait = 0.5 + Math.abs(Math.sin(p.ph)) * 1.4 } } } } one(p) }
  }
  const bump = (k) => { gsap.fromTo(nav, { y: 5 * k }, { y: 0, duration: 0.5, ease: 'elastic.out(1,.4)', overwrite: 'auto' }); folk.forEach((p) => { if (p.on > 0.5 && !p.hop) p.vy = 70 + 90 * k * Math.abs(Math.sin(p.ph * 3 + 1)) }) }
  addEventListener('resize', () => { if (run) { lay(); folk.forEach((p) => { p.on = 1 }) } })
  return {
    drop() {
      tl?.kill(); T = 0; as.forEach((a) => { a.style.zIndex = '' }); gsap.set(as, { x: 0, scaleY: 1 }); lay(); if (!run) gsap.ticker.add(tick); run = true; if (still) { gsap.set(as, { y: 0, rotation: (i) => TILT[i] }); return }
      tl = gsap.timeline({ delay: 0.16 }); gsap.set(as, { y: -H - 120 }); const N = as.length
      as.forEach((a, i) => { const k = N - 1 - i, at = k * 0.105, from = i % 2 ? 7 : -6; tl.fromTo(a, { y: -H - 60, rotation: from }, { y: 0, rotation: TILT[i] + from * 0.12, duration: 0.42, ease: 'power2.in', onComplete: () => bump(i ? 1 : 0.5) }, at).to(a, { rotation: TILT[i], duration: 0.4, ease: 'elastic.out(1,.45)' }, at + 0.42) })
      folk.forEach((p, i) => { p.t = p.q.floor ? 0.1 + i * 0.05 : 0.9 + (N - p.q.at) * 0.07 + (i % 3) * 0.09 })
    },
    // you picked one: it hops and lands, the others are knocked off
    choose(a) {
      if (still || !run) return; tl?.kill(); const n = as.indexOf(a); gsap.set(as, { y: 0 }); a.style.zIndex = 9; navigator.vibrate?.(10)
      tl = gsap.timeline().to(a, { y: -20, rotation: 0, duration: 0.09, ease: 'power2.out' }).to(a, { y: 0, scaleY: 0.9, transformOrigin: '50% 100%', duration: 0.07, ease: 'power3.in', onComplete: () => folk.forEach((p) => { p.vy = 210 + 90 * Math.abs(Math.sin(p.ph * 3 + 1)); p.hop = 1 }) }).to(a, { scaleY: 1, duration: 0.3, ease: 'elastic.out(1.2,.4)' })
      as.forEach((o, i) => { if (i === n) return; const s = i % 2 ? 1 : -1; tl.to(o, { x: s * W * 1.15, rotation: s * (14 + i * 3), duration: 0.36, ease: 'power2.in' }, 0.13 + Math.abs(i - n) * 0.02).to(o, { y: i < n ? 70 : 30, duration: 0.36, ease: 'power1.in' }, '<') })
    },
    stop() { gsap.ticker.remove(tick); run = false; tl?.kill() },
  }
}
