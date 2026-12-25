// Client marks in a hairline grid. They break into pixels, change places, and the grid bends around your hand.
import gsap from 'gsap'
import { logos as own } from '../data/logos.js'
import { roster, liveMarks } from '../data/content.js'
import { reduced } from './fx.js'
export const clientsHTML = () => /* html */ `<section class="gd" data-tone="light" aria-label="People on our team have worked for"><canvas aria-hidden="true"></canvas><p class="lab">People on our team have worked for</p><ul>${roster.map((n) => `<li>${n}</li>`).join('')}</ul><h2 class="gd__n" aria-hidden="true"></h2><p class="note">Work done before Mass &amp; Meaning.</p></section>`
const logos = { ...own, ...liveMarks }, EM = '#FF501E'
export function mountClients(root) {
  const sec = root.querySelector('.gd'); if (!sec || reduced()) return () => {}
  const cv = sec.querySelector('canvas'), x = cv.getContext('2d'), name = sec.querySelector('.gd__n'), pic = new Image(); pic.onerror = () => { pic.onerror = null; pic.src = '/img/x-ship.webp' }; const at = `/cms/bg-people${innerWidth < innerHeight ? '-tall' : ''}`; pic.src = at + '.webp'
  // the people walk: a film takes over from the picture once it can play
  const vid = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none' }); let src = pic, film = false; vid.setAttribute('playsinline', ''); vid.addEventListener('playing', () => { film = true; src = vid }); vid.addEventListener('error', () => { film = false; src = pic })
  const roll = (on) => { if (on) { if (!vid.src) vid.src = at + '.mp4'; vid.play().catch(() => {}) } else vid.pause() }
  const low = document.createElement('canvas'), lx = low.getContext('2d'); let W = 0, H = 0, D = 1, C = 5, R = 4, X = 0, Y = 0, cw = 0, ch = 0, cells = [], seen = false, last = performance.now(), T = 0, nextSwap = 0.6, nextLook = 1.2, aim = 0, bx = null, shift = 0, rows = []
  const marks = roster.filter((n) => logos[n]).map((n, i) => { const l = logos[n], [vx, vy, vw, vh] = l.vb.split(' ').map(Number), d = l.d || [...l.body.matchAll(/ d="([^"]+)"/g)].map((m) => `M0 0${m[1]}`).join(' '); return { n, i, p: new Path2D(d), vx, vy, vw, vh, cell: -1, k: 0, to: 1, at: 0 } })
  const m = { x: -999, y: -999, on: 0, k: 0 }
  const size = () => {
    const w = sec.clientWidth, h = sec.clientHeight; if (w === W && h === H) return; W = w; H = h; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; const phone = W < 760; C = phone ? 3 : 6; R = phone ? 6 : 4; const pad = parseFloat(getComputedStyle(name).left) || 24, top = phone ? 138 : Math.max(128, H * 0.175), bot = phone ? W * 0.15 + 62 : W * 0.075 + 58; X = pad; Y = top; cw = (W - pad * 2) / C; ch = (H - top - bot) / R
    cells = Array.from({ length: C * R }, (_, i) => i); const order = [...cells].sort((a, b) => ((a * 7919) % 97) - ((b * 7919) % 97)); marks.forEach((q, i) => { q.cell = i < order.length - Math.ceil(order.length * 0.28) ? order[i] : -1; q.k = 0; q.to = q.cell >= 0 ? 1 : 0; q.at = i * 0.07 })
    rows = Array.from({ length: 7 }, (_, i) => ({ y: Math.random(), n: 5 + Math.floor(Math.random() * 9), s: Math.random() * 99, i }))
  }
  // the grid gives way around the pointer
  const bend = (px, py) => { const dx = px - m.x, dy = py - m.y, r = Math.min(W, H) * 0.34, g = Math.exp(-(dx * dx + dy * dy) / (r * r)) * m.k, d = Math.hypot(dx, dy) + 1; return [px + dx / d * g * 38, py + dy / d * g * 38] }
  const line = (x0, y0, x1, y1) => { x.beginPath(); for (let i = 0; i <= 26; i++) { const [a, b] = bend(x0 + (x1 - x0) * i / 26, y0 + (y1 - y0) * i / 26); i ? x.lineTo(a, b) : x.moveTo(a, b) } x.stroke() }
  const mid = (c) => [X + (c % C + 0.5) * cw, Y + (Math.floor(c / C) + 0.5) * ch]
  const box = (q) => { const a = q.vw / q.vh, A = cw * ch * 0.15; let w = Math.sqrt(A * a), h = w / a; const s = Math.min(1, cw * 0.68 / w, ch * 0.56 / h); return [w * s, h * s] }
  const draw = (dt) => {
    size(); T += dt; x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = '#0c0c0b'; x.fillRect(0, 0, W, H); m.k += (m.on - m.k) * Math.min(1, dt * 6)
    const pw = film ? vid.videoWidth : pic.naturalWidth, ph = film ? vid.videoHeight : pic.naturalHeight; if (pw) { // the picture slips sideways in bands
      const s = Math.max(W / pw, H / ph) * 1.16, w = pw * s, h = ph * s, ox = (W - w) / 2 + Math.sin(T * 0.09) * W * 0.02, oy = (H - h) * (0.5 + Math.cos(T * 0.07) * 0.14); x.globalAlpha = 0.8; x.drawImage(src, ox, oy, w, h); for (let i = 0; i < 5; i++) { const by = ((Math.sin(i * 12.9 + Math.floor(T * (0.7 + i * 0.13))) * 0.5 + 0.5) * H), bh = 5 + i * 9, sl = Math.sin(T * 3 + i * 2) * (14 + shift * 90); x.drawImage(src, 0, clamp((by - oy) / s, 0, ph - 1), pw, bh / s, ox + sl, by, w, bh) } x.globalAlpha = 1
    }
    shift *= 0.94; x.lineWidth = 1; x.strokeStyle = 'rgba(255,80,30,.78)'; for (let i = 0; i <= C; i++) line(X + i * cw, Y, X + i * cw, Y + R * ch); for (let j = 0; j <= R; j++) line(X, Y + j * ch, X + C * cw, Y + j * ch)
    x.strokeStyle = EM; x.lineWidth = 2; for (let i = 0; i <= C; i++) for (let j = 0; j <= R; j++) { const [a, b] = bend(X + i * cw, Y + j * ch); x.beginPath(); x.moveTo(a - 5, b); x.lineTo(a + 5, b); x.moveTo(a, b - 5); x.lineTo(a, b + 5); x.stroke() }
    for (const r of rows) { const yy = r.y * H, t = Math.floor(T * 5 + r.s); for (let i = 0; i < r.n; i++) { const z = Math.sin(i * 78.2 + r.s + Math.floor(t / (2 + i % 5))) * 43758.5, f = z - Math.floor(z); x.fillStyle = f > 0.75 ? '#fff' : EM; if (f > 0.35) x.fillRect((f * 7.3 % 1) * W * 0.42 + (r.i % 2 ? W * 0.56 : 0), yy + ((f * 31) % 1) * 18, 3 + (f * 13 % 1) * 9, 3 + (f * 5 % 1) * 3) } }
    // who moves next
    nextSwap -= dt; if (nextSwap < 0) { nextSwap = 0.55 + Math.random() * 0.7; const used = new Set(marks.map((q) => q.cell)), free = cells.filter((c) => !used.has(c)), out = marks.filter((q) => q.cell < 0), on = marks.filter((q) => q.cell >= 0 && q.k > 0.98 && q.i !== aim); if (free.length && on.length) { const q = on[Math.floor(Math.random() * on.length)], c = free[Math.floor(Math.random() * free.length)]; if (out.length && Math.random() < 0.55) { q.to = 0; q.goto = -1; const e = out[Math.floor(Math.random() * out.length)]; e.cell = c; e.k = 0; e.to = 1; e.at = 0.1 } else { q.to = 0; q.goto = c } } }
    let hot = -1; if (m.k > 0.3) { const c = Math.floor((m.x - X) / cw) + Math.floor((m.y - Y) / ch) * C; if (m.x > X && m.x < X + C * cw && m.y > Y && m.y < Y + R * ch) hot = marks.findIndex((q) => q.cell === c && q.to) }
    nextLook -= dt; if (hot >= 0) { if (hot !== aim) { aim = hot; shift = 1 } nextLook = 1.6 } else if (nextLook < 0 || marks[aim].cell < 0 || !marks[aim].to) { nextLook = 2.3; const on = marks.filter((q) => q.cell >= 0 && q.to && q.k > 0.5 && q.i !== aim); if (on.length) { aim = on[Math.floor(Math.random() * on.length)].i; shift = 0.6 } }
    for (const q of marks) {
      if (q.at > 0) { q.at -= dt; continue } q.k += Math.sign(q.to - q.k) * Math.min(Math.abs(q.to - q.k), dt * 2.4); if (!q.to && q.k < 0.01) { if (q.goto >= 0 && !marks.some((o) => o !== q && o.cell === q.goto)) { q.cell = q.goto; q.to = 1 } else q.cell = -1; q.goto = -1 } if (q.cell < 0 || q.k < 0.02) continue
      const [w, h] = box(q), [a, b] = bend(...mid(q.cell)), on = q.i === aim && q.to, col = on ? EM : '#fff', px = q.k > 0.97 ? 0 : [40, 26, 17, 11, 7, 4][Math.min(5, Math.floor(q.k * 6.2))]
      if (!px) { x.save(); x.translate(a - w / 2, b - h / 2); x.scale(w / q.vw, h / q.vh); x.translate(-q.vx, -q.vy); x.fillStyle = col; x.fill(q.p); x.restore() }
      else { const lw = Math.max(2, Math.round(w / px)), lh = Math.max(1, Math.round(h / px)); low.width = lw; low.height = lh; lx.save(); lx.scale(lw / q.vw, lh / q.vh); lx.translate(-q.vx, -q.vy); lx.fillStyle = col; lx.fill(q.p); lx.restore(); x.imageSmoothingEnabled = false; const j = (Math.floor(T * 22) % 3 - 1) * px * 0.4; x.drawImage(low, a - w / 2 + j, b - h / 2, w, h); x.imageSmoothingEnabled = true }
    }
    const A = marks[aim]; if (A.cell >= 0) { const [w, h] = box(A), [cx, cy] = bend(...mid(A.cell)), z = [cx - w / 2 - 18, cy - h / 2 - 18, w + 36, h + 36]; bx = bx ? bx.map((v, i) => v + (z[i] - v) * Math.min(1, dt * 11)) : z; const [l, t, bw, bh] = bx, e = 15; x.strokeStyle = EM; x.lineWidth = 2; x.beginPath(); for (const [px, py, sx, sy] of [[l, t, 1, 1], [l + bw, t, -1, 1], [l, t + bh, 1, -1], [l + bw, t + bh, -1, -1]]) { x.moveTo(px + e * sx, py); x.lineTo(px, py); x.lineTo(px, py + e * sy) } x.stroke(); if (name.textContent !== A.n) { name.textContent = A.n; name.style.fontSize = ''; const fit = (W - X * 2) * (W < 760 ? 1 : 0.7) / name.scrollWidth; if (fit < 1) name.style.fontSize = `${parseFloat(getComputedStyle(name).fontSize) * fit}px` } }
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; roll(seen) }, { rootMargin: '10%' }); io.observe(sec)
  const tick = () => { const n = performance.now(), dt = Math.min(0.05, (n - last) / 1000); last = n; if (seen) draw(dt) }; gsap.ticker.add(tick)
  const mv = (e) => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.on = 1 }, no = () => { m.on = 0 }; cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv); cv.addEventListener('pointerleave', no); cv.addEventListener('pointercancel', no); cv.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') no() })
  return () => { io.disconnect(); gsap.ticker.remove(tick); vid.pause(); vid.removeAttribute('src'); vid.load() }
}
