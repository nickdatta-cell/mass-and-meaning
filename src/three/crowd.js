// What we do, acted out. Everyone runs to a place, and together they say it.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NoToneMapping, Mesh, PlaneGeometry, ShadowMaterial, DirectionalLight, HemisphereLight, Raycaster, Vector2, Vector3, Plane, Color } from 'three'
import { People } from './people.js'
const rnd = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x) }, inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c } return c }
// spread n people evenly inside a shape
const fill = (test, n, w, h) => { let lo = 0.02, hi = 2, out = []; for (let k = 0; k < 24; k++) { const g = (lo + hi) / 2, q = []; let r = 0; for (let z = -h / 2; z <= h / 2; z += g * 0.87, r++) for (let x = -w / 2 + (r % 2) * g / 2; x <= w / 2; x += g) if (test(x, z)) q.push([x, z]); if (q.length > n) lo = g; else { hi = g; out = q } } return out }
export class Crowd {
  constructor(canvas, { lead = '#ffffff', phone, lands }) {
    this.lands = lands; this.canvas = canvas; this.phone = phone; const n = (this.n = phone ? 360 : 760), r = (this.r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.shadowMap.enabled = true
    this.s = new Scene(); this.cam = new PerspectiveCamera(30, 1, 0.5, 80); const l = new DirectionalLight('#fff', 2.6); l.position.set(-7, 8, -3); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 30 }); l.shadow.bias = -0.0008; l.shadow.normalBias = 0.02; this.s.add(l, new HemisphereLight('#ffd9cb', '#ff501e', 1.5)); const f = new Mesh(new PlaneGeometry(80, 80), new ShadowMaterial({ opacity: 0.42 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; this.s.add(f)
    this.p = new People(n, '#121211'); this.s.add(this.p.mesh); this.p.color(0, new Color(lead)); this.a = Array.from({ length: n }, (_, i) => ({ x: (rnd(i) - 0.5) * 22, z: (rnd(i + 900) - 0.5) * 16, vx: 0, vz: 0, t: rnd(i) * 6.3, ph: rnd(i + 50), k: 0.88 + rnd(i + 7) * 0.24, tx: 0, tz: 0, face: null, wait: 0 })); this.size = phone ? 0.34 : 0.37
    this.mouse = new Vector3(99, 0, 99); this.ray = new Raycaster(); this.fl = new Plane(new Vector3(0, 1, 0), 0); this.k = -1; this.big = 1; this.T = 0; this.form(0); this.fit()
  }
  spots(k) {
    const n = this.n, W = this.phone ? 6.4 : 10.4
    if (this.lands) return this.land(this.lands[k], n, this.phone ? 6.6 : 9.2, this.phone ? 7.6 : 9)
    if (k === 0) { const c = Math.ceil(Math.sqrt(n * 1.55)), g = W / c, o = [[W * 0.16, 0.35]]; for (let r = 0; o.length < n && r < 80; r++) for (let q = 0; q < c && o.length < n; q++) { const x = (q - (c - 1) / 2) * g * 1.02, z = (r - (n / c) / 2) * g * 1.02; if (Math.hypot(x - W * 0.16, z - 0.35) > W * 0.15) o.push([x, z]) } return { o, face: Math.PI, one: 0 } }
    if (k === 1) { const u = W / 128 * 0.98, B = [0, 32, 64], z = (x) => 0.75 * Math.abs((x % 64) - 32); return { o: fill((x, y) => { const X = x / u + 64, Y = y / u / 1.18 + 56; return X >= 0 && X <= 128 && B.some((b) => Y - b >= z(X) && Y - b <= z(X) + 24) }, n, 128 * u, 112 * u * 1.18), face: 0 } }
    if (k === 2) { const s = W * 0.062, P = [[0, 0], [0, 11.6], [2.75, 9.1], [4.75, 13.5], [6.75, 12.6], [4.8, 8.3], [8.5, 8.0]].map(([x, y]) => [(x - 4) * s * 1.08, (y - 6.6) * s * 1.2]); return { o: fill((x, y) => inside(P, x, y), n, 14 * s, 18 * s), face: 0 } }
    const arms = this.phone ? 20 : 28, o = []; for (let i = 0; i < n; i++) { const a = (i % arms) / arms * 6.2832, d = 0.7 + Math.floor(i / arms) / Math.ceil(n / arms) * W * 0.62; o.push([Math.cos(a) * d, Math.sin(a) * d * 0.95]) } return { o, out: true }
  }
  /** Everyone stands where there is land. One of them stands where we are. */
  land(q, n, W, H) {
    const b = Uint8Array.from(atob(q.b), (c) => c.charCodeAt(0)), s = Math.min(W / q.w, H / q.h / 1.12), sz = s * 1.12, X = q.x && [(q.x[0] - 0.5) * q.w * s, (q.x[1] - 0.5) * q.h * sz], on = (x, z) => { const i = Math.floor(x / s + q.w / 2), j = Math.floor(z / sz + q.h / 2); if (i < 0 || j < 0 || i >= q.w || j >= q.h) return false; const c = j * q.w + i; return (b[c >> 3] >> (c & 7)) & 1 }
    const o = fill((x, z) => on(x, z) && !(X && Math.hypot(x - X[0], z - X[1]) < 0.62), X ? n - 1 : n, q.w * s, q.h * sz); return X ? { o: [X, ...o], face: 0, lead: true } : { o, face: 0 }
  }
  form(k) {
    if (k === this.k) return; this.k = k; const { o, face, out, one, lead = one === 0 } = this.spots(k), n = this.n; this.lead = lead; while (o.length < n) { const a = o.length * 2.4, d = (this.phone ? 4.6 : 7.4) + rnd(o.length) * 2; o.push([Math.cos(a) * d, Math.sin(a) * d * 0.7]) }
    // everyone takes the nearest free place in their part of the field, so paths stay short and nobody teleports
    const free = this.a.map((_, i) => i), first = lead ? [0] : []; if (lead) { this.a[0].tx = o[0][0]; this.a[0].tz = o[0][1]; free.shift() } const sp = o.slice(first.length).sort((a, b) => a[0] - b[0] || a[1] - b[1]); free.sort((a, b) => this.a[a].x - this.a[b].x); const B = 24; for (let i = 0; i < free.length; i += B) { const ps = free.slice(i, i + B).sort((a, b) => this.a[a].z - this.a[b].z), qs = sp.slice(i, i + B).sort((a, b) => a[1] - b[1]); ps.forEach((p, j) => { this.a[p].tx = qs[j][0]; this.a[p].tz = qs[j][1] }) }
    this.a.forEach((q, i) => { q.wait = rnd(i + k * 31) * 0.5; q.face = face ?? null; q.out = !!out; q.ox = q.tx; q.oz = q.tz }); if (lead) this.a[0].face = 0
  }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.phone ? 2 : 1.6)); this.r.setSize(w, h, false); const a = w / h, m = this.cam; m.aspect = a; const need = this.phone ? 7 : 17, d = Math.max(need / 2 / Math.tan(m.fov * Math.PI / 360) / a, this.phone ? 14 : 15.5); m.position.set(0, d * 0.885, d * 0.465); m.lookAt(0, 0, 0); this.phone ? m.setViewOffset(w, h, 0, this.lands ? 0 : h * 0.15, w, h) : m.setViewOffset(w, h, -w * 0.2, 0, w, h); m.updateProjectionMatrix(); m.updateMatrixWorld() }
  point(x, y) { if (x === null) { this.mouse.set(99, 0, 99); return } this.ray.setFromCamera(new Vector2(x, y), this.cam); this.ray.ray.intersectPlane(this.fl, this.mouse) }
  tick(dt, still) {
    this.fit(); dt = Math.min(dt, 0.05); this.T += dt; const mx = this.mouse.x, mz = this.mouse.z, top = this.phone ? 5.2 : 6.6
    for (let i = 0; i < this.n; i++) {
      const q = this.a[i]; q.wait -= dt
      if (q.out && !still) { const d = Math.hypot(q.ox, q.oz) || 1, L = this.phone ? 4.6 : 7; let m = d + 0.85 * dt; if (m > L) { m -= L - 0.5; q.x = q.ox / d * m; q.z = q.oz / d * m; q.vx = q.vz = 0 } q.ox = q.ox / d * m; q.oz = q.oz / d * m; q.tx = q.ox; q.tz = q.oz }
      let dx = q.tx - q.x, dz = q.tz - q.z; const ex = q.x - mx, ez = q.z - mz, e = Math.hypot(ex, ez), R = this.phone ? 1.3 : 1.55; let fx = 0, fz = 0, scare = 0; if (e < R) { scare = 1 - e / R; fx = ex / (e + 0.01) * scare * 26; fz = ez / (e + 0.01) * scare * 26 }
      if (still) { q.x = q.tx; q.z = q.tz; dx = dz = 0 }
      const d = Math.hypot(dx, dz), sp = q.wait > 0 ? 0 : Math.min(top * q.k, d * 3.4), gx = d ? dx / d * sp : 0, gz = d ? dz / d * sp : 0, ac = Math.min(1, dt * 7); q.vx += (gx - q.vx) * ac + fx * dt; q.vz += (gz - q.vz) * ac + fz * dt; q.x += q.vx * dt; q.z += q.vz * dt
      const v = Math.hypot(q.vx, q.vz); q.ph += v * dt * 0.42 / this.size; const go = v > 0.22 ? Math.atan2(q.vx, q.vz) : q.face ?? q.t; let da = go - q.t; da = Math.atan2(Math.sin(da), Math.cos(da)); q.t += da * Math.min(1, dt * 8)
      const eff = Math.min(1.15, v / 3.2), cheer = !still && d < 0.1 && v < 0.2 && this.k === 1 && !this.lands ? Math.max(0, Math.sin(this.T * 2.4 - (q.x + q.z) * 0.9)) : 0; this.p.set(i, q.x, cheer > 0.75 ? (cheer - 0.75) * 0.5 : 0, q.z, q.t, this.size * q.k * (i === 0 ? (this.big += ((this.lead ? 2.1 : 1) - this.big) * Math.min(1, dt * 5)) : 1), q.ph, eff, cheer > 0.6 ? 2 : 0)
    }
    this.p.flush(); this.r.render(this.s, this.cam)
  }
  destroy() { this.s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); this.r.dispose(); this.r.forceContextLoss() }
}
