// All projects, on the logo wrapped into a drum: three folded bands, one above the other. It can also unroll into an endless wall.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NoToneMapping, Mesh, PlaneGeometry, BoxGeometry, MeshStandardMaterial, ShaderMaterial, ShadowMaterial, DirectionalLight, HemisphereLight, TextureLoader, Color, Fog, Vector2, Vector3, InstancedMesh, Object3D, Raycaster } from 'three'
import { People } from '../three/people.js'
import { cast, PIC } from './world.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), mod = (a, n) => ((a % n) + n) % n, V = (x, y, z) => new Vector3(x, y, z)
const COLS = 14, ROWS = 5, L = 1.78, FOLD = 0.4, AMP = L * Math.sin(FOLD) / 2, PITCH = L * Math.cos(FOLD), R = COLS * PITCH / (2 * Math.PI), TIER = 4 / 3, MID = 0.5 + TIER
export class Drum {
  constructor(canvas, { projects, phone, start = 0, flat = false }) {
    Object.assign(this, { canvas, phone, n: projects.length, projects, t: 0, s: start, to: start, y: 0, yTo: 0, m: flat ? 1 : 0, flat, out: 1, far: 1, look: new Vector2(), lk: new Vector2(), header: null, hover: null, open: null, own: [0, 0, 0, 0, 0], ownTo: [0, 0, 0, 0, 0], next: 3, p: 0, back: 1 })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.shadowMap.enabled = true
    this.sc = new Scene(); this.bg = new Color('#FF501E'); this.sc.background = this.bg; this.sc.fog = new Fog(this.bg, 10, 40); this.cam = new PerspectiveCamera(40, 1, 0.05, 80)
    const sun = (this.sun = new DirectionalLight('#fff', 2.9)); sun.position.set(-5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 34 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; this.sc.add(sun, sun.target, new HemisphereLight('#fff', '#FF501E', 1.7)); sun.target.position.set(0, 1.4, -R)
    this.floor = new Mesh(new PlaneGeometry(120, 120), new ShadowMaterial({ opacity: 0.32, transparent: true })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; this.floor.material.fog = false; this.sc.add(this.floor)
    this.walls = new InstancedMesh(new BoxGeometry(1, 1, 0.05), new MeshStandardMaterial({ color: '#262623', roughness: 0.86, metalness: 0.05, map: cast() }), COLS * ROWS); this.walls.castShadow = this.walls.receiveShadow = true; this.walls.frustumCulled = false; this.sc.add(this.walls); this.o = new Object3D()
    this.load = new TextureLoader(); this.tex = new Map(); const g = new PlaneGeometry(1, 1, 24, 14)
    this.pics = Array.from({ length: COLS * ROWS }, (_, i) => { const m = new Mesh(g, new ShaderMaterial({ vertexShader: PIC.v, fragmentShader: PIC.f, uniforms: { t: { value: null }, uI: { value: new Vector2(16, 9) }, uP: { value: new Vector2(0.5, 0.5) }, uH: { value: 0 }, uA: { value: L }, uR: { value: 0 }, uN: { value: 4 }, uF: { value: 0.02 }, uS: { value: 0 }, uL: { value: 0 }, uC: { value: this.bg } } })); m.userData = { c: i % COLS, r: Math.floor(i / COLS), i: -1, k: 0, h: 0 }; m.frustumCulled = false; m.visible = false; this.sc.add(m); return m })
    const N = phone ? 26 : 44; this.P = new People(N, '#ffffff'); this.P.mesh.material.color.set('#0e0e0d'); this.sc.add(this.P.mesh); this.folk = Array.from({ length: N }, (_, i) => { const f = (k) => { const x = Math.sin(i * 51.7 + k * 19.3) * 8123.7; return x - Math.floor(x) }; return { a: f(1) * 6.283, d: R + AMP + 0.3 + f(2) ** 1.6 * 3.2, v: (0.05 + f(3) * 0.05) * (f(4) < 0.5 ? -1 : 1), stop: f(5) < 0.3, ph: f(6), h: 0.93 + f(7) * 0.14 } })
    this.ray = new Raycaster(); this.fit()
  }
  image(i) { let t = this.tex.get(i); if (!t) { t = this.load.load(this.projects[i].thumb, (k) => { k.userData.ok = true }); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; this.tex.set(i, t) } return t }
  /** A spot on the band: u panels from the front, h out from the middle of the fold. */
  spot(u, h) { const k = (1 - this.m) / R, a = u * PITCH; return k < 1e-3 ? [a, h] : [(1 / k + h) * Math.sin(a * k), (1 / k + h) * Math.cos(a * k) - 1 / k] }
  get front() { return mod(Math.round(this.to), this.n) }
  step(d) { this.to = Math.round(this.to) + d }
  /** Turn the short way round to a project. */
  goto(i) { const d = mod(i - Math.round(this.to), this.n); this.step(d > this.n / 2 ? d - this.n : d) }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.w && h === this.h)) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.phone ? 2 : 1.6)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  /** How far a pixel of dragging travels along the wall. */
  get grip() { return this.unit / PITCH }
  over(nx, ny) { this.ray.setFromCamera(new Vector2(nx, -ny), this.cam); const h = this.ray.intersectObjects(this.pics.filter((m) => m.visible), false)[0]; return h && h.object.userData.k > 0.6 ? h : null }
  enter(m, done) { const q = m.userData, w = this.projects[q.i], full = this.load.load(w.image, (t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; this.full = t; const U = m.material.uniforms; U.uI.value.set(t.image.width, t.image.height); U.t.value = t }); this.open = { m, t: 0, done, p: this.cam.position.clone(), d: this.dir.clone(), f: this.cam.fov, full } }
  tick(dt, p, held) {
    this.fit(); dt = Math.min(dt, 0.05); this.t += dt; const go = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), O = this.open
    this.p = p; if (!O) { if (!held && !this.flat) this.to = lerp(this.to, Math.round(this.to), 1 - Math.exp(-dt * 7)); this.s = go(this.s, this.to, held ? 26 : 6.5); if (!this.flat) this.yTo = 0; this.y = go(this.y, this.yTo, held ? 26 : 6.5) } const mT = this.flat ? 1 : 0; this.m = Math.abs(mT - this.m) < 0.0006 ? mT : go(this.m, mT, 3.2); this.far = go(this.far, 0, 1.35)
    // the top and bottom bands turn two folds now and then, like the rings of a lock
    this.next -= dt; if (this.next < 0 && !O) { this.next = 2.6 + Math.random() * 2.2; const up = Math.random() < 0.5; this.ownTo[up ? 3 : 1] = (up ? 1 : -1) * [0, 2, 4][Math.floor(Math.random() * 3)] } this.own = this.own.map((v, i) => go(v, this.ownTo[i], 2.4))
    const sh = Math.max(1, Math.round(this.n * 0.3)), o = this.o; let at = 0, best = null
    for (const m of this.pics) {
      const q = m.userData, U = m.material.uniforms, base = q.r - 2, rv = base + ROWS * Math.round((this.y - base) / ROWS), S = this.s + this.own[q.r], v = q.c + COLS * Math.round((S - q.c) / COLS), u = v - S, sg = mod(v, 2) ? -1 : 1, [x0, z0] = this.spot(u - 0.5, AMP * sg), [x1, z1] = this.spot(u + 0.5, -AMP * sg), w = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), nx = Math.sin(ry), nz = Math.cos(ry), extra = Math.abs(rv - this.y) > 1.4 || Math.abs(base) > 1 ? this.m : 1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = MID + (rv - this.y) * TIER
      o.position.set(cx, extra < 0.02 ? -999 : y, cz); o.rotation.set(0, ry, 0); o.scale.set(w + 0.028, Math.max(1e-4, extra), 1); o.updateMatrix(); this.walls.setMatrixAt(at++, o.matrix)
      const i = mod(v + rv * sh, this.n); if (i !== q.i) { q.i = i; q.t = this.image(i); U.t.value = q.t; q.set = false } if (!q.set && q.t.userData.ok) { q.set = true; U.uI.value.set(q.t.image.width, q.t.image.height) }
      const ang = Math.abs(u) * 2 * Math.PI / COLS * (1 - this.m); q.k = q.t.userData.ok && this.t > 0.25 + Math.abs(u) * 0.1 + Math.abs(rv) * 0.18 ? Math.min(1, q.k + dt * 0.75) : q.k; U.uR.value = q.k > 0.99 ? 1.6 : ease(q.k); m.visible = q.k > 0.01 && extra > 0.02 && ang < 2.1
      m.position.set(cx + nx * 0.0275, y, cz + nz * 0.0275); m.rotation.y = ry; m.scale.set(w, Math.max(1e-4, extra), 1); U.uA.value = w; U.uL.value = (sg > 0 ? 0 : 0.13) + clamp(ang - 0.5) * 0.25 + clamp(Math.abs(rv - this.y)) * lerp(0.42, 0.3, this.m) * (1 - this.back); const hot = this.hover?.object === m && !O ? 1 : 0; q.h = go(q.h, hot, 6); U.uH.value = q.h; if (hot) U.uP.value.lerp(this.hover.uv, 0.14)
      const d = Math.abs(u) + Math.abs(rv - this.y); if (!best || d < best.d) best = { d, m, cx, cz, nx, nz, w }
    }
    this.walls.instanceMatrix.needsUpdate = true; this.now = best.m
    // near enough to fill the width on a phone, with room for the title below
    const a = this.cam.aspect, ph = a < 0.8, f = ph ? 50 : 40, tan = Math.tan(f * Math.PI / 360), want = ph ? lerp(0.86, 0.66, this.m) : lerp(0.47, 0.3, this.m), near = PITCH / want / (2 * tan * a), pull = Math.max(ease(this.far), ease(clamp((p - 0.08) / 0.8)) * (1 - this.m)), dist = lerp(near, ph ? 12.4 : 7.4, pull), drop = lerp(ph ? 0.13 : 0.105, ph ? -0.05 : -0.02, pull) * 2 * tan * dist
    this.back = pull; this.unit = 2 * tan * near / (this.h || 1); this.lk.lerp(this.look, 0.05); const free = 1 - pull, lift = lerp(lerp(0.62, 0.12, this.m), ph ? 4.4 : 3, pull); let pos = V(this.lk.x * 0.34 * free, MID + lift - this.lk.y * 0.2 * free, dist + AMP * 0.2), dir = V(0, MID - drop, 0).sub(V(0, MID + lift, dist)).normalize(), fov = f
    if (O) { O.t += dt / 0.95; const e = ease(clamp(O.t)), q = O.m, n = V(Math.sin(q.rotation.y), 0, Math.cos(q.rotation.y)), k = Math.tan(20 * Math.PI / 180), d = Math.min(0.5 / k, q.scale.x / 2 / a / k) * 0.985; pos = O.p.clone().lerp(q.position.clone().addScaledVector(n, d), e); dir = O.d.clone().lerp(n.clone().negate(), e).normalize(); fov = lerp(O.f, 40, e); if (O.t >= 1 && O.done) { const g = O.done; O.done = null; g() } }
    this.dir = dir; const c = this.cam; c.position.copy(pos); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(pos.clone().add(dir)); this.floor.material.opacity = 0.32 * (1 - this.m); this.crowd(dt); this.r.render(this.sc, c); this.k = (this.k || 0) + 1
    if (this.k % 12 === 0 && this.headY) { const g = this.r.getContext(), w = this.r.domElement.width; if (this.header?.length !== w * 4) this.header = new Uint8Array(w * 4); g.readPixels(0, this.r.domElement.height - Math.round(this.headY * this.r.getPixelRatio()), w, 1, g.RGBA, g.UNSIGNED_BYTE, this.header) }
  }
  crowd(dt) { const S = 1 / 9 * 1.75, hide = this.m > 0.02; this.folk.forEach((w, i) => { if (!w.stop) { w.a += w.v * dt * 0.8 / w.d * 4; w.ph += dt * 0.75 } const x = Math.sin(w.a) * w.d, z = Math.cos(w.a) * w.d - R; this.P.set(i, x, 0, z, w.stop ? w.a + Math.PI + Math.sin(this.t * 0.6 + i) * 0.3 : w.a + Math.PI / 2 * Math.sign(w.v), hide ? 0.0001 : S * w.h, w.ph, w.stop ? 0.05 : 0.55, 0) }); this.P.flush() }
  destroy() { this.sc.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose() } }); this.tex.forEach((t) => t.dispose()); this.full?.dispose(); this.r.dispose(); this.r.forceContextLoss() }
}
