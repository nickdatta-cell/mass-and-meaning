// Three sheets, folded like the mark and seen from 35 degrees above. They open as you arrive and close up around the pointer.
import { OrthographicCamera, BoxGeometry, InstancedMesh, MeshStandardMaterial, Object3D, DirectionalLight, DynamicDrawUsage, Group } from 'three'
import { stage } from './stage.js'
const o = new Object3D()
export class Sheets {
  constructor(canvas, { panels = 26 } = {}) {
    this.canvas = canvas; this.n = panels; this.open = 0; this.x = 0; this.near = 0; this.tx = 0; this.on = 0; this.time = 0
    this.s = stage(canvas, { shadows: true }); this.cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
    const el = 0.61; this.cam.position.set(0, Math.sin(el) * 30, Math.cos(el) * 30); this.cam.lookAt(0, 0, 0)
    this.m = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: '#ff501e', metalness: 0, roughness: 0.95, envMapIntensity: 0.12 }), panels * 3); this.m.instanceMatrix.setUsage(DynamicDrawUsage); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false
    this.g = new Group(); this.g.add(this.m); this.s.scene.add(this.g)
    const l = new DirectionalLight('#fff', 2.7); l.position.set(-9, 9, 7); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -11, right: 11, top: 7, bottom: -7, far: 40 }); l.shadow.bias = -0.0012; l.shadow.normalBias = 0.03; this.s.scene.add(l)
  }
  fit() { this.s.size(this.cam, (w, h) => { const a = w / h, H = a < 1.2 ? 2.35 : 2.2; this.half = H * a; this.cam.left = -H * a; this.cam.right = H * a; this.cam.top = H; this.cam.bottom = -H }) }
  point(x, on) { this.tx = x; this.on = on }
  tick(dt, still) {
    this.fit(); this.time += Math.min(dt, 0.05); this.x += (this.tx * this.half - this.x) * 0.09; this.near += ((still ? 0 : this.on) - this.near) * 0.06
    const P = 1.18, H = 0.94, n = this.n, T = this.time
    for (let b = 0; b < 3; b++) {
      const xs = [0], th = []; let x = 0
      const lay = this.half * 1.0
      for (let i = 0; i < n; i++) {
        const u = (i / (n - 1) * 2 - 1) * lay * 1.6, k = Math.min(1, Math.max(0, this.open * 1.9 - b * 0.22 - Math.abs(u) / lay * 0.35)), e = k * k * (3 - 2 * k)
        const d = (u - this.x) / 1.7, a = 0.05 + e * (0.88 + (still ? 0 : Math.sin(T * 0.7 + u * 0.55 + b * 0.8) * 0.1) + Math.exp(-d * d) * this.near * 0.4 - this.near * 0.1)
        th.push(a); x += Math.cos(a) * P; xs.push(x)
      }
      const mid = xs[n / 2]
      for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; o.position.set((xs[i] + xs[i + 1]) / 2 - mid, (1 - b) * 1.3, 0); o.rotation.set(0, s * th[i], 0); o.scale.set(P + 0.02, H, 0.05); o.updateMatrix(); this.m.setMatrixAt(b * n + i, o.matrix) }
    }
    this.g.rotation.y = still ? 0 : this.near * (this.x / this.half) * 0.16; this.m.instanceMatrix.needsUpdate = true; this.s.r.render(this.s.scene, this.cam)
  }
  destroy() { this.m.dispose(); this.s.destroy() }
}
