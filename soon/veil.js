// The logo under a cloth. The cloth is simulated live: grab it, look under it, let go and it falls back.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, ACESFilmicToneMapping, Group, Mesh, PlaneGeometry, BoxGeometry, BufferGeometry, BufferAttribute, ExtrudeGeometry, Shape, TubeGeometry, CatmullRomCurve3, MeshStandardMaterial, MeshPhysicalMaterial, SpotLight, PointLight, HemisphereLight, Raycaster, Plane, Vector2, Vector3, DoubleSide, Fog, Color, CanvasTexture, RepeatWrapping } from 'three'
import { People } from '../src/three/people.js'
const S = 4 / 128, X = 2.03, Z = 0.67, E = 0.05, W = 9.7, H = 7.4
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (t) => t * t * (3 - 2 * t), rnd = (i, k = 1) => { const x = Math.sin(i * 47.3 + k * 13.1) * 7351.9; return x - Math.floor(x) }
const top = (x) => { const a = Math.abs(Math.abs(x) - 1); return 3.52 - 0.75 * Math.min(1.05, a) } // the outline of the folded mark
export class Veil {
  constructor(canvas, { phone, still } = {}) {
    Object.assign(this, { canvas, phone, still, T: 0, open: 0, grab: null, cy: -1.2, mx: 0, px: 0, acc: 0 })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true;
    const s = (this.s = new Scene()); s.background = new Color('#070707'); s.fog = new Fog('#070707', 20, 46); this.cam = new PerspectiveCamera(30, 1, 0.1, 80)
    const M = (c, ro, o = {}) => new MeshStandardMaterial({ color: c, roughness: ro, ...o })
    // the hall: folded concrete, the same as on the site
    const fl = new Mesh(new PlaneGeometry(90, 60), M('#3a3a38', 0.52)); fl.rotation.x = -Math.PI / 2; fl.position.z = 12; fl.receiveShadow = true; s.add(fl)
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'); c.fillStyle = '#b9b9b6'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd(i, 2) * 0.05})`; c.fillRect(rnd(i, 3) * 512, rnd(i, 4) * 512, 1 + rnd(i, 5) * 26, 1 + rnd(i, 6) * 3) } c.fillStyle = '#1a1a19'; c.fillRect(0, 0, 512, 5); c.fillRect(0, 0, 4, 512); for (const [x, y] of [[60, 70], [452, 70], [60, 452], [452, 452]]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill() }
    const tx = new CanvasTexture(cv); tx.wrapS = tx.wrapT = RepeatWrapping; tx.repeat.set(2, 6); tx.colorSpace = SRGBColorSpace; tx.anisotropy = 8; const wm = M('#4a4a48', 0.9, { map: tx }), a = 0.42, L = 4.6
    for (let i = -8; i <= 8; i++) { const w = new Mesh(new PlaneGeometry(L * 1.003, 14), wm); w.position.set(i * L * Math.cos(a), 7, -8.4); w.rotation.y = i % 2 ? a : -a; w.receiveShadow = true; s.add(w) }
    // the logo
    const em = (this.em = new MeshStandardMaterial({ color: '#ff501e', roughness: 0.5, emissive: '#ff3a08', emissiveIntensity: 0.35 })), lg = new Group(); s.add(lg)
    for (const k of [0, 32, 64]) { const sh = new Shape([[0, 24], [32, 0], [64, 24], [96, 0], [128, 24], [128, 48], [96, 24], [64, 48], [32, 24], [0, 48]].map(([x, y]) => new Vector2((x - 64) * S, (112 - y - k) * S))), g = new Mesh(new ExtrudeGeometry(sh, { depth: 1.2, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).translate(0, 0.02, -0.6), em); g.castShadow = g.receiveShadow = true; lg.add(g) }
    // light: one spot from the front left, a thin rim, and the glow of the logo itself
    const key = new SpotLight('#fff7ec', 900, 40, 0.5, 0.75, 1.7); key.position.set(-6.5, 10.5, 9.5); key.target.position.set(0.4, 1.2, 0); key.castShadow = true; key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5; key.shadow.camera.near = 5; key.shadow.camera.far = 32
    const rim = new SpotLight('#eef2ff', 260, 34, 0.6, 0.9, 1.6); rim.position.set(8, 8, -6); rim.target.position.set(0, 2, 0); s.add(key, key.target, rim, rim.target, new HemisphereLight('#cfd2d8', '#1b120e', 0.32))
    this.gl = [[1.6, 0.55, 1.35], [-1.2, 0.4, 1.3], [2.75, 0.7, 0.9], [0, 0.5, -1.3]].map(([x, y, z]) => { const p = new PointLight('#ff4210', 0, 5.5, 1.7); p.position.set(x, y, z); s.add(p); return p })
    // the cloth
    const nx = (this.nx = phone ? 66 : 92), ny = (this.ny = phone ? 52 : 72), n = nx * ny; this.n = n; const p = (this.p = new Float32Array(n * 3)), dx = W / (nx - 1), dz = H / (ny - 1), v = new Vector3()
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = i * dx - W / 2, t = j * dz - H / 2, k = (j * nx + i) * 3, au = Math.abs(u), at = Math.abs(t), sx = Math.sign(u) || 1, sz = Math.sign(t) || 1, ex = Math.max(0, au - 2.56), ez = Math.max(0, at - Z), x = Math.min(X + 0.02, au * 0.8), y = top(x) - ex - ez, wob = 0.05 * Math.sin(u * 5.1 + t * 2.3) + 0.04 * Math.sin(u * 9.7); v.set(sx * (x + ex * 0.12 + 0.06), Math.max(0.03, y + 0.06), sz * (Math.min(at, Z) + ez * 0.12 + (ez > 0 ? 0.08 + wob : 0))); p[k] = v.x; p[k + 1] = v.y; p[k + 2] = v.z }
    this.q = p.slice(); this.rest = p.slice()
    const cs = []; const link = (a, b, l, w) => cs.push(a, b, l, w), dg = Math.hypot(dx, dz)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i; if (i + 1 < nx) link(k, k + 1, dx, 0.5); if (j + 1 < ny) link(k, k + nx, dz, 0.5); if (i + 1 < nx && j + 1 < ny) { link(k, k + nx + 1, dg, 0.22); link(k + 1, k + nx, dg, 0.22) } if (i + 3 < nx) link(k, k + 3, dx * 3, 0.05); if (j + 3 < ny) link(k, k + nx * 3, dz * 3, 0.05) }
    this.cA = new Uint32Array(cs.length / 4); this.cB = new Uint32Array(cs.length / 4); this.cL = new Float32Array(cs.length / 4); this.cW = new Float32Array(cs.length / 4); for (let i = 0; i < this.cA.length; i++) { this.cA[i] = cs[i * 4]; this.cB[i] = cs[i * 4 + 1]; this.cL[i] = cs[i * 4 + 2]; this.cW[i] = cs[i * 4 + 3] }
    const g = (this.g = new BufferGeometry()), ix = []; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; ix.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1) } g.setIndex(ix); g.setAttribute('position', new BufferAttribute(p, 3)); g.boundingSphere = null
    this.cloth = new Mesh(g, new MeshPhysicalMaterial({ color: '#d6d5d0', roughness: 0.82, sheen: 0.5, sheenRoughness: 0.6, sheenColor: '#ffffff', side: DoubleSide })); this.cloth.castShadow = this.cloth.receiveShadow = true; this.cloth.frustumCulled = false; s.add(this.cloth)
    // the corner with the rope
    this.corner = []; const c0 = (ny - 1) * nx + Math.round((3.1 + W / 2) / dx); for (let j = -2; j <= 0; j++) for (let i = -1; i <= 1; i++) this.corner.push(c0 + i + j * nx); this.c0 = c0
    this.hem = []; for (let i = Math.round(nx * 0.3); i < nx * 0.92; i += 3) this.hem.push((ny - 1) * nx + i)
    this.rope = new Mesh(new BufferGeometry(), M('#8b877d', 0.9)); this.rope.frustumCulled = false; s.add(this.rope)
    // people
    const A = phone ? [[-1.95, 2.9, 1], [-2.45, 2.6, 0], [0.5, 4.2, 0], [0.95, 4.0, 1]] : [[-3.3, 2.7, 1], [-3.8, 2.4, 0], [-5.4, 1.0, 0], [0.5, 5.2, 0], [0.98, 4.95, 1], [5.1, -0.9, 0], [5.5, -0.7, 1]]
    this.who = A; this.pp = new People(A.length + 3, '#0b0b0a'); s.add(this.pp.mesh); this.dir = new Vector3(phone ? 0.35 : 0.93, 0, phone ? 0.94 : 0.36).normalize()
    this.ray = new Raycaster(); this.pl = new Plane(); this.v = v; this.fit()
    for (let i = 0; i < 260; i++) this.step(1 / 60, i < 200 ? 0.93 : 0.97); this.rest.set(p); this.q.set(p); this.ready = true; if (still) this.cy = 3
  }
  fit() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this.w && h === this.h)) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.6)); this.r.setSize(w, h, false)
    const c = this.cam, a = w / h, t = Math.tan(15 * Math.PI / 180), need = this.phone ? 5.9 : 11.6, d = Math.max(need / 2 / t / a, this.phone ? 15 : 14.2); c.aspect = a; this.eye = new Vector3(this.phone ? 0.15 : 0.85, 1.35 + d * 0.012, d); this.look = new Vector3(this.phone ? 0.15 : 0.85, this.phone ? 1.6 : 1.5, 0); c.setViewOffset(w, h, 0, (this.phone ? 0.10 : 0.035) * h, w, h); c.updateProjectionMatrix()
  }
  step(dt, damp = 0.985) {
    const { p, q, n, rest, cA, cB, cL, cW } = this, g = -9.8 * dt * dt * 0.8, G = this.grab, tug = this.tug, mem = this.ready && !G && !tug ? this.mem : 0
    for (let i = 0; i < n * 3; i += 3) { for (let a = 0; a < 3; a++) { const x = p[i + a], v = (x - q[i + a]) * damp; q[i + a] = x; p[i + a] = x + clamp(v, -0.16, 0.16) + (a === 1 ? g : 0) + (mem ? (rest[i + a] - x) * mem : 0) } }
    for (let it = 0; it < (this.phone ? 7 : 9); it++) {
      const flip = it & 1, N = cA.length
      for (let m = 0; m < N; m++) { const k = flip ? N - 1 - m : m, a = cA[k] * 3, b = cB[k] * 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, w = cW[k], f = (l - cL[k]) / l * (w < 0.1 && l > cL[k] ? 0 : w); p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f }
      if (tug) for (const k of this.corner) { const i = k * 3; for (let a = 0; a < 3; a++) p[i + a] += (tug.getComponent(a) + (rest[i + a] - rest[this.c0 * 3 + a]) * 0.4 - p[i + a]) * 0.5 }
      if (G) for (const [k, w, ox, oy, oz] of G.set) { const i = k * 3; p[i] += (G.at.x + ox - p[i]) * w; p[i + 1] += (G.at.y + oy - p[i + 1]) * w; p[i + 2] += (G.at.z + oz - p[i + 2]) * w }
      if (it % 3 === 2) for (let i = 0; i < n * 3; i += 3) {
        const x = p[i], y = p[i + 1], z = p[i + 2], ax = Math.abs(x), az = Math.abs(z)
        if (ax < X + E && az < Z + E) { const h = top(x) + E * 1.2; if (y < h) { const dy = (h - y) * 0.8, dz = Z + E - az, dx = X + E - ax; if (dy < dz && dy < dx) { const s = (ax > 1 ? 1 : -1) * Math.sign(x || 1); p[i + 1] += dy * 0.8 / 0.8; p[i] += s * dy * 0.0; q[i] += (p[i] - q[i]) * 0.55; q[i + 2] += (p[i + 2] - q[i + 2]) * 0.55; q[i + 1] = p[i + 1] } else if (dz < dx) { p[i + 2] = Math.sign(z || 1) * (Z + E); q[i + 1] += (p[i + 1] - q[i + 1]) * 0.12 } else { p[i] = Math.sign(x || 1) * (X + E); q[i + 1] += (p[i + 1] - q[i + 1]) * 0.12 } } }
        if (p[i + 1] < 0.02) { p[i + 1] = 0.02; q[i] += (p[i] - q[i]) * 0.5; q[i + 2] += (p[i + 2] - q[i + 2]) * 0.5 }
      }
    }
  }
  aim(x, y) { this.ray.setFromCamera(new Vector2(x, y), this.cam) }
  /** Take hold of the cloth where the visitor points. */
  take(x, y) {
    this.aim(x, y); const h = this.ray.intersectObject(this.cloth)[0]; if (!h) return false; const o = h.point, set = [], p = this.p, R = 0.34
    for (let k = 0; k < this.n; k++) { const i = k * 3, d = Math.hypot(p[i] - o.x, p[i + 1] - o.y, p[i + 2] - o.z); if (d < R) set.push([k, 0.6 * (1 - d / R) + 0.15, p[i] - o.x, p[i + 1] - o.y, p[i + 2] - o.z]) }
    this.grab = { from: o.clone(), at: o.clone(), to: o.clone(), set }; this.pl.setFromNormalAndCoplanarPoint(new Vector3(0, 0, 1), o); return true
  }
  pull(x, y) { const G = this.grab; if (!G) return; this.aim(x, y); if (!this.ray.ray.intersectPlane(this.pl, this.v)) return; const d = this.v.sub(G.from), l = d.length(), m = 3.1; if (l > m) d.multiplyScalar(m / l); G.to.copy(G.from).add(d); G.to.y = Math.max(0.08, G.to.y); G.to.z += Math.min(1.5, l * 0.55) }
  drop() { this.grab = null; this.mem = 0; this.cy = -2.5 }
  touches(x, y) { this.aim(x, y); return !!this.ray.intersectObject(this.cloth)[0] }
  tick(dt, still) {
    this.fit(); if (!this.w) return; dt = Math.min(dt, 0.05); this.T += dt; const T = this.T, G = this.grab, r0 = this.rest, i0 = this.c0 * 3
    if (G) G.at.lerp(G.to, 1 - Math.exp(-dt * 14)); this.mem = Math.min(0.012, (this.mem || 0) + dt * 0.006)
    // the crew: pull, hold, lose it, try again
    if (!G) this.cy += dt; const C = 9.5, c = this.cy < 0 ? -1 : still || this.still ? 3 : this.cy % C; let k = c < 0 ? 0 : c < 2.6 ? sm(c / 2.6) : c < 5.4 ? 1 + Math.sin(T * 9) * 0.012 : 0
    const F = this.dir; if (k > 0 && !G) { const t = (this.tug ||= new Vector3()); t.set(r0[i0] + (F.x * 0.85 + 0.15) * k, r0[i0 + 1] + 1.62 * k, r0[i0 + 2] + (F.z * 1.3 + 1.3) * k); this.mem = 0 } else this.tug = null
    this.eff = (this.eff || 0) + (k - (this.eff || 0)) * (1 - Math.exp(-dt * (k ? 8 : 3)))
    const steps = still ? (this.done ? 0 : 160) : 1; this.acc = Math.min(0.034, this.acc + dt); let ran = 0; if (still) { for (let i = 0; i < steps; i++) this.step(1 / 60); this.done = !G } else while (this.acc >= 1 / 60 && ran++ < 2) { this.step(1 / 60); this.acc -= 1 / 60 }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals()
    let o = 0; for (const h of this.hem) o += Math.max(0, this.p[h * 3 + 1] - r0[h * 3 + 1]); o /= this.hem.length; this.open += (clamp(o / 0.9) - this.open) * (1 - Math.exp(-dt * 5)); const O = this.open
    this.gl.forEach((l, i) => { l.intensity = (2.2 + O * [15, 8, 13, 4][i]) * (0.96 + 0.04 * Math.sin(T * 7 + i)) }); this.em.emissiveIntensity = 0.3 + O * 0.35
    // people look, point and pull
    const { who, pp, p } = this; who.forEach(([x, z, m], i) => { const up = O > 0.28 && rnd(i, 7) > 0.35; pp.set(i, x, 0, z, Math.atan2(-x + 0.4, -z) + Math.sin(T * 0.5 + i * 2) * 0.12, 0.62 + rnd(i) * 0.05, T * 0.1 + i, 0.03, up || (m && Math.sin(T * 0.37 + i * 1.9) > 0.35) ? 2 : 0) })
    const cx = p[i0], cyy = p[i0 + 1], cz = p[i0 + 2], bx = r0[i0] + F.x * (this.phone ? 1.0 : 1.75), bz = r0[i0 + 2] + F.z * (this.phone ? 1.0 : 1.75) + (this.phone ? 0.2 : 0.5), e = this.eff, back = e * 0.35, hx = bx + F.x * back, hz = bz + F.z * back, N = who.length
    for (let i = 0; i < 3; i++) { const d = i * 0.42; pp.set(N + i, hx + F.x * (d + 0.18), 0, hz + F.z * (d + 0.18), Math.atan2(-F.x, -F.z), 0.62 + rnd(i, 9) * 0.04, T * (0.5 + e) + i * 0.4, 0.1 + 0.25 * e * (c < 2.6 ? 1 : 0.4), e > 0.12 ? 1 : 0, -0.42 * e) } pp.flush()
    const hy = 0.42 + 0.16 * e, sag = (1 - e) * 0.32, q = [[cx, cyy, cz], [(cx * 2 + hx) / 3, Math.max(0.03, (cyy * 2 + hy) / 3 - sag), (cz * 2 + hz) / 3], [(cx + hx * 2) / 3, Math.max(0.03, (cyy + hy * 2) / 3 - sag), (cz + hz * 2) / 3], [hx, hy, hz], [hx + F.x * 0.9, hy - 0.06 - e * 0.04, hz + F.z * 0.9], [hx + F.x * 1.35, 0.03, hz + F.z * 1.35 + 0.1]].map((a) => new Vector3(...a)); this.rope.geometry.dispose(); this.rope.geometry = new TubeGeometry(new CatmullRomCurve3(q), 28, 0.013, 5)
    this.px += (this.mx - this.px) * 0.05; this.cam.position.set(this.eye.x + this.px * 0.55, this.eye.y, this.eye.z); this.cam.lookAt(this.look); this.r.render(this.s, this.cam)
  }
  point(x) { this.mx = x }
  destroy() { this.s.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()) }); this.r.dispose(); this.r.forceContextLoss() }
}
