import gsap from 'gsap'

const dprOf = () => Math.min(devicePixelRatio || 1, 2)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
function fit(cv) {
  const dpr = dprOf(); const ctx = cv.getContext('2d')
  const st = { W: 0, H: 0, ctx }
  const rs = () => { st.W = cv.clientWidth; st.H = cv.clientHeight; cv.width = st.W * dpr; cv.height = st.H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
  rs(); addEventListener('resize', rs)
  st.off = () => removeEventListener('resize', rs)
  return st
}
function hint(box, text) {
  const h = document.createElement('span'); h.className = 'viz-hint mono'; h.textContent = text; box.appendChild(h)
  return () => h.remove()
}
const css = (name, fb) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb

/* =================== STRATEGY: draggable audience graph =================== */
const AUDIENCES = [
  { l: 'Buyers', a: 0.2, r: 0.33, v: 0.1, need: 'To find you, understand you and forward you in under a minute.', build: 'Capability statements, proposal design and an English site built for buyers.' },
  { l: 'Talent', a: 1.5, r: 0.42, v: -0.08, need: 'To picture the job and the people before they ever apply.', build: 'Careers films, photography and an employer-brand campaign.' },
  { l: 'Capital', a: 2.7, r: 0.29, v: 0.07, need: 'A position they can repeat in a single sentence.', build: 'Positioning, investor materials and an executive voice.' },
  { l: 'Policy', a: 3.9, r: 0.4, v: -0.1, need: 'A plain-language account from a named person.', build: 'Spokesperson prep, a press plan and a fast review path.' },
  { l: 'Press', a: 5.1, r: 0.36, v: 0.09, need: 'A story that is already clear before they call.', build: 'A proof library, briefings and a press-ready fact base.' },
]
export function strategyViz(cv) {
  const s = fit(cv), ctx = s.ctx, box = cv.parentElement
  const nodes = AUDIENCES.map((n) => ({ ...n, a0: n.a, r0: n.r }))
  const card = document.createElement('div'); card.className = 'viz-card'
  card.innerHTML = '<p class="mono red"></p><h4 class="display"></h4><p class="viz-card__need"></p><p class="viz-card__build mono"></p>'
  box.appendChild(card)
  const offHint = hint(box, 'Drag an audience. Click it for detail.')
  let sel = -1, hov = -1, drag = -1, moved = 0, T = 0
  const m = { x: -999, y: -999 }
  const place = (n, t) => { const u = Math.min(s.W, s.H), ang = n.a + t * n.v; return [s.W / 2 + Math.cos(ang) * n.r * u * 1.02, s.H / 2 + Math.sin(ang) * n.r * u * 1.02] }
  const pick = () => { let b = -1, bd = 30; nodes.forEach((n, i) => { const [x, y] = place(n, T), d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; b = i } }); return b }
  function show(i) {
    sel = i
    card.classList.toggle('is-on', i >= 0)
    if (i < 0) return
    const n = nodes[i]
    card.children[0].textContent = 'What they need'; card.children[1].textContent = n.l
    card.children[2].textContent = n.need; card.children[3].textContent = `We build: ${n.build}`
  }
  const rect = () => cv.getBoundingClientRect()
  const down = (e) => { const r = rect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; drag = pick(); moved = 0; if (drag >= 0) cv.setPointerCapture?.(e.pointerId) }
  const move = (e) => {
    const r = rect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top
    if (drag >= 0) {
      moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0)
      const u = Math.min(s.W, s.H), dx = m.x - s.W / 2, dy = m.y - s.H / 2, n = nodes[drag]
      n.a = Math.atan2(dy, dx) - T * n.v; n.r = clamp(Math.hypot(dx, dy) / (u * 1.02), 0.12, 0.47)
    } else hov = pick()
  }
  const up = () => { if (drag >= 0 && moved < 6) show(sel === drag ? -1 : drag); else if (drag < 0 && moved < 6) show(-1); drag = -1 }
  const leave = () => { hov = -1; m.x = m.y = -999 }
  const dbl = () => { nodes.forEach((n) => { n.a = n.a0 - T * n.v; n.r = n.r0 }); show(-1) }
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); addEventListener('pointerup', up); cv.addEventListener('pointerleave', leave); cv.addEventListener('dblclick', dbl)
  cv.style.touchAction = 'pan-y'
  cv._probe = () => nodes.map((n) => place(n, T))   // test hook

  const tick = (t) => {
    T = t; const { W, H } = s; ctx.clearRect(0, 0, W, H)
    const fg = css('--fg', '#FFFFFF'), line = css('--line', '#363632'), mute = css('--mute', '#BDBEB8')
    const cx = W / 2, cy = H / 2, u = Math.min(W, H)
    ctx.lineWidth = 1; ctx.strokeStyle = line
    for (let i = 1; i <= 4; i++) { ctx.beginPath(); ctx.arc(cx, cy, u * 0.11 * i, 0, 7); ctx.stroke() }
    ctx.beginPath(); ctx.moveTo(cx - u * 0.5, cy); ctx.lineTo(cx + u * 0.5, cy); ctx.moveTo(cx, cy - u * 0.5); ctx.lineTo(cx, cy + u * 0.5); ctx.stroke()
    // radar sweep
    const sw = (t * 0.6) % (Math.PI * 2)
    if (ctx.createConicGradient) { const g = ctx.createConicGradient(sw - 0.9, cx, cy); g.addColorStop(0, 'rgba(255,80,30,0)'); g.addColorStop(0.14, 'rgba(255,80,30,.16)'); g.addColorStop(0.1401, 'rgba(255,80,30,0)'); g.addColorStop(1, 'rgba(255,80,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, u * 0.5, sw - 0.9, sw); ctx.fill() }
    ctx.font = '700 14px "Söhne", Inter, Arial, sans-serif'; ctx.textBaseline = 'middle'
    const pts = nodes.map((n) => place(n, t))
    // faint links between neighbours that are close
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
      if (d < u * 0.34) { ctx.strokeStyle = `rgba(255,80,30,${0.5 * (1 - d / (u * 0.34))})`; ctx.beginPath(); ctx.moveTo(...pts[i]); ctx.lineTo(...pts[j]); ctx.stroke() }
    }
    nodes.forEach((n, i) => {
      const [x, y] = pts[i], on = i === sel, hot = on || i === hov || i === drag
      ctx.strokeStyle = hot ? '#FF501E' : line; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([])
      const ph = ((t * 0.35 + i * 0.37) % 1)
      ctx.fillStyle = '#FF501E'; ctx.beginPath(); ctx.arc(cx + (x - cx) * ph, cy + (y - cy) * ph, 2.4, 0, 7); ctx.fill()
      ctx.fillStyle = hot ? '#FF501E' : fg; ctx.beginPath(); ctx.arc(x, y, hot ? 8 : 4.8, 0, 7); ctx.fill()
      if (hot) { ctx.strokeStyle = '#FF501E'; ctx.beginPath(); ctx.arc(x, y, 16 + Math.sin(t * 6) * 2, 0, 7); ctx.stroke() }
      ctx.fillStyle = hot ? fg : mute; ctx.textAlign = x > cx ? 'left' : 'right'
      ctx.fillText(n.l, x + (x > cx ? 18 : -18), y)
    })
    const pr = 8 + Math.sin(t * 2.4) * 2
    ctx.fillStyle = '#FF501E'; ctx.beginPath(); ctx.arc(cx, cy, pr, 0, 7); ctx.fill()
    ctx.strokeStyle = '#FF501E'; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(cx, cy, pr + 10 + Math.sin(t * 2.4) * 4, 0, 7); ctx.stroke(); ctx.globalAlpha = 1
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText('You', cx, cy + 32)
  }
  gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); s.off(); offHint(); card.remove(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); removeEventListener('pointerup', up); cv.removeEventListener('pointerleave', leave); cv.removeEventListener('dblclick', dbl) }
}

/* =================== DISTRIBUTION: globe you can spin, hover and fire =================== */
const CITIES = [['Washington', 38.9, -77], ['Brussels', 50.8, 4.4], ['London', 51.5, -0.1], ['Tokyo', 35.7, 139.7], ['Sydney', -33.9, 151.2], ['Dubai', 25.2, 55.3], ['Berlin', 52.5, 13.4], ['Seoul', 37.6, 127], ['Warsaw', 52.2, 21], ['Canberra', -35.3, 149.1], ['Seattle', 47.6, -122.3], ['Singapore', 1.35, 103.8]]
export function globeViz(cv) {
  const s = fit(cv), ctx = s.ctx, box = cv.parentElement
  const N = 1500, pts = []
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]) }
  const ll = (lat, lon) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)] }
  const cs = CITIES.map(([n, a, b]) => ({ n, v: ll(a, b) }))
  const offHint = hint(box, 'Drag to spin. Click a city to send.')
  let T = 0, yaw = 0.6, pitch = 0.35, vyaw = 0.0025, drag = false, lx = 0, ly = 0, moved = 0, hov = -1, fired = -1, firedAt = -9
  const m = { x: -999, y: -999 }
  const rnd = () => Math.floor(Math.random() * cs.length)
  const arcs = Array.from({ length: 7 }, (_, i) => ({ a: rnd(), b: rnd(), t0: -i * 0.5, dur: 2.6, loop: true }))
  arcs.forEach((a) => { if (a.a === a.b) a.b = (a.b + 3) % cs.length })
  const rot = (p) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
    const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1]
    return [x, y * cp - z * sp, y * sp + z * cp]
  }
  const geo = () => { const R = Math.min(s.W, s.H) * 0.4; return { R, cx: s.W / 2, cy: s.H / 2 } }
  const project = (v) => { const { R, cx, cy } = geo(); const [x, y, z] = rot(v); return { x: cx + x * R, y: cy - y * R, z } }
  const pickCity = () => { let b = -1, bd = 18; cs.forEach((c, i) => { const p = project(c.v); if (p.z > 0.05) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < bd) { bd = d; b = i } } }); return b }
  const rect = () => cv.getBoundingClientRect()
  const down = (e) => { drag = true; moved = 0; lx = e.clientX; ly = e.clientY; vyaw = 0; cv.setPointerCapture?.(e.pointerId) }
  const move = (e) => {
    const r = rect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top
    if (!drag) { hov = pickCity(); return }
    const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy)
    yaw += dx * 0.006; vyaw = dx * 0.0016; pitch = clamp(pitch + dy * 0.004, -1, 1); lx = e.clientX; ly = e.clientY
  }
  const up = () => {
    if (drag && moved < 6 && hov >= 0) {
      fired = hov; firedAt = T
      const others = cs.map((_, i) => i).filter((i) => i !== hov).sort(() => Math.random() - 0.5).slice(0, 5)
      others.forEach((b, k) => arcs.push({ a: hov, b, t0: T + k * 0.12, dur: 1.5, loop: false }))
    }
    drag = false; if (Math.abs(vyaw) < 0.0004) vyaw = 0.0025
  }
  const leave = () => { hov = -1; m.x = m.y = -999 }
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); addEventListener('pointerup', up); cv.addEventListener('pointerleave', leave)
  cv.style.touchAction = 'pan-y'

  const tick = (t) => {
    T = t; const { W, H } = s; ctx.clearRect(0, 0, W, H)
    if (!drag) { yaw += vyaw; vyaw += (0.0025 - vyaw) * 0.015 }
    const { R, cx, cy } = geo()
    const fg = css('--fg', '#FFFFFF'), mute = css('--mute', '#BDBEB8')
    ctx.fillStyle = fg
    for (const p of pts) { const [x, y, z] = rot(p); if (z < -0.1) continue; ctx.globalAlpha = z > 0 ? 0.28 + z * 0.62 : 0.1; ctx.fillRect(cx + x * R, cy - y * R, 1.6, 1.6) }
    ctx.globalAlpha = 1; ctx.lineWidth = 1.3
    for (let k = arcs.length - 1; k >= 0; k--) {
      const a = arcs[k]
      if (a.loop && t > a.t0 + a.dur + 0.8) { a.a = rnd(); a.b = rnd(); if (a.a === a.b) a.b = (a.b + 5) % cs.length; a.t0 = t }
      if (!a.loop && t > a.t0 + a.dur + 0.8) { arcs.splice(k, 1); continue }
      const p = clamp((t - a.t0) / a.dur, 0, 1); if (t < a.t0) continue
      const A = cs[a.a].v, B = cs[a.b].v
      const dot = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)), sn = Math.sin(dot) || 1
      ctx.strokeStyle = '#FF501E'; ctx.beginPath(); let started = false, hx = 0, hy = 0, hv = false
      for (let i = 0; i <= 40; i++) {
        const f = i / 40; if (f > p) break
        const w1 = Math.sin((1 - f) * dot) / sn, w2 = Math.sin(f * dot) / sn, lift = 1 + Math.sin(f * Math.PI) * 0.22
        const v = [(A[0] * w1 + B[0] * w2) * lift, (A[1] * w1 + B[1] * w2) * lift, (A[2] * w1 + B[2] * w2) * lift]
        const [x, y, z] = rot(v); const px = cx + x * R, py = cy - y * R
        if (z < -0.05) { started = false; continue }
        if (!started) { ctx.moveTo(px, py); started = true } else ctx.lineTo(px, py)
        hx = px; hy = py; hv = true
      }
      const fade = t > a.t0 + a.dur ? Math.max(0, 1 - (t - a.t0 - a.dur) / 0.8) : 1
      ctx.globalAlpha = 0.9 * fade; ctx.stroke()
      if (hv && p < 1) { ctx.fillStyle = '#FF501E'; ctx.beginPath(); ctx.arc(hx, hy, 3, 0, 7); ctx.fill() }
      ctx.globalAlpha = 1
    }
    ctx.font = '700 14px "Söhne", Inter, Arial, sans-serif'; ctx.textBaseline = 'middle'
    cs.forEach((c, i) => {
      const p = project(c.v); if (p.z < 0) return
      const hot = i === hov, live = i === fired && t - firedAt < 2
      ctx.fillStyle = '#FF501E'; ctx.beginPath(); ctx.arc(p.x, p.y, hot ? 5.5 : 3, 0, 7); ctx.fill()
      const ring = ((t * 8) % 8) + (hot ? 4 : 0)
      ctx.strokeStyle = 'rgba(255,80,30,.55)'; ctx.globalAlpha = 1 - ((t * 8) % 8) / 8; ctx.beginPath(); ctx.arc(p.x, p.y, 6 + ring, 0, 7); ctx.stroke(); ctx.globalAlpha = 1
      if (hot || live) {
        const w = ctx.measureText(c.n).width + 16
        ctx.fillStyle = css('--bg', '#121211'); ctx.strokeStyle = '#FF501E'
        ctx.beginPath(); ctx.rect(p.x + 12, p.y - 11, w, 22); ctx.fill(); ctx.stroke()
        ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.fillText(c.n, p.x + 20, p.y)
      }
    })
    cv.dataset.cursor = hov >= 0 ? 'Fire' : 'Drag'
  }
  gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); s.off(); offHint(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); removeEventListener('pointerup', up); cv.removeEventListener('pointerleave', leave) }
}

/* =================== BRAND: variable-font specimen =================== */
const lum = (hex) => { const c = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
export function specimen(box) {
  const stage = box.querySelector('.specimen__stage'), g = box.querySelector('.specimen__glyph'), read = box.querySelector('.specimen__read')
  const txt = box.querySelector('.specimen__text')
  const chx = document.createElement('i'), chy = document.createElement('i'); chx.className = 'specimen__ch specimen__ch--x'; chy.className = 'specimen__ch specimen__ch--y'
  const lbx = document.createElement('b'), lby = document.createElement('b'); lbx.className = 'mono specimen__lb specimen__lb--x'; lby.className = 'mono specimen__lb specimen__lb--y'
  stage.append(chx, chy, lbx, lby)
  const offHint = hint(stage, 'Move to change the weight. Click to hold it.')
  const col = { ink: '#FFFFFF', ground: '#121211' }
  let axis = '', cr = '', locked = false
  const paint = () => {
    stage.style.background = col.ground; g.style.color = col.ink
    const r = contrast(col.ink, col.ground)
    cr = `${r.toFixed(1)}:1 ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA large' : 'too low'}`
    box.dataset.fail = r < 3 ? '1' : '0'
    chx.style.background = chy.style.background = lbx.style.color = lby.style.color = col.ink
  }
  const set = (wd, wt) => {
    g.style.fontWeight = Math.round(wt); g.style.letterSpacing = `${wd.toFixed(3)}em`
    axis = `Weight ${Math.round(wt)}, spacing ${(wd * 100).toFixed(1)}%`
    read.textContent = `${axis}, contrast ${cr}${locked ? ', locked' : ''}`
  }
  const cur = { wd: -0.045, wt: 900 }, tgt = { wd: -0.045, wt: 900 }
  let px = 0.5, py = 0.5, hovering = false
  const mv = (e) => {
    const r = stage.getBoundingClientRect()
    px = clamp((e.clientX - r.left) / r.width, 0, 1); py = clamp((e.clientY - r.top) / r.height, 0, 1); hovering = true
    if (!locked) { tgt.wt = 100 + px * 800; tgt.wd = -0.09 + (1 - py) * 0.13 }
    chx.style.left = `${px * 100}%`; chy.style.top = `${py * 100}%`
    lbx.style.left = `${px * 100}%`; lby.style.top = `${py * 100}%`
    lbx.textContent = `Weight ${Math.round(100 + px * 800)}`; lby.textContent = 'Spacing'
  }
  const lv = () => { hovering = false; if (!locked) { tgt.wd = -0.045; tgt.wt = 900 } }
  const click = () => { locked = !locked; stage.classList.toggle('is-locked', locked) }
  const tick = (t) => {
    if (!hovering && !locked) { tgt.wd = -0.045; tgt.wt = 550 + Math.sin(t * 0.9) * 350 }
    cur.wd += (tgt.wd - cur.wd) * 0.1; cur.wt += (tgt.wt - cur.wt) * 0.1; set(cur.wd, cur.wt)
  }
  const offs = []
  const on = (el, ev, fn) => { el.addEventListener(ev, fn); offs.push(() => el.removeEventListener(ev, fn)) }
  on(stage, 'pointermove', mv); on(stage, 'pointerleave', lv); on(stage, 'click', click)
  box.querySelectorAll('.specimen__sws').forEach((row) => {
    const key = row.dataset.target, pick = row.parentElement.querySelector('.specimen__pick')
    const mark = () => row.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c.toLowerCase() === col[key].toLowerCase())))
    on(row, 'click', (e) => { const b = e.target.closest('.sw'); if (!b) return; col[key] = b.dataset.c; pick.value = b.dataset.c; mark(); paint() })
    on(pick, 'input', () => { col[key] = pick.value; mark(); paint() })
    mark()
  })
  on(txt, 'input', () => {
    const v = txt.value.slice(0, 5) || 'Aa'
    g.textContent = v
    g.style.setProperty('--gs', v.length <= 2 ? 1 : v.length === 3 ? 0.74 : v.length === 4 ? 0.58 : 0.47)
  })
  paint()
  gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); offs.forEach((f) => f()); offHint(); chx.remove(); chy.remove(); lbx.remove(); lby.remove() }
}

/* =================== PRODUCTION: a camera you can pull focus on =================== */
export function filmViz(box) {
  const v = box.querySelector('video'), blur = box.querySelector('.film__blur'), foc = box.querySelector('.film__focus')
  const ap = box.querySelector('.film__ap'), tcEl = box.querySelector('.film__tc'), bar = box.querySelector('.film__scrub b'), rec = box.querySelector('.film__rec')
  const offHint = hint(box, 'Move to pull focus. Drag to scrub.')
  v.src = v.dataset.src; v.play().catch(() => {})
  let fx = 0.5, fy = 0.5, tx = 0.5, ty = 0.45, drag = false, moved = 0, paused = false
  const rect = () => box.getBoundingClientRect()
  const upd = (e) => { const r = rect(); tx = clamp((e.clientX - r.left) / r.width, 0, 1); ty = clamp((e.clientY - r.top) / r.height, 0, 1) }
  const down = (e) => { drag = true; moved = 0; upd(e); box.setPointerCapture?.(e.pointerId) }
  const move = (e) => {
    upd(e)
    if (drag) { moved += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0); if (moved > 6 && v.duration) { v.pause(); v.currentTime = tx * v.duration } }
  }
  const up = () => {
    if (drag && moved <= 6) { paused = !paused; paused ? v.pause() : v.play().catch(() => {}) }
    else if (drag && !paused) v.play().catch(() => {})
    drag = false
  }
  box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); addEventListener('pointerup', up)
  const tick = () => {
    fx += (tx - fx) * 0.14; fy += (ty - fy) * 0.14
    const r = rect(), f = 1.4 + fy * 9.6                       // aperture: top of frame = wide open
    const blurPx = clamp(15 - f * 1.15, 1.5, 14), radius = clamp(34 + f * 11, 50, 150)
    box.style.setProperty('--fx', `${fx * 100}%`); box.style.setProperty('--fy', `${fy * 100}%`)
    box.style.setProperty('--bl', `${blurPx.toFixed(1)}px`); box.style.setProperty('--fr', `${radius.toFixed(0)}px`)
    foc.style.left = `${fx * 100}%`; foc.style.top = `${fy * 100}%`
    ap.textContent = `f/${f.toFixed(1)}, 1/48, ISO ${Math.round(200 + fy * 1400)}`
    const t = v.currentTime || 0, fr = Math.floor(t * 24)
    tcEl.textContent = `00:${String(Math.floor(fr / 1440) % 60).padStart(2, '0')}:${String(Math.floor(fr / 24) % 60).padStart(2, '0')}:${String(fr % 24).padStart(2, '0')}`
    if (v.duration) bar.style.transform = `scaleX(${clamp(t / v.duration, 0, 1)})`
    rec.classList.toggle('is-paused', paused || v.paused)
    rec.lastChild.textContent = paused || v.paused ? 'PAUSE' : 'REC'
    void r
  }
  gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); v.pause(); offHint(); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
}
