// One of our devices on an orange floor. It drops in when you get there, lands hard, and turns to look at you.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NeutralToneMapping, Group, Mesh, PlaneGeometry, ShadowMaterial, SpotLight, Vector2, Vector3, Box3 } from 'three'
import { thing } from './hall.js'
import { studio } from './finish.js'
import { People } from './people.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (i, k) => { const x = Math.sin(i * 61.7 + k * 17.3) * 9137.1; return x - Math.floor(x) }
export class Toy {
  static async make(canvas, name, o = {}) { const t = new Toy(canvas, o); await t.load(name); return t }
  constructor(canvas, { phone, turn = -0.42 }) {
    Object.assign(this, { canvas, phone, turn, T: 0, y: 11, v: 0, fell: false, go: false, hit: 0, a: turn - 0.9, mouse: new Vector2(), m: new Vector2() })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.06; r.shadowMap.enabled = true
    const s = (this.s = new Scene()); s.environment = studio(r); s.environmentIntensity = 0.62; this.cam = new PerspectiveCamera(26, 1, 0.1, 60)
    const f = new Mesh(new PlaneGeometry(60, 40), new ShadowMaterial({ color: '#7a1400', opacity: 0.5 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f)
    const k = (this.key = new SpotLight('#ffffff', 900, 50, 0.42, 0.6, 1.7)); k.position.set(-8, 14, 8); k.target.position.set(0, 1.4, 0); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0004; k.shadow.normalBias = 0.05; k.shadow.radius = 7; k.shadow.camera.near = 4; k.shadow.camera.far = 40; s.add(k, k.target)
    this.g = new Group(); s.add(this.g); const M = (this.M = phone ? 6 : 9); this.P = new People(M, '#ffffff'); this.P.mesh.material.color.set('#121211'); s.add(this.P.mesh)
    this.folk = Array.from({ length: M }, (_, i) => { const a = -2.75 + (i + rnd(i, 1) * 0.7) / M * 5.5; return { i, a, d: 2.5 + rnd(i, 2) * 1.7, ph: rnd(i, 3), h: 0.56 + rnd(i, 4) * 0.07, up: 0, back: 0 } })
    this.fit(); this.over = (e) => { const b = canvas.getBoundingClientRect(); this.mouse.set(clamp((e.clientX - b.left - b.width / 2) / innerWidth * 2, -1, 1), clamp((e.clientY - b.top - b.height / 2) / innerHeight * 2, -1, 1)) }; addEventListener('pointermove', this.over, { passive: true })
    this.tap = () => { if (this.fell) { this.v = 5.4; this.y = 0.01; this.fell = false } }; canvas.addEventListener('click', this.tap)
  }
  async load(n) {
    const { src } = await thing(n), b = new Box3().setFromObject(src, true), z = b.getSize(new Vector3()), c = b.getCenter(new Vector3()), k = Math.min(4.3 / z.y, 5 / Math.hypot(z.x, z.z))
    src.position.set(-c.x, -b.min.y, -c.z); const t = new Group(); t.add(src); t.scale.setScalar(k); this.g.add(t); this.R = Math.hypot(z.x, z.z) * k / 2
  }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  tick(dt, still) {
    this.fit(); dt = Math.min(dt, 0.04); this.T += dt; this.m.lerp(this.mouse, 1 - Math.exp(-dt * 3.2)); this.hit = Math.max(0, this.hit - dt * 3.2)
    if (still) { this.y = 0; this.fell = true; this.a = this.turn } else if (this.go && !this.fell) { this.v -= 30 * dt; this.y += this.v * dt; if (this.y <= 0) { this.y = 0; this.hit = 1; this.fell = true; this.v = 0; this.folk.forEach((w) => { w.v = 1.5 + rnd(w.i, 5) * 1.1; w.up = 0.001 }) } }
    const want = this.turn + this.m.x * 0.75 + (still ? 0 : Math.sin(this.T * 0.5) * 0.06); this.a += (want - this.a) * (1 - Math.exp(-dt * 3)); this.g.rotation.set(this.m.y * 0.07, this.a, 0); const q = this.hit ** 3 * 0.07; this.g.scale.set(1 + q * 0.6, 1 - q, 1 + q * 0.6); this.g.position.y = this.y; this.g.visible = this.y < 10.9
    const a = this.cam.aspect, d = 13.6 / Math.min(1, Math.max(0.55, a / 0.98)), sh = this.hit ** 2 * 0.05 * Math.sin(this.T * 70); this.cam.position.set(this.m.x * 0.5, 3.3 - this.m.y * 0.3 + sh, d); this.cam.lookAt(0, 1.85 + sh, 0)
    this.folk.forEach((w) => { if (w.up > 0) { w.v -= 9.8 * dt; w.up = Math.max(0, w.up + w.v * dt); w.back = Math.min(0.45, w.back + dt * 0.9) } const D = Math.max(w.d, (this.R || 1.6) + 0.55) + w.back, x = Math.sin(w.a) * D * 1.15, z = Math.cos(w.a) * D * 0.72; this.P.set(w.i, x, w.up, z, Math.atan2(-x, -z), w.h, w.ph + this.T * 0.05, w.up ? 0.5 : 0.05, w.up ? 2 : 0) }); this.P.flush(); this.r.render(this.s, this.cam)
  }
  destroy() { removeEventListener('pointermove', this.over); this.s.environment?.dispose(); this.s.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose() }) }); this.r.dispose(); this.r.forceContextLoss() }
}
