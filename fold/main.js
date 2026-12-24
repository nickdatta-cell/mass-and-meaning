import './style.css'
import { WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, SRGBColorSpace, NoToneMapping, Mesh, Group, BoxGeometry, PlaneGeometry, BufferGeometry, BufferAttribute, MeshBasicMaterial, MeshPhysicalMaterial, ShadowMaterial, DirectionalLight, CanvasTexture, Color, BackSide, RepeatWrapping, DynamicDrawUsage } from 'three'
import * as sound from './sound.js'
const $ = (s) => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, red = matchMedia('(prefers-reduced-motion: reduce)').matches
// One sheet, 600 x 250 x 1 mm. Mass is the real density of each material. Type weight follows it.
const VOL = 0.6 * 0.25 * 0.001
const M = [
  { n: 'Paper', rho: 800, w: 200, bg: '#FF501E', fg: '#121211', base: '#f6f4ef', ink: '#121211', rough: 0.92, metal: 0, grain: 'fiber', bump: 1.1, k: 95, c: 9, soft: 0.05, hiss: 3400, q: 0.7, rub: 0.13, ring: [[180, 0.1, 0.07]] },
  { n: 'Rubber', rho: 1200, w: 300, bg: '#E9EAE6', fg: '#121211', base: '#FF501E', ink: '#121211', rough: 0.55, metal: 0, coat: 0.25, grain: 'fine', bump: 0.5, k: 120, c: 4.6, soft: 0.2, hiss: 420, q: 2, rub: 0.1, ring: [[92, 0.7, 0.22], [140, 0.25, 0.14]] },
  { n: 'Concrete', rho: 2400, w: 500, bg: '#BDBEB8', fg: '#121211', base: '#a5a49e', ink: '#1c1c1a', rough: 1, metal: 0, grain: 'pits', bump: 5, k: 46, c: 12, soft: 0.02, hiss: 900, q: 0.6, rub: 0.3, ring: [[62, 0.9, 0.2], [118, 0.35, 0.1]] },
  { n: 'Glass', rho: 2500, w: 600, bg: '#121211', fg: '#ffffff', base: '#cfe3df', ink: '#ffffff', rough: 0.04, metal: 0, coat: 1, glass: 0.2, grain: 'none', bump: 0, k: 60, c: 8, soft: 0.008, hiss: 6200, q: 5, rub: 0.03, ring: [[1760, 0.2, 1.1], [2637, 0.14, 0.8], [4310, 0.07, 0.5]] },
  { n: 'Steel', rho: 7850, w: 800, bg: '#FF501E', fg: '#121211', base: '#8e9092', ink: '#17181a', rough: 0.3, metal: 1, grain: 'brush', bump: 0.6, k: 30, c: 5.2, soft: 0.016, hiss: 2100, q: 4, rub: 0.12, ring: [[196, 0.5, 1.9], [523, 0.26, 1.5], [1174, 0.16, 1.1], [2310, 0.08, 0.7]] },
  { n: 'Gold', rho: 19300, w: 900, bg: '#3D1008', fg: '#ffffff', base: '#f2b04a', ink: '#3D1008', rough: 0.2, metal: 1, grain: 'fine', bump: 0.35, k: 17, c: 6, soft: 0.03, hiss: 1200, q: 3, rub: 0.08, ring: [[55, 1, 0.9], [311, 0.3, 2.2], [622, 0.12, 1.6]] },
]
// ------------------------------------------------------------------ stage
const cv = $('#c'), R = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.outputColorSpace = SRGBColorSpace; R.toneMapping = NoToneMapping; R.shadowMap.enabled = true;
const S = new Scene(), cam = new PerspectiveCamera(22, 1, 1, 80), G = new Group(); S.add(G)
{ const room = new Scene(), b = new BoxGeometry(1, 1, 1), add = (c, k, s, p, side = 0) => { const m = new Mesh(b, new MeshBasicMaterial({ color: c, side })); m.material.color.multiplyScalar(k); m.scale.set(...s); m.position.set(...p); room.add(m) }
  add('#b0ada7', 0.78, [24, 16, 24], [0, 0, 0], BackSide); add('#fff', 9, [9, 0.2, 3], [-2, 7.4, 3]); add('#fff', 6, [0.2, 9, 2.2], [-11, 0, 4]); add('#fff', 2.6, [0.2, 9, 1.2], [11, 1, 5]); add('#ffb89c', 2, [12, 0.2, 4], [0, -7.4, 4]); add('#fff', 1.05, [7.4, 12, 0.2], [-4.4, 0.6, 11.4]); add('#fff', 1.5, [2.6, 12, 0.2], [3.6, 0.6, 11.4]); add('#fff', 0.9, [3, 12, 0.2], [8, 0.6, 11.4]); add('#fff', 1.7, [0.2, 12, 4], [-11.2, 0.6, 8]); add('#fff', 1.2, [0.2, 12, 5], [11.2, 0.6, 9])
  const p = new PMREMGenerator(R); S.environment = p.fromScene(room, 0.02).texture; p.dispose() }
const key = new DirectionalLight('#fff', 2.1); key.position.set(-7, 9, 11); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 40 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.025; key.shadow.radius = 5; S.add(key)
const wall = new Mesh(new PlaneGeometry(60, 40), new ShadowMaterial({ opacity: 0.3 })); wall.position.z = -1.7; wall.receiveShadow = true; S.add(wall)
// ------------------------------------------------------------------ one sheet, two cuts, three folds. Full fold is the mark, exactly.
const EL = 0.6109, TH = Math.atan(0.75 / Math.sin(EL)), L = 1 / Math.cos(TH), H = 0.75 / Math.cos(EL), PITCH = 1 / Math.cos(EL), LEN = 4 * L, T = 0.045, N = 220
const strips = [0, 1, 2].map((b) => {
  const pos = new Float32Array((N + 1) * 8 * 3), nor = new Float32Array(pos.length), uv = new Float32Array((N + 1) * 16), ix = []
  for (let i = 0; i <= N; i++) for (let k = 0; k < 8; k++) { const top = [1, 0, 1, 0, 1, 1, 0, 0][k], j = (i * 8 + k) * 2; uv[j] = i / N; uv[j + 1] = 1 - (b + 1 - top) / 3 }
  for (let i = 0; i < N; i++) { const a = i * 8, c = a + 8, q = (p, r, s, t) => ix.push(p, r, s, r, t, s); q(a + 1, c + 1, a, c); q(c + 3, a + 3, c + 2, a + 2); q(a + 4, c + 4, a + 5, c + 5); q(a + 7, c + 7, a + 6, c + 6) }
  // the two ends
  const e = N * 8; ix.push(3, 1, 2, 1, 0, 2, e + 1, e + 3, e, e + 3, e + 2, e)
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3).setUsage(DynamicDrawUsage)); g.setAttribute('normal', new BufferAttribute(nor, 3).setUsage(DynamicDrawUsage)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(ix)
  return { g, pos, nor }
})
const mat = new MeshPhysicalMaterial({ side: 2, shadowSide: 1 }); strips.forEach((s) => { const m = new Mesh(s.g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m) })
// ------------------------------------------------------------------ what it's made of, and what's printed on it
const PW = 2400, PH = Math.round(PW * 3 * H / LEN), print = document.createElement('canvas'); print.width = PW; print.height = PH; const px = print.getContext('2d'), tex = new CanvasTexture(print); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8
const grains = {}
function grain(kind) {
  if (grains[kind]) return grains[kind]; const c = document.createElement('canvas'), n = 512; c.width = c.height = n; const x = c.getContext('2d'), r = Math.random; x.fillStyle = '#808080'; x.fillRect(0, 0, n, n)
  if (kind === 'fiber') for (let i = 0; i < 5200; i++) { x.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.14})`; x.lineWidth = 0.6 + r(); const a = r() * n, b = r() * n, t = r() * 6.3, l = 6 + r() * 22; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(t) * l, b + Math.sin(t) * l, a + Math.cos(t + 0.7) * l * 1.5, b + Math.sin(t + 0.7) * l * 1.5); x.stroke() }
  if (kind === 'brush') for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.11})`; x.fillRect(r() * n - 150, r() * n, 80 + r() * 380, 1) }
  if (kind === 'pits') { for (let i = 0; i < 16000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.2})`; const s = r() * 3; x.fillRect(r() * n, r() * n, s, s) } for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; x.beginPath(); x.ellipse(r() * n, r() * n, 0.6 + r() * 3.4, 0.6 + r() * 2.6, r() * 3, 0, 6.3); x.fill() } }
  if (kind === 'fine') for (let i = 0; i < 16000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.12})`; x.fillRect(r() * n, r() * n, 1.4, 1.4) }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(5, 2); t.anisotropy = 8; return (grains[kind] = t)
}
let cur = M[0], words = 'Giving weight to ideas'
function draw() {
  const m = cur; px.globalAlpha = 1; px.clearRect(0, 0, PW, PH); px.globalAlpha = m.glass || 1; px.fillStyle = m.base; px.fillRect(0, 0, PW, PH); px.globalAlpha = 1
  if (m.grain === 'pits') { px.globalAlpha = 0.5; for (let i = 0; i < 260; i++) { const g = px.createRadialGradient(0, 0, 0, 0, 0, 1), s = 60 + Math.random() * 260; g.addColorStop(0, Math.random() < 0.5 ? 'rgba(60,60,56,.13)' : 'rgba(225,224,216,.15)'); g.addColorStop(1, 'transparent'); px.save(); px.translate(Math.random() * PW, Math.random() * PH); px.scale(s, s * 0.6); px.fillStyle = g; px.fillRect(-1, -1, 2, 2); px.restore() } px.globalAlpha = 1 }
  // the biggest size at which the words fill the sheet
  const t = words.trim() || ' ', ws = t.split(/\s+/), mg = PW * 0.035; let best = { s: 0 }
  const f = (s) => `${m.w} ${s}px "Söhne"`; px.font = f(100); try { px.letterSpacing = '-4.5px' } catch (e) {}
  for (let n = 1; n <= Math.min(4, ws.length); n++) { let lines = null, wide = 1e9; const cut = (i, left, acc) => { if (left === 1) { const all = [...acc, ws.slice(i).join(' ')], w = Math.max(...all.map((l) => px.measureText(l).width)); if (w < wide) { wide = w; lines = all } return } for (let j = i + 1; j <= ws.length - left + 1; j++) cut(j, left - 1, [...acc, ws.slice(i, j).join(' ')]) }; cut(0, n, []); const s = Math.min((PW - mg * 2) / wide * 100, (PH - mg * 1.5) / (lines.length * 0.84 + 0.1)); if (s > best.s) best = { s, lines } }
  px.font = f(best.s); try { px.letterSpacing = `${-0.045 * best.s}px` } catch (e) {} px.fillStyle = m.ink; px.textBaseline = 'alphabetic'; const h = best.lines.length * best.s * 0.84, y = (PH - h) / 2 + best.s * 0.72; best.lines.forEach((l, i) => px.fillText(l, mg * 0.8, y + i * best.s * 0.84)); tex.needsUpdate = true
}
const mix = new Color()
function use(m, quiet) {
  cur = m; Object.assign(mat, { map: tex, roughness: m.rough, metalness: m.metal, clearcoat: m.coat || 0, clearcoatRoughness: 0.12, bumpMap: m.grain === 'none' ? null : grain(m.grain), bumpScale: m.bump, transparent: !!m.glass, depthWrite: !m.glass, envMapIntensity: m.metal ? 1.3 : m.glass ? 0.6 : 0.13 }); mat.needsUpdate = true; draw()
  document.body.style.setProperty('--fg', m.fg); goal.set(m.bg); wall.material.opacity = m.bg === '#121211' ? 0.6 : 0.3
  if (!quiet) { hit = Math.min(1, 0.25 + m.rho / 12000); vy -= 0.4 + m.rho / 9000; sound.land(m, 0.55) }
}
// ------------------------------------------------------------------ the feel: three creases on springs, each following the one your hand is nearest
const goal = new Color(M[0].bg), back = new Color(M[0].bg), th = [0, 0, 0], tv = [0, 0, 0]; let to = 0, held = false, hit = 0, vy = 0, y = red ? 0 : 6, side = 0, landed = false, tx = 0, ty = 0, rx = 0, ry = 0, shown = 0
function shape(time) {
  const f = th, open = clamp((f[0] + f[1] + f[2]) / 3, 0, 1.15), e = open * open * (3 - 2 * Math.min(1, open)), pitch = lerp(H, PITCH, clamp(e)), ds = LEN / N, soft = cur.soft + 0.012
  const xs = new Float32Array(N + 1), zs = new Float32Array(N + 1), as = new Float32Array(N + 1); let x = 0, z = 0
  for (let i = 0; i <= N; i++) {
    const s = i * ds, u = s / L; let a = 0; const amp = [f[0], (f[0] + f[1]) / 2, (f[1] + f[2]) / 2, f[2]], p = Math.min(3, Math.floor(u)), sg = p % 2 ? -1 : 1; a = sg * amp[p]
    const near = Math.round(u); if (near > 0 && near < 4) { const d = (u - near) / (soft * 2.2), w = 0.5 + 0.5 * Math.tanh(d * 2), l = (near % 2 ? 1 : -1) * amp[near - 1], r = -(near % 2 ? 1 : -1) * amp[near]; a = lerp(l, r, w) }
    a *= TH; a += (1 - clamp(open)) * Math.sin(s * 1.1 + time * 0.9) * 0.05 * (800 / cur.rho) ** 0.6 * (red ? 0 : 1)
    as[i] = a; xs[i] = x; zs[i] = z; x += Math.cos(a) * ds; z -= Math.sin(a) * ds
  }
  let mz = 0; for (let i = 0; i <= N; i++) mz += zs[i] / (N + 1); const mx = xs[N] / 2, t = T / 2
  strips.forEach((st, b) => {
    const yc = (1 - b) * pitch, P = st.pos, Q = st.nor
    for (let i = 0; i <= N; i++) { const nx = Math.sin(as[i]), nz = Math.cos(as[i]), X = xs[i] - mx, Z = zs[i] - mz; for (let k = 0; k < 8; k++) { const up = k === 0 || k === 2 || k === 4 || k === 5 ? 1 : -1, fr = k === 0 || k === 1 || k === 4 || k === 6 ? 1 : -1, j = (i * 8 + k) * 3; P[j] = X + nx * t * fr; P[j + 1] = yc + up * H / 2; P[j + 2] = Z + nz * t * fr; if (k < 4) { Q[j] = nx * fr; Q[j + 1] = 0; Q[j + 2] = nz * fr } else { Q[j] = 0; Q[j + 1] = up; Q[j + 2] = 0 } } }
    st.g.attributes.position.needsUpdate = st.g.attributes.normal.needsUpdate = true
  }); return clamp(e, 0, 1.1)
}
let W = 0, HH = 0
function fit() { const w = innerWidth, h = innerHeight; if (w === W && h === HH) return; W = w; HH = h; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); const a = w / h, ui = $('#ui').offsetHeight; cam.aspect = a; const t = Math.tan(cam.fov * Math.PI / 360); cam.position.z = Math.max(LEN * (a < 0.8 ? 1.07 : 1.14) / 2 / t / a, 4.75 / 2 / t / (1 - ui / h) * 0.96); cam.setViewOffset(w, h, 0, ui * 0.44, w, h); cam.updateProjectionMatrix() }
let last = performance.now()
function frame(now) {
  requestAnimationFrame(frame); fit(); let dt = Math.min(0.05, (now - last) / 1000); last = now; const m = cur, step = 4, h = dt / step; let speed = 0
  for (let s = 0; s < step; s++) for (let i = 0; i < 3; i++) {
    const lead = side < 0 ? i : 2 - i, tgt = lead === 0 ? to : lerp(to, th[side < 0 ? i - 1 : i + 1], 0.55); let k = m.k, c = m.c; if (held) { k *= 2.2; c *= 1.9 } if (red) { th[i] = to; tv[i] = 0; continue }
    tv[i] += (k * (tgt - th[i]) - c * tv[i]) * h; th[i] += tv[i] * h; if (th[i] > 1 && tv[i] > 0) { if (!landed && tv[i] > 0.25) { landed = true; const p = clamp(tv[i] / 3, 0.25, 1); hit = Math.max(hit, p * clamp(m.rho / 9000, 0.12, 1)); sound.land(m, p) } tv[i] *= -0.28; th[i] = 1 } if (th[i] < -0.02) { th[i] = -0.02; tv[i] *= -0.2 } speed += Math.abs(tv[i]) / 12
  }
  if ((th[0] + th[1] + th[2]) / 3 < 0.8) landed = false
  sound.move(speed, m); if (y !== 0 || vy !== 0) { vy -= y * 60 * dt; vy *= Math.exp(-dt * (5 + m.rho / 4000)); y += vy * dt; if (Math.abs(y) < 0.0005 && Math.abs(vy) < 0.001) y = vy = 0 }
  hit *= Math.exp(-dt * 7); const e = shape(now / 1000); rx += (tx - rx) * 0.06; ry += (ty - ry) * 0.06
  G.rotation.set(EL * e + ry * 0.1 * (1 - e * 0.5), rx * 0.24, 0); G.position.set(0, y, 0)
  const q = red ? 0 : hit * 0.07; cam.position.x = Math.sin(now * 0.09) * q; cam.position.y = Math.cos(now * 0.117) * q; back.lerp(goal, 1 - Math.exp(-dt * 7)); document.body.style.setProperty('--bg', `#${back.getHexString()}`)
  shown += (m.rho * VOL - shown) * (1 - Math.exp(-dt * 6)); $('#kg').textContent = shown < 0.9995 ? `${Math.round(shown * 1000)} g` : `${shown.toFixed(2)} kg`
  R.render(S, cam)
}
// ------------------------------------------------------------------ hands
let sx = 0, s0 = 0, moved = 0, lt = 0, lv = 0, lx = 0, touched = false
const used = () => { if (!touched) { touched = true; $('#cue').classList.add('off') } }, label = () => { $('#fold').textContent = to > 0.5 ? 'Unfold' : 'Fold' }
const flip = () => { used(); to = to > 0.5 ? 0 : 1; side = side || -1; label() }
cv.addEventListener('pointerdown', (e) => { held = true; cv.setPointerCapture(e.pointerId); cv.classList.add('is-held'); sx = lx = e.clientX; s0 = to; moved = 0; lv = 0; lt = e.timeStamp; side = e.clientX < innerWidth / 2 ? -1 : 1 })
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || held) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1 } if (!held) return; const dx = (e.clientX - sx) * -side; moved = Math.max(moved, Math.abs(dx)); to = clamp(s0 + dx / Math.min(520, innerWidth * 0.55), 0, 1); lv = (e.clientX - lx) * -side / Math.max(1, e.timeStamp - lt); lx = e.clientX; lt = e.timeStamp; if (moved > 12) used() })
const up = () => { if (!held) return; held = false; cv.classList.remove('is-held'); if (moved < 6) flip(); else { to = lv > 0.35 ? 1 : lv < -0.35 ? 0 : to > 0.42 ? 1 : 0; label() } }
addEventListener('pointerup', up); addEventListener('pointercancel', up); $('#fold').addEventListener('click', flip)
$('#mats').innerHTML = M.map((m, i) => `<label><input type="radio" name="m" value="${i}"${i ? '' : ' checked'}><span style="font-weight:${m.w}">${m.n}</span></label>`).join('')
$('#mats').addEventListener('change', (e) => { use(M[+e.target.value]); e.target.parentElement.scrollIntoView({ inline: 'center', block: 'nearest', behavior: red ? 'auto' : 'smooth' }) })
$('#say').addEventListener('input', (e) => { words = e.target.value; draw(); if (to > 0.5) { to = 0; label() } }); $('#say').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.target.blur(); flip() } })
let on = false; $('#snd').addEventListener('click', (e) => { on = !on; on ? sound.start() : sound.stop(); e.currentTarget.textContent = on ? 'Sound on' : 'Sound off'; e.currentTarget.setAttribute('aria-pressed', on) })
Promise.all([...new Set(M.map((m) => m.w))].map((w) => document.fonts.load(`${w} 80px "Söhne"`))).then(() => { use(M[0], true); requestAnimationFrame((t) => { last = t; frame(t) }); if (!red) { setTimeout(() => { if (!touched) { side = -1; to = 0.34 } }, 1500); setTimeout(() => { if (!touched && !held) to = 0 }, 2300) } })
window.__fold = { set: (i, f) => { document.querySelectorAll('#mats input')[i].click(); touched = true; $('#cue').classList.add('off'); side = -1; to = f; label() } }
