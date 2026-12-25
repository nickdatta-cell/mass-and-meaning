// Three walls, folded like the mark and seen from 35 degrees above. They open as you arrive, close up around the pointer, and people walk along them.
import { OrthographicCamera, BoxGeometry, InstancedMesh, MeshBasicMaterial, Object3D, DirectionalLight, DynamicDrawUsage, Group, Color } from 'three'
import { stage } from './stage.js'
import { People } from './people.js'
const o = new Object3D(), LIT = new Color('#ff501e'), DIM = new Color('#b93a16'), rnd = (i, k = 0) => { const x = Math.sin(i * 47.3 + k * 13.1) * 7351.9; return x - Math.floor(x) }
const P = 1.18, H = 0.94, ROW = 1.86, SIZE = 0.31
export class Sheets {
  constructor(canvas, { panels = 26 } = {}) {
    this.canvas = canvas; this.n = panels; this.open = 0; this.x = 0; this.near = 0; this.tx = 0; this.on = 0; this.time = 0
    this.s = stage(canvas); this.r = this.s.r; this.cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
    const el = 0.61; this.cam.position.set(0, Math.sin(el) * 30, Math.cos(el) * 30); this.cam.lookAt(0, 0, 0)
    // two flat tones, so every edge stays sharp
    this.m = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial({ color: '#fff' }), panels * 3); this.m.instanceMatrix.setUsage(DynamicDrawUsage); this.m.frustumCulled = false; for (let i = 0; i < panels * 3; i++) this.m.setColorAt(i, i % panels % 2 ? DIM : LIT)
    this.g = new Group(); this.g.add(this.m); this.s.scene.add(this.g); const l = new DirectionalLight('#fff', 2.4); l.position.set(-5, 9, 8); this.s.scene.add(l)
    this.xs = [0, 1, 2].map(() => new Float32Array(panels + 1)); this.zs = [0, 1, 2].map(() => new Float32Array(panels + 1))
    this.P = new People(42, '#ffffff'); this.g.add(this.P.mesh); this.folk = Array.from({ length: 42 }, (_, i) => ({ b: i % 3, u: rnd(i, 1) * 2 - 1, v: (rnd(i, 2) < 0.5 ? -1 : 1) * (0.16 + rnd(i, 3) * 0.14), ph: rnd(i, 4), h: SIZE * (0.92 + rnd(i, 5) * 0.16), run: 0 }))
  }
  fit() { this.s.size(this.cam, (w, h) => { const a = w / h, k = a < 1.2 ? 2.35 : 2.2; this.half = k * a; this.cam.left = -k * a; this.cam.right = k * a; this.cam.top = k; this.cam.bottom = -k }) }
  point(x, on) { this.tx = x; this.on = on }
  tick(dt, still) {
    this.fit(); dt = Math.min(dt, 0.05); this.time += dt; this.x += (this.tx * this.half - this.x) * 0.09; this.near += ((still ? 0 : this.on) - this.near) * 0.06
    const n = this.n, T = this.time, lay = this.half
    for (let b = 0; b < 3; b++) {
      const xs = this.xs[b], zs = this.zs[b], th = []; let x = 0, z = 0; xs[0] = zs[0] = 0
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1) * 2 - 1) * lay * 1.6, k = Math.min(1, Math.max(0, this.open * 1.9 - b * 0.22 - Math.abs(u) / lay * 0.35)), e = k * k * (3 - 2 * k), d = (u - this.x) / 1.7
        const a = 0.05 + e * (0.88 + (still ? 0 : Math.sin(T * 0.7 + u * 0.55 + b * 0.8) * 0.1) + Math.exp(-d * d) * this.near * 0.4 - this.near * 0.1)
        th.push(a); x += Math.cos(a) * P; z += (i % 2 ? -1 : 1) * -Math.sin(a) * P; xs[i + 1] = x; zs[i + 1] = z
      }
      const mid = xs[n / 2], Z = (b - 1) * ROW, zm = (zs[n / 2] + zs[n / 2 + 1]) / 2
      for (let i = 0; i <= n; i++) { xs[i] -= mid; zs[i] += Z - zm }
      for (let i = 0; i < n; i++) { const X = xs[i + 1] - xs[i], D = zs[i + 1] - zs[i]; o.position.set((xs[i] + xs[i + 1]) / 2, 0, (zs[i] + zs[i + 1]) / 2); o.rotation.set(0, -Math.atan2(D, X), 0); o.scale.set(P + 0.03, H, 0.045); o.updateMatrix(); this.m.setMatrixAt(b * n + i, o.matrix) }
    }
    // people keep to the wall they walk along, and run when the pointer comes close
    this.folk.forEach((p, i) => {
      const xs = this.xs[p.b], zs = this.zs[p.b]; if (!still) { const X = p.u * lay * 1.05, d = Math.abs(X - this.x), hot = this.near > 0.2 && d < 1.3; if (hot && Math.sign(p.v) !== Math.sign(X - this.x)) p.v *= -1; p.run += ((hot ? 1 : 0) - p.run) * 0.1; p.u += p.v * dt * (1 + p.run * 3) / lay * 1.3; if (Math.abs(p.u) > 1) p.u = -Math.sign(p.v) * 0.999; p.ph += dt * (0.95 + p.run * 1.1) }
      const X = p.u * lay * 1.05; let k = 0; while (k < n - 1 && xs[k + 1] < X) k++; const f = Math.min(1, Math.max(0, (X - xs[k]) / (xs[k + 1] - xs[k]))), s = Math.sign(p.v), turn = Math.atan2(s * (xs[k + 1] - xs[k]), s * (zs[k + 1] - zs[k]))
      this.P.set(i, X, -H / 2, zs[k] + (zs[k + 1] - zs[k]) * f + 0.3, turn, p.h * Math.min(1, this.open * 2.2), p.ph, 0.5 + p.run * 0.5)
    }); this.P.flush()
    this.g.rotation.y = still ? 0 : this.near * (this.x / this.half) * 0.12; this.m.instanceMatrix.needsUpdate = true; this.r.render(this.s.scene, this.cam)
  }
  destroy() { this.m.dispose(); this.s.destroy() }
}
