// Sixteen things with weight. They fall, they pile up, you can throw them, and the one you pick comes to you.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NoToneMapping, Group, Mesh, PlaneGeometry, ShadowMaterial, DirectionalLight, Vector3, Vector2, Quaternion, Euler, Raycaster, Plane, Box3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import RAPIER from '@dimforge/rapier3d-compat'
import { finishes, studio } from './finish.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (t) => t * t * (3 - 2 * t)
//             density, bounce, how it stands when you hold it
const KIND = { defense: [1.4, 0.15, [0.95, 0.5, 0]], automotive: [1.6, 0.12, [0.22, -0.6, 0]], technology: [1.2, 0.1, [0.25, -0.4, 0.1]], finance: [5, 0.02, [0.2, -0.5, 0]], manufacturing: [4.5, 0.05, [1.15, 0, 0.25]], energy: [2.4, 0.1, [0.25, -0.2, 0.12]], healthcare: [0.7, 0.4, [0.1, -0.5, 0.5]], food: [0.8, 0.45, [0.35, 0.3, 0]], cpg: [0.6, 0.3, [0.25, 0, 0.12]], retail: [0.4, 0.15, [0.1, -0.45, 0]], fashion: [0.5, 0.2, [0.12, -0.4, 0]], travel: [1.6, 0.12, [0.15, -0.6, 0]], arts: [1, 0.15, [0.08, -0.4, 0]], family: [0.35, 0.6, [0.15, -0.7, 0]], public: [0.6, 0.2, [0.05, -0.75, 0.15]], impact: [3.2, 0.1, [0.08, -0.35, 0]] }
export class Pile {
  /** The same fall with other things: `list` from hall.js, each a few times over. */
  static async of(canvas, list, times, opt) { await RAPIER.init(); const ids = [], lib = {}; for (let k = 0; k < times; k++) list.forEach(({ n, src }) => { const id = `${n}${k}`, b = new Box3().setFromObject(src), z = b.getSize(new Vector3()), c = b.getCenter(new Vector3()), o = src.clone(), w = new Group(), s = 1.75 / z.length(); o.position.sub(c); w.add(o); w.scale.setScalar(s); const g = new Group(); g.add(w); lib[id] = g; ids.push(id) }); return new Pile(canvas, ids, { scene: { getObjectByName: (id) => lib[id] } }, { ...opt, own: true }) }
  static async make(canvas, ids, opt) { const [g] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/things/things.glb'), RAPIER.init()]); return new Pile(canvas, ids, g, opt) }
  constructor(canvas, ids, gltf, { phone, onPick, own }) {
    Object.assign(this, { canvas, phone, onPick, held: null, picked: null, t: 0, acc: 0, dropped: false, mouse: new Vector2(9, 9), spin: 0, tilt: 0, idle: 0 })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.shadowMap.enabled = true
    this.s = new Scene(); this.s.environment = studio(r); this.s.environmentIntensity = 0.6; this.cam = new PerspectiveCamera(26, 1, 0.5, 60)
    const l = new DirectionalLight('#fff', 1.75); l.position.set(-4.5, 10, 5); l.castShadow = true; l.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); Object.assign(l.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5, near: 1, far: 26 }); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.03; l.shadow.radius = 4; this.s.add(l)
    const f = new Mesh(new PlaneGeometry(60, 40), new ShadowMaterial({ opacity: 0.26 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; this.s.add(f)
    this.w = new RAPIER.World({ x: 0, y: -13, z: 0 }); this.w.createCollider(RAPIER.ColliderDesc.cuboid(40, 1, 40).setTranslation(0, -1, 0).setFriction(0.9)); this.walls = []
    const F = finishes(); this.F = F; this.things = ids.map((id, i) => {
      const src = gltf.scene.getObjectByName(id), g = new Group(), pts = []; g.add(src); src.position.set(0, 0, 0); src.updateMatrixWorld(true); const size = phone ? 0.9 : 1.12; g.scale.setScalar(size); const v = new Vector3(); g.updateMatrixWorld(true)
      src.traverse((m) => { if (!m.isMesh) return; if (!own) m.material = F[m.material.name] || F.ink; m.castShadow = m.receiveShadow = true; const p = m.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 260)); src.updateMatrixWorld(); for (let k = 0; k < p.count; k += st) { v.fromBufferAttribute(p, k); m.localToWorld(v); pts.push(v.x * 1, v.y * 1, v.z * 1) } })
      this.s.add(g); const [den, res, pose] = KIND[id] || [1.2, 0.18, [0.2, -0.5, 0]], b = this.w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 40 + i * 3, 0).setCanSleep(true).setLinearDamping(0.12).setAngularDamping(0.5).setCcdEnabled(true)), arr = new Float32Array(pts)
      const c = this.w.createCollider(RAPIER.ColliderDesc.convexHull(arr).setDensity(den).setRestitution(res).setFriction(0.72), b); g.visible = false; b.setEnabled(false)
      return { id, i, g, b, c, pose: new Quaternion().setFromEuler(new Euler(...pose)), den, grow: 1, size }
    })
    this.ray = new Raycaster(); this.plane = new Plane(); this.fit()
  }
  fit() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.phone ? 2 : 1.6)); this.r.setSize(w, h, false)
    const a = w / h, c = this.cam; c.aspect = a; const wide = this.phone ? 4.5 : 11.2, d = Math.max(wide / 2 / Math.tan(c.fov * Math.PI / 360) / a, 11); c.position.set(0, d * 0.27, d); c.lookAt(0, this.phone ? d * 0.105 : d * 0.13, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.d = d
    const half = Math.tan(c.fov * Math.PI / 360) * d * a; this.half = half; this.walls.forEach((q) => this.w.removeCollider(q, false)); const box = (x, y, z, X, Z) => this.walls.push(this.w.createCollider(RAPIER.ColliderDesc.cuboid(X, 30, Z).setTranslation(x, 30, z).setFriction(0.2).setRestitution(0.2))); box(-half - 0.9, 0, 0, 1, 20); box(half + 0.9, 0, 0, 1, 20); box(0, 0, -2.9, 30, 1); box(0, 0, 2.7, 30, 1); this.things.forEach((q) => q.b.isEnabled() && q.b.wakeUp())
  }
  drop() { if (this.dropped) return; this.dropped = true; const mix = [...this.things].sort((a, b) => ((a.i * 7) % 16) - ((b.i * 7) % 16)); mix.forEach((q, k) => { const x = ((k * 0.618) % 1 * 2 - 1) * this.half * 0.74; q.b.setTranslation({ x, y: 5.5 + k * 0.75, z: ((k * 0.37) % 1 - 0.5) * 2.2 }, true); const e = new Quaternion().setFromEuler(new Euler(k * 1.7, k * 2.3, k * 0.9)); q.b.setRotation(e, true); q.b.setLinvel({ x: 0, y: -5, z: 0 }, true); q.b.setAngvel({ x: Math.sin(k) * 3, y: Math.cos(k * 2) * 3, z: Math.sin(k * 3) * 3 }, true); q.b.setEnabled(true); q.g.visible = true }) }
  cast(x, y) { this.ray.setFromCamera(new Vector2(x, y), this.cam); const o = this.ray.ray.origin, d = this.ray.ray.direction, h = this.w.castRay(new RAPIER.Ray(o, d), 60, true, undefined, undefined, undefined, undefined, (c) => !!c.parent()); if (!h) return null; const b = h.collider.parent(), q = this.things.find((k) => k.b.handle === b.handle); return q ? { q, p: o.clone().addScaledVector(d, h.timeOfImpact) } : null }
  down(x, y) { this.idle = -1e9; const h = this.cast(x, y); if (!h) return false; const n = new Vector3(); this.cam.getWorldDirection(n); this.plane.setFromNormalAndCoplanarPoint(n, h.p); const t = h.q.b.translation(); this.held = { q: h.q, off: new Vector3(t.x, t.y, t.z).sub(h.p), to: new Vector3(t.x, t.y, t.z) }; this.last = [x, y]; if (h.q !== this.picked) h.q.b.wakeUp(); return true }
  move(x, y) { this.mouse.set(x, y); const h = this.held; if (!h) return; if (h.q === this.picked) { this.spin += (x - this.last[0]) * 4.2; this.tilt = clamp(this.tilt - (y - this.last[1]) * 2, -1, 1); this.last = [x, y]; return } this.ray.setFromCamera(new Vector2(x, y), this.cam); const p = new Vector3(); if (this.ray.ray.intersectPlane(this.plane, p)) { h.to.copy(p).add(h.off); h.to.y = Math.max(0.35, h.to.y); h.to.x = clamp(h.to.x, -this.half + 0.5, this.half - 0.5) } }
  up() { this.held = null }
  pick(id) {
    const q = this.things.find((k) => k.id === id) || null; if (q === this.picked) return; if (this.picked) this.put(); if (!q) return; if (!this.dropped) this.drop()
    this.picked = q; const p = q.b.translation(), r = q.b.rotation(); q.from = { p: new Vector3(p.x, Math.min(p.y, 9), p.z), r: new Quaternion(r.x, r.y, r.z, r.w), t: 0 }; q.b.setBodyType(RAPIER.RigidBodyType.KinematicPositionBased, true); q.c.setSensor(true); this.spin = 0; this.tilt = 0; this.onPick?.(id)
    this.things.forEach((k) => { if (k === q) return; const s = k.b.translation(), m = k.b.mass(), dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz) + 0.3; if (d < 2.4) k.b.applyImpulse({ x: dx / d * m * 1.6 / d, y: m * 2.2 / d, z: dz / d * m * 1.2 / d }, true); else k.b.wakeUp() })
  }
  put() { const q = this.picked; if (!q) return; this.picked = null; q.c.setSensor(false); q.b.setBodyType(RAPIER.RigidBodyType.Dynamic, true); q.b.setLinvel({ x: (Math.random() - 0.5) * 3, y: 1.5, z: -3 }, true); q.b.setAngvel({ x: -2, y: 2, z: 1 }, true); this.onPick?.(null) }
  hop(id) { const q = this.things.find((k) => k.id === id); if (!q || q === this.picked || !this.dropped) return; const m = q.b.mass(); q.b.applyImpulse({ x: (Math.random() - 0.5) * m, y: m * 4.6, z: 0 }, true); q.b.applyTorqueImpulse({ x: 0.1 * m, y: 0.16 * m, z: (Math.random() - 0.5) * 0.3 * m }, true) }
  tick(dt) {
    this.fit(); dt = Math.min(dt, 0.05); this.t += dt; this.acc += dt; this.idle += dt; if (this.dropped && this.idle > 6 && !this.picked && !this.held) { this.idle = 1.5; this.hop(this.things[Math.floor(Math.random() * this.things.length)].id) }
    const h = this.held; let n = 0; while (this.acc > 1 / 60 && n++ < 4) { this.acc -= 1 / 60; if (h && h.q !== this.picked) { const p = h.q.b.translation(), k = 14; h.q.b.setLinvel({ x: (h.to.x - p.x) * k, y: (h.to.y - p.y) * k, z: (h.to.z - p.z) * k }, true); const a = h.q.b.angvel(); h.q.b.setAngvel({ x: a.x * 0.93, y: a.y * 0.93, z: a.z * 0.93 }, true) } this.w.step() } if (n >= 4) this.acc = 0
    for (const q of this.things) {
      if (q === this.picked) {
        const f = q.from; f.t = Math.min(1, f.t + dt / 0.85); const e = 1 - (1 - f.t) ** 4, big = this.phone ? 2.05 : 2.35, D = this.d * (this.phone ? 0.42 : 0.36), dir = new Vector3(0, 0, 0); this.cam.getWorldDirection(dir); const to = this.cam.position.clone().addScaledVector(dir, this.d - D); if (!this.phone) to.x += this.half * (D / this.d) * 0.52; to.y += (this.phone ? 0.0 : 0.05) + Math.sin(this.t * 1.3) * 0.05; const p = f.p.clone().lerp(to, e); p.y += Math.sin(Math.PI * e) * 0.5; if (!h) { this.spin += dt * 0.45; this.tilt *= 0.97 }
        const y = new Quaternion().setFromEuler(new Euler(-this.tilt, this.spin, 0)), r = f.r.clone().slerp(y.multiply(q.pose), sm(f.t)); q.b.setNextKinematicTranslation(p); q.b.setNextKinematicRotation(r); q.grow += ((big * (1 - D / this.d) * 1.15) - q.grow) * 0.09; q.g.position.copy(p); q.g.quaternion.copy(r); q.g.scale.setScalar(q.size * q.grow); continue
      }
      const p = q.b.translation(), r = q.b.rotation(); q.grow += (1 - q.grow) * 0.14; q.g.position.set(p.x, p.y, p.z); q.g.quaternion.set(r.x, r.y, r.z, r.w); q.g.scale.setScalar(q.size * q.grow); if (p.y < -4 || Math.abs(p.x) > this.half + 4) { q.b.setTranslation({ x: 0, y: 7, z: 0 }, true); q.b.setLinvel({ x: 0, y: 0, z: 0 }, true) }
    }
    this.r.render(this.s, this.cam)
  }
  destroy() { this.s.traverse((o) => o.geometry?.dispose()); Object.values(this.F).forEach((m) => m.dispose()); this.s.environment?.dispose(); this.w.free(); this.r.dispose(); this.r.forceContextLoss() }
}
