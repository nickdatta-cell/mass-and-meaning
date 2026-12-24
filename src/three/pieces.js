// Hundreds of small folded pieces, each one peak of the mark, that build one shape after another.
import { PerspectiveCamera, Group, Shape, ExtrudeGeometry, InstancedMesh, MeshStandardMaterial, Color, Object3D, Vector3, Quaternion, Matrix4, DynamicDrawUsage, DirectionalLight } from 'three'
import { stage } from './stage.js'
const rnd = (s) => { let a = s | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (t) => t * t * t * (t * (6 * t - 15) + 10)
const Z = new Vector3(0, 0, 1), dir = (lat, lon) => new Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon))
const o = new Object3D()
const build = (n, fn) => { const p = new Float32Array(n * 3), q = new Float32Array(n * 4), s = new Float32Array(n), e = new Float32Array(n); for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.quaternion.identity(); const [sc, em] = fn(i, o); o.position.toArray(p, i * 3); o.quaternion.toArray(q, i * 4); s[i] = sc; e[i] = em } return { p, q, s, e } }

export const SHAPES = {
  // loose parts
  cloud(n) { const r = rnd(7); return build(n, (i, o) => { const a = r() * 6.283, b = Math.acos(2 * r() - 1), d = 0.5 + Math.cbrt(r()) * 1.95; o.position.set(d * Math.sin(b) * Math.cos(a) * 1.25, d * Math.cos(b) * 0.95, d * Math.sin(b) * Math.sin(a) * 0.8); o.rotation.set(r() * 6, r() * 6, r() * 6); return [0.13 + r() * 0.17, 0] }) },
  // many the same, one that isn't
  field(n) {
    const c = Math.round(Math.sqrt(n * 1.5)), rows = Math.ceil(n / c), g = 5.5 / c, q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.95)
    return build(n, (i, o) => {
      if (i === 0) { o.position.set(0.1, 0.82, 0.4); o.rotation.set(-0.16, -0.42, 0.04); return [1.5, 1] }
      const x = (i % c - (c - 1) / 2) * g, y = (Math.floor(i / c) - (rows - 1) / 2) * g * 0.96, d = Math.hypot(x, y - 0.2)
      o.position.set(x, y, Math.sin(d * 2.1) * 0.22 * Math.exp(-d * 0.22)).applyQuaternion(q); o.position.y -= 0.25; o.quaternion.copy(q); return [g * 0.94, 0]
    })
  },
  mark(n) {
    const L = 3, per = Math.ceil(n / 3 / L), R = 4, C = Math.ceil(per / R), u = 4.6 / 128
    return build(n, (i, o) => { const b = i % 3, j = Math.floor(i / 3), l = j % L, k = Math.floor(j / L), row = k % R, col = Math.min(C - 1, Math.floor(k / R)), x = (col + 0.5) / C * 128, top = 0.75 * Math.abs((x % 64) - 32); o.position.set((x - 64) * u, -(b * 32 + top + (row + 0.5) / R * 24 - 56) * u, (l - 1) * 0.2); return [Math.max(128 / C, 24 / R) * u * 1.32, 1] })
  },
  // a phone, with something on it
  screen(n) {
    const c = Math.round(Math.sqrt(n / 2.06)), rows = Math.floor(n / c), full = rows, g = 2.25 / c
    return build(n, (i, o) => {
      const cx = i % c, cy = Math.floor(i / c); if (cy >= full) { o.position.set(0, 0, 0); return [0, 0] } const u = (cx + 0.5) / c, v = (cy + 0.5) / rows; o.position.set((u - 0.5) * 2.25, (0.5 - v) * rows * g, 0)
      const edge = Math.min(cx, c - 1 - cx, cy, rows - 1 - cy), pic = u > 0.13 && u < 0.87 && v > 0.13 && v < 0.5, btn = u > 0.13 && u < 0.6 && v > 0.82 && v < 0.89, txt = (v > 0.57 && v < 0.61 && u > 0.13 && u < 0.8) || (v > 0.65 && v < 0.68 && u > 0.13 && u < 0.62) || (v > 0.71 && v < 0.74 && u > 0.13 && u < 0.7)
      const peak = 0.75 * Math.abs(((u - 0.13) / 0.74 * 2) % 1 - 0.5) * 2, hill = pic && (v - 0.13) / 0.37 > 0.2 + peak * 0.6
      o.position.z = edge === 0 ? 0.2 : hill ? 0.42 : btn ? 0.34 : txt ? 0.2 : pic ? 0.08 : 0
      return [g * (edge === 0 ? 1.4 : 1.14), hill || btn ? 1 : 0]
    })
  },
  // US, Europe and Asia, and the routes between them
  globe(n) {
    const hubs = [dir(0.68, -1.45), dir(0.88, 0.1), dir(0.4, 1.75)], pairs = [[0, 1], [1, 2]], arcs = Math.floor(n * 0.13), m = n - arcs, R = 1.95, v = new Vector3()
    return build(n, (i, o) => {
      if (i < arcs) { const [a, b] = pairs[i % 2].map((k) => hubs[k]), t = Math.floor(i / 2) / (arcs / 2 - 1), w = a.angleTo(b); v.copy(a).multiplyScalar(Math.sin((1 - t) * w)).addScaledVector(b, Math.sin(t * w)).normalize(); o.position.copy(v).multiplyScalar(R * (1.03 + 0.3 * Math.sin(Math.PI * t))); o.quaternion.setFromUnitVectors(Z, v); return [0.1, 1] }
      const k = i - arcs, y = 1 - (k + 0.5) / m * 2, r = Math.sqrt(1 - y * y), a = k * 2.399963; v.set(Math.cos(a) * r, y, Math.sin(a) * r); const near = Math.max(...hubs.map((h) => h.dot(v))) > 0.972
      o.position.copy(v).multiplyScalar(near ? R * 1.07 : R); o.quaternion.setFromUnitVectors(Z, v); return [near ? 0.17 : 7.0 / Math.sqrt(m) * 0.62, near ? 1 : 0]
    })
  },
}
const POSE = { cloud: [0.05, 0], field: [0.0, 0.0], mark: [0.12, -0.42], screen: [0.06, -0.5], globe: [0.32, 0] }

export class Pieces {
  constructor(canvas, { shapes, n = 1200, stagger = 0.55, dark = '#1b1b1a', bright = '#ff501e', bias = [0, 0], zoom = 1 }) {
    Object.assign(this, { canvas, names: shapes, n, stagger, bias, zoom }); this.t = 0; this.to = 0; this.deep = 1; this.mx = this.my = this.px = this.py = 0; this.time = 0; this.spin = 0
    this.s = stage(canvas); this.cam = new PerspectiveCamera(28, 1, 0.1, 60); this.g = new Group(); this.s.scene.add(this.g)
    const sh = new Shape(); [[-0.5, -0.375], [0, 0], [0.5, -0.375], [0.5, 0], [0, 0.375], [-0.5, 0]].forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y))
    const geo = new ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 1 }); geo.translate(0, 0, -0.15)
    this.m = new InstancedMesh(geo, new MeshStandardMaterial({ color: '#fff', metalness: 0.4, roughness: 0.42, envMapIntensity: 0.55 }), n); this.m.instanceMatrix.setUsage(DynamicDrawUsage); this.m.frustumCulled = false; this.g.add(this.m)
    const key = new DirectionalLight('#fff', 2.3); key.position.set(-4, 6, 6); this.s.scene.add(key)
    this.a = new Color(dark); this.b = new Color(bright); this.c = new Color()
    const r = rnd(3); this.delay = Float32Array.from({ length: n }, () => r()); this.off = Float32Array.from({ length: n * 3 }, () => (r() - 0.5) * 2)
    this.sh = shapes.map((k) => SHAPES[k](n)); for (let i = 0; i < n; i++) this.m.setColorAt(i, this.a)
    this.fit()
  }
  fit() { return this.s.size(this.cam, (w, h) => { const a = w / h; this.cam.aspect = a; this.cam.position.set(0, 0, (a < 1 ? 10.6 / Math.max(a, 0.62) * 0.92 : 11.6) / this.zoom); const [bx, by] = a > 1.1 ? this.bias : [0, this.bias[1]]; if (bx || by) this.cam.setViewOffset(w, h, -bx * w, by * h, w, h); else this.cam.clearViewOffset() }) }
  point(x, y) { this.mx = x; this.my = y }
  tick(dt, still) {
    this.fit(); dt = Math.min(dt, 0.05); this.time += dt; const last = this.sh.length - 1
    this.t = still ? this.to : this.t + (this.to - this.t) * (1 - Math.exp(-dt * 5.5)); this.px += (this.mx - this.px) * 0.07; this.py += (this.my - this.py) * 0.07
    const t = clamp(this.t, 0, last), i0 = Math.min(last - 1, Math.floor(t)), f = t - i0, A = this.sh[i0], B = this.sh[i0 + 1], n = this.n, st = this.stagger, mat = this.m.instanceMatrix.array, col = this.m.instanceColor.array
    const pa = POSE[this.names[i0]], pb = POSE[this.names[i0 + 1]], e = smooth(f), T = this.time, globe = (this.names[i0] === 'globe' ? 1 - e : 0) + (this.names[i0 + 1] === 'globe' ? e : 0)
    this.spin = globe > 0.01 ? this.spin + dt * 0.28 * globe : 0
    this.g.rotation.set(pa[0] + (pb[0] - pa[0]) * e + this.py * 0.22, pa[1] + (pb[1] - pa[1]) * e + this.px * 0.5 + (still ? 0 : Math.sin(T * 0.45) * 0.1) + Math.sin(this.spin * 0.6) * 0.75 * globe, 0); this.g.scale.set(1, 1, this.deep)
    const q0 = new Quaternion(), q1 = new Quaternion(), p = new Vector3(), sv = new Vector3(), M = new Matrix4()
    for (let i = 0; i < n; i++) {
      const k = smooth(clamp(f * (1 + st) - this.delay[i] * st)), j = i * 3, w = i * 4, air = Math.sin(Math.PI * k)
      p.set(A.p[j] + (B.p[j] - A.p[j]) * k + this.off[j] * air * 1.5, A.p[j + 1] + (B.p[j + 1] - A.p[j + 1]) * k + this.off[j + 1] * air * 1.2, A.p[j + 2] + (B.p[j + 2] - A.p[j + 2]) * k + this.off[j + 2] * air * 1.7)
      if (!still) p.z += Math.sin(T * 1.3 + p.x * 1.6 + p.y * 1.1) * 0.035
      if (this.names[i0] === 'cloud') { const d = 1 - k; p.x += Math.sin(T * 0.3 + this.off[j] * 9) * 0.18 * d; p.y += Math.cos(T * 0.27 + this.off[j + 1] * 9) * 0.18 * d }
      q0.fromArray(A.q, w).slerp(q1.fromArray(B.q, w), k); if (air > 0.001) { q1.set(this.off[j] * air, this.off[j + 1] * air, this.off[j + 2] * air, 1).normalize(); q0.multiply(q1) }
      const s = A.s[i] + (B.s[i] - A.s[i]) * k; M.compose(p, q0, sv.set(s, s, s)); M.toArray(mat, i * 16)
      const c = this.c.copy(this.a).lerp(this.b, A.e[i] + (B.e[i] - A.e[i]) * k); col[j] = c.r; col[j + 1] = c.g; col[j + 2] = c.b
    }
    this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true; this.s.r.render(this.s.scene, this.cam)
  }
  destroy() { this.m.dispose(); this.s.destroy() }
}
