// The logo as a machine. Every answer on the contact page adds a part, and every part shows what you said.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NoToneMapping, Group, Mesh, InstancedMesh, PlaneGeometry, CylinderGeometry, BoxGeometry, ShadowMaterial, MeshBasicMaterial, MeshStandardMaterial, DirectionalLight, HemisphereLight, CanvasTexture, Object3D, Vector2, Vector3, Box3, DoubleSide } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { quiet, studio } from './finish.js'
import { People } from './people.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (t) => t * t * (3 - 2 * t), rnd = (i, k) => { const x = Math.sin(i * 47.3 + k * 13.1) * 7351.9; return x - Math.floor(x) }
// the same numbers as render/devices.py: the mark is 128 wide, folds rise 3 for a run of 4
const K = 1.3 / 128, D = 0.3, Z0 = 0.05, FACE = D / 2, slope = (b, q) => { const x = (q * 32 - 48) * K, y = (88 - 32 * b) * K + Z0, s = q % 2 ? -0.75 : 0.75; return (a, c) => [x + a, y + c + s * a] }
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), get = (n) => loader.loadAsync(`/things/c-${n}.glb`).then((g) => g.scene)
// which part comes with which question
const PART = [['b0', 0, 0.15], ['b1', 0, 0.6], ['m0', 1, 0], ['m1', 2, 0], ['t0', 3, 0], ['t1', 4, 0], ['pole', 6, 0]], RIDE = { b0: ['key0', 'key1', 'key2', 'key3'], b1: ['key4', 'key5', 'key6', 'key7'], t0: ['sw0', 'sw1', 'sw2', 'sw3', 'sw4', 'sw5'], t1: ['dial', 'led0', 'led1', 'led2', 'led3', 'led4'] }
const BARS = 46, CROWD = 34, UP = 2.6, FLY = 1.15
export class Machine {
  static async make(canvas, o) { return new Machine(canvas, await get('machine'), o) }
  constructor(canvas, src, { phone, onLand, shift, spread = 1, right, cap = CROWD } = {}) {
    Object.assign(this, { canvas, phone, onLand, shift, cap, T: 0, yaw: 0, drag: 0, mx: 0, my: 0, px: 0, py: 0, hit: 0, sq: 0, sqv: 0, deep: 1, on: 0, party: 0, first: true }); this.d = { step: 0, need: [], have: [], text: '', out: '', aud: '', budget: -1, timing: -1, name: '', thing: '' }
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.shadowMap.enabled = true
    const s = (this.s = new Scene()); s.environment = studio(r); s.environmentIntensity = 0.62; this.cam = new PerspectiveCamera(24, 1, 0.1, 40)
    const l = new DirectionalLight('#fff', 1.7); l.position.set(-2.6, 4.6, 3.4); l.castShadow = true; l.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); Object.assign(l.shadow.camera, { left: -2.4, right: 2.4, top: 2.6, bottom: -1.8, near: 0.5, far: 12 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012; l.shadow.radius = 5; s.add(l, new HemisphereLight('#ffffff', '#ff6a3a', 0.55)) // the orange floor glows back into the white
    const f = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: 0.3 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f)
    const F = (this.F = quiet()), W = (this.w = new Group()), M = (this.m = new Group()); s.add(W); W.add(M); this.hot = new MeshBasicMaterial({ color: '#ff501e' })
    this.parts = {}; const take = (n) => { const o = src.getObjectByName(n); o.traverse((m) => { if (!m.isMesh) return; m.material = F[m.material.name] || F.shell; m.castShadow = m.receiveShadow = true }); const g = new Group(); g.add(o); return g } // held in a group, since a packed part carries its own offset
    const wire = new CylinderGeometry(0.005, 0.005, 6, 6), dark = (this.dark = new MeshStandardMaterial({ color: '#121211', roughness: 0.7 }))
    PART.forEach(([n, step, wait]) => {
      const g = new Group(), o = take(n), b = new Box3().setFromObject(o), c = b.getCenter(new Vector3()), ropes = new Group(); g.add(o); (RIDE[n] || []).forEach((k) => { const m = take(k); g.add(m); this.parts[k] = m })
      for (const dx of n === 'pole' ? [0] : [-0.2, 0.2]) { const w = new Mesh(wire, dark); w.position.set(c.x + dx, (n === 'pole' ? b.max.y : b.max.y - 0.75 * Math.abs(dx)) + 3, 0); ropes.add(w) } M.add(g, ropes); g.visible = ropes.visible = false
      this.parts[n] = Object.assign(o, { g, ropes, step, wait, t: 0, st: 0, sway: rnd(step, 4) * 6, c }) })
    this.keys = Array.from({ length: 8 }, (_, i) => ({ m: this.parts[`key${i}`], v: 0, vel: 0 })); this.sw = Array.from({ length: 6 }, (_, i) => ({ m: this.parts[`sw${i}`], v: 0, vel: 0 })); this.leds = Array.from({ length: 5 }, (_, i) => this.parts[`led${i}`])
    // the dial turns round its own middle
    { const [x, y] = slope(0, 2)(0, 0), p = new Group(), m = this.parts.dial; p.position.set(x, y, 0); m.parent.add(p); m.position.set(-x, -y, 0); p.add(m); this.dial = { p, v: -2.2, vel: 0 } }
    // the screen: one bar per letter
    this.bars = new InstancedMesh(new BoxGeometry(1, 1, 0.003), this.hot, BARS); this.bars.frustumCulled = false; this.parts.m0.g.add(this.bars); this.hs = new Float32Array(BARS); this.o = new Object3D()
    // the flag
    this.fc = document.createElement('canvas'); this.fc.width = 512; this.fc.height = 256; this.ft = new CanvasTexture(this.fc); this.ft.colorSpace = SRGBColorSpace; this.ft.anisotropy = 8; const fg = new PlaneGeometry(0.42, 0.21, 24, 6).translate(0.215, 0, 0); this.flag = new Mesh(fg, new MeshStandardMaterial({ map: this.ft, side: DoubleSide, roughness: 0.8 })); this.f0 = fg.attributes.position.array.slice(); this.flag.castShadow = true; const pc = this.parts.pole.c; this.flag.position.set(pc.x, 1.1875 + 0.31, 0); this.parts.pole.g.add(this.flag); this.sign('')
    // the crew, and the people who come to look
    this.pp = new People(CROWD, '#121211'); W.add(this.pp.mesh); this.pp.mesh.receiveShadow = false
    this.crowd = Array.from({ length: CROWD }, (_, i) => { const crew = i < 7, side = i % 2 ? 1 : -1, a = crew ? side * (0.75 + rnd(i, 1) * 0.55) : (rnd(i, 1) - 0.5) * 2.5, R = crew ? 0.82 + rnd(i, 2) * 0.2 : 0.95 + rnd(i, 2) * 0.55, out = 2.6 + rnd(i, 3) * 1.2, x = Math.sin(a) * R * 1.05 * spread, z = Math.cos(a) * R * (phone ? 0.72 : 0.95) + 0.05; return { crew, x, z, fx: right ? 2.1 + rnd(i, 3) * 1.2 : x + Math.sin(a) * out + (x < 0 ? -1.6 : 1.6), fz: right ? z * 0.5 - 0.3 : z + 0.3 * out, k: crew ? 1 : 0, sp: 0.75 + rnd(i, 5) * 0.4, ph: rnd(i, 6), size: 0.15 + rnd(i, 7) * 0.018, hop: 0, hv: 0, wait: rnd(i, 8) * 0.18 } })
    this.fit()
  }
  /** Everything the visitor has said so far. */
  set(d) {
    Object.assign(this.d, d); if (d.name !== undefined) this.sign(d.name); if (d.thing !== undefined && d.thing !== this.want) this.bring(d.thing)
  }
  async bring(n) { // something from your own industry, next to the machine
    this.want = n; if (this.guest) this.guest.leave = true; if (!n) return
    try { const o = await get(n); if (this.dead || this.want !== n) return; const F = this.F; o.traverse((m) => { if (!m.isMesh) return; m.material = F[m.material.name] || F.shell; m.castShadow = m.receiveShadow = true }); const b = new Box3().setFromObject(o), z = b.getSize(new Vector3()), c = b.getCenter(new Vector3()), k = Math.min(0.40 / z.y, 0.52 / Math.hypot(z.x, z.z)), g = new Group(), h = new Group(), w = new Mesh(new CylinderGeometry(0.005, 0.005, 6, 6), this.dark); o.position.set(-c.x, -b.min.y, -c.z); h.add(o); h.scale.setScalar(k); h.rotation.y = -0.1; g.add(h); w.position.y = z.y * k + 3; g.add(w); g.position.set(0.43, UP, 0.66); this.w.add(g); (this.guests ||= []).push((this.guest = { g, w, t: 0, down: false })) } catch (e) {}
  }
  sign(t) {
    const c = this.fc.getContext('2d'), s = (t || 'You').trim().split(/\s+/)[0].slice(0, 12); c.fillStyle = '#121211'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let z = 170; do { c.font = `900 ${z}px "Söhne", Arial, sans-serif`; z -= 6 } while (c.measureText(s).width > 420 && z > 40); c.fillText(s, 262, 134); this.ft.needsUpdate = true
  }
  fit() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.75)); this.r.setSize(w, h, false)
    const c = this.cam, a = w / h, tan = Math.tan(c.fov * Math.PI / 360), d = Math.max(2.02 / 2 / tan / a, (a > 1 ? 2.0 : 2.12) / 2 / tan * (this.phone ? 1.22 : 1)), e = 0.24; c.aspect = a; this.eye = new Vector3(0, Math.sin(e) * d, Math.cos(e) * d); this.look = new Vector3(0, this.phone ? 0.80 : a > 1 ? 0.74 : 0.62, 0); c.position.copy(this.eye).add(this.look); c.lookAt(this.look); if (this.shift) { const [x, y, z] = this.shift(w, h); c.zoom = z || 1; c.setViewOffset(w, h, -x * w, -y * h, w, h) } c.updateProjectionMatrix()
  }
  point(x, y) { this.mx = x; this.my = y }
  turn(dx) { this.drag = clamp(this.drag + dx * 3, -2.4, 2.4) }
  cheer() { this.party = 6 }
  thud(k) { this.sqv -= 0.9 * k; this.hit = Math.max(this.hit, k); for (const p of this.crowd) if (p.k > 0.9 && p.hop <= 0) p.hv = (0.55 + rnd(p.x * 9, this.T) * 0.45) * k; this.onLand?.(k) }
  tick(dt, still) {
    this.fit(); if (!this.W) return; dt = Math.min(dt, 0.05); this.T += dt; const T = this.T, d = this.d, end = d.step >= 7, spring = (o, to, k = 260, c = 20) => { if (still) { o.v = to; return } o.vel += ((to - o.v) * k - o.vel * c) * dt; o.v += o.vel * dt }
    // parts come down on two cables, hang still for a moment, and drop
    let slot = 0
    for (const [n] of PART) {
      const p = this.parts[n], want = d.step >= p.step, g = p.g
      if (still || (this.first && d.step > p.step)) { p.st = want ? 2 : 0; g.position.y = 0; g.rotation.z = 0; g.visible = want; p.ropes.visible = false; continue }
      if (want && p.st === 0) { p.st = 1; p.t = -p.wait - slot * 0.35; slot++ } else if (!want && p.st > 0 && p.st < 3) { p.st = 3; p.t = -(6 - p.step) * 0.02 }
      if (p.st === 1) { p.t += dt / FLY; const t = clamp(p.t), hang = 0.13, y = t < 0.78 ? hang + UP * (1 - sm(1 - (1 - t / 0.78) ** 2.2)) : hang * (1 - ((t - 0.78) / 0.22) ** 2.2), sway = Math.sin(T * 3.1 + p.sway) * 0.035 * clamp(y / 0.5); g.visible = p.t > 0; p.ropes.visible = g.visible; g.position.set(sway * 0.8, y, 0); g.rotation.z = sway * 0.6; p.ropes.position.copy(g.position); if (t >= 1) { p.st = 2; p.t = 0; g.position.set(0, 0, 0); g.rotation.z = 0; this.thud(n === 'pole' ? 0.25 : 1) } }
      else if (p.st === 2) { if (p.ropes.visible) { p.t += dt; p.ropes.position.y = 5 * p.t * p.t; if (p.t > 1) p.ropes.visible = false } }
      else if (p.st === 3) { p.t += dt / 0.55; const t = clamp(p.t); g.position.y = UP * t * t; p.ropes.position.copy(g.position); p.ropes.visible = true; if (t >= 1) { p.st = 0; g.visible = p.ropes.visible = false } }
    }
    this.first = false
    // keys, switches, dial, lights
    const lit = clamp((this.on += ((end ? 1 : 0) - this.on) * (still ? 1 : 1 - Math.exp(-dt * 3)))), run = (T * 7) | 0
    this.keys.forEach((k, i) => { const on = !!d.need[i], wave = end && !on && !still && (run % 14) === i; spring(k, on ? 1 : 0, 420, 24); k.m.position.z = -0.014 * k.v; const c = on || wave ? 'ember' : 'shell'; if (k.c !== c) { k.c = c; k.m.traverse((m) => { if (m.isMesh) m.material = this.F[c] }) } })
    this.sw.forEach((k, i) => { const on = !!d.have[i]; spring(k, on ? 1 : 0, 300, 20); k.m.position.y = 0.092 * k.v; const c = on ? 'ember' : 'shell'; if (k.c !== c) { k.c = c; k.m.traverse((m) => { if (m.isMesh) m.material = this.F[c] }) } })
    const b = d.budget; spring(this.dial, b < 0 ? 2.2 : b > 4 ? Math.sin(T * 1.4) * (still ? 0 : 0.7) : 2.2 - b * 1.1, 90, 11); this.dial.p.rotation.z = this.dial.v
    const mass = { v: this.deep, vel: this.dv || 0 }; spring(mass, b < 0 || b > 4 ? 1 : 0.72 + b * 0.24, 120, 12); this.deep = mass.v; this.dv = mass.vel
    this.leds.forEach((m, i) => { const n = d.timing < 0 ? 0 : d.timing === 4 ? (still ? 1 : 1 + (((T * 3) | 0) % 5)) : 5 - d.timing; m.visible = d.timing === 4 ? i === n - 1 : i < n })
    // your own words, as sound
    const t = d.text, L = t.length, ph = T * (1.2 + lit * 2.4)
    for (let i = 0; i < BARS; i++) {
      const q = i < BARS / 2 ? 0 : 1, a = ((i % (BARS / 2)) + 0.5) / (BARS / 2) * 0.27 - 0.135, [x, y] = slope(1, q)(a, 0); let h = 0.05
      if (L) { const j = L <= BARS ? i - ((BARS - L) >> 1) : Math.floor(i / BARS * L), ch = j >= 0 && j < L ? t.charCodeAt(j) : 32; h = ch === 32 ? 0.05 : 0.25 + ((ch * 37) % 61) / 61 * 0.65 } else h = 0.08 + 0.06 * Math.sin(i * 0.7)
      if (!still) h *= 0.82 + 0.18 * Math.sin(ph * 3 + i * 0.9) + lit * 0.28 * Math.sin(ph * 5 - i * 0.55); this.hs[i] += (h - this.hs[i]) * (still ? 1 : 1 - Math.exp(-dt * 11))
      this.o.position.set(x, y, FACE + 0.016); this.o.scale.set(0.0062, Math.max(0.007, this.hs[i] * 0.150), 1); this.o.updateMatrix(); this.bars.setMatrixAt(i, this.o.matrix)
    }
    this.bars.instanceMatrix.needsUpdate = true
    // what your industry makes
    this.guests = (this.guests || []).filter((q) => { const gone = q.leave || d.step < 3, y = q.g.position.y; if (still) { q.g.position.y = gone ? 9 : 0; q.w.visible = false } else if (gone) { q.v = (q.v || 0) + dt * 9; q.g.position.y = Math.min(UP + 1, y + q.v * dt); q.w.visible = true; q.w.position.y = Math.min(q.w.position.y, 4); q.down = false; q.t = 0 } else if (!q.down) { q.v = 0; q.t += dt / 1.0; const e = clamp(q.t); q.g.position.y = e < 0.8 ? 0.1 + UP * (1 - e / 0.8) ** 2.2 : 0.1 * (1 - ((e - 0.8) / 0.2) ** 2); q.g.rotation.y = Math.sin(e * 5) * 0.12 * (1 - e); if (e >= 1) { q.down = true; q.up = 0; this.thud(0.55) } } else if (q.w.visible) { q.up += dt; q.w.position.y += 10 * q.up * dt; if (q.up > 0.9) q.w.visible = false } if (q.leave && q.g.position.y >= UP) { this.w.remove(q.g); q.g.traverse((m) => m.geometry?.dispose()); return false } return true })
    // flag
    if (this.parts.pole.g.visible) { const p = this.flag.geometry.attributes.position, a = p.array, z = this.f0; for (let i = 0; i < a.length; i += 3) { const u = z[i] / 0.42; a[i + 2] = still ? Math.sin(u * 5) * 0.012 * u : Math.sin(u * 7 - T * 6) * 0.030 * u + Math.sin(u * 3 - T * 3.4) * 0.014 * u; a[i + 1] = z[i + 1] - 0.016 * u * u } p.needsUpdate = true; this.flag.geometry.computeVertexNormals() }
    // the crowd grows with who it's for
    const n = 7 + (d.step >= 2 ? 5 + Math.min(16, Math.round((d.out.length + d.aud.length * 1.6) / 6)) : 0) + (end ? 8 : 0), top = Math.min(n, this.cap); this.party = Math.max(0, this.party - dt)
    this.crowd.forEach((p, i) => {
      const in_ = i < top, was = p.k; if (still) p.k = in_ ? 1 : 0; else if (in_) { p.wait -= p.k ? 0 : dt; if (p.wait <= 0) p.k = Math.min(1, p.k + dt * p.sp / 3.2) } else { p.k = Math.max(0, p.k - dt * p.sp / 2.4); if (!p.k) p.wait = rnd(i, 8) * 0.18 }
      const e = p.k, mv = was !== p.k, x = p.fx + (p.x - p.fx) * e, z = p.fz + (p.z - p.fz) * e; if (mv) p.ph += dt * p.sp * 1.5; if (this.party > 0 && e > 0.9 && p.hop <= 0 && rnd(i, (T * 4) | 0) > 0.7) p.hv = 0.75
      p.hv -= 3.4 * dt; p.hop = Math.max(0, p.hop + p.hv * dt); if (!p.hop && p.hv < 0) p.hv = 0; const back = Math.atan2(-x, -z), face = mv ? (in_ ? Math.atan2(p.x - p.fx, p.z - p.fz) : Math.atan2(p.fx - p.x, p.fz - p.z)) : back + Math.sin(T * 0.4 + i) * 0.15
      this.pp.set(i, x, e > 0 ? p.hop : -9, z, face, p.size, p.ph, mv ? 0.7 : 0.03, !mv && (end || p.hop > 0.03) && (i % 3 !== 1) ? 2 : 0) }); this.pp.flush()
    // the whole thing gives a little when something heavy lands
    this.sqv += (-this.sq * 420 - this.sqv * 17) * dt; this.sq += this.sqv * dt; if (still) this.sq = 0; this.m.scale.set(1 - this.sq * 0.25, 1 + this.sq * 0.5, this.deep)
    this.px += (this.mx - this.px) * 0.06; this.py += (this.my - this.py) * 0.06; this.w.rotation.y = -0.36 + this.px * 0.28 + this.drag + (still ? 0 : Math.sin(T * 0.3) * 0.07); this.hit *= Math.exp(-dt * 9); this.cam.position.copy(this.eye).add(this.look); this.cam.position.y += this.py * -0.16 + (still ? 0 : Math.sin(T * 70) * 0.006 * this.hit); this.cam.lookAt(this.look)
    this.r.render(this.s, this.cam)
  }
  destroy() { this.dead = true; this.s.traverse((o) => { o.geometry?.dispose() }); Object.values(this.F).forEach((m) => m.dispose()); [this.hot, this.dark, this.flag.material].forEach((m) => m.dispose()); this.ft.dispose(); this.s.environment?.dispose(); this.r.dispose(); this.r.forceContextLoss() }
}
