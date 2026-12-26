// Four things as big as buildings, standing in a row in one dark hall. The camera walks past them; you can turn the one in front of you.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NeutralToneMapping, Group, Mesh, PlaneGeometry, BoxGeometry, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, BackSide, SpotLight, Vector2, Vector3, Box3, Color, Fog, BufferGeometry, BufferAttribute } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { People } from './people.js'
import { cast } from '../world/world.js'
import { finishes, quiet, studio } from './finish.js'
const GAP = 13, H = 5.2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (i, k) => { const x = Math.sin(i * 47.3 + k * 13.1) * 7351.9; return x - Math.floor(x) }
export function wall(n, w, d, h) { // the same pleats as everywhere else, run out along the whole row
  const pos = [], nor = [], uv = [], ix = [], l = Math.hypot(w, d)
  for (let i = 0; i < n; i++) { const x = (i - 6) * w, z0 = i % 2 ? d : 0, z1 = i % 2 ? 0 : d, b = pos.length / 3; for (const [X, Z, u] of [[x, z0, 0], [x + w, z1, 1]]) for (const y of [0, h]) { pos.push(X, y, Z); nor.push(-(z1 - z0) / l, 0, w / l); uv.push((u + i) * 0.5, y / 6) } ix.push(b, b + 2, b + 1, b + 2, b + 3, b + 1) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g
}
export function dim(r) { // what the steel sees: a dark room with a few long lamps
  const s = new Scene(), b = new BoxGeometry(1, 1, 1), add = (c, k, sc, p, side) => { const m = new Mesh(b, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), ...(side ? { side } : {}) })); m.scale.set(...sc); m.position.set(...p); s.add(m) }
  add('#1b1b1a', 1, [24, 16, 24], [0, 0, 0], BackSide); add('#ffffff', 9, [9, 0.2, 3], [-2, 7.4, 2]); add('#ffffff', 7, [0.2, 8, 1.6], [-11, 1, 4]); add('#dfe6ee', 4, [0.2, 8, 1], [11, 1, -2]); add('#ffffff', 1.6, [6, 3, 0.2], [2, 3, 11])
  const g = new PMREMGenerator(r), t = g.fromScene(s, 0.03).texture; g.dispose(); return t
}
// a few things lie flat by nature; here they stand up so you can see what they are
const POSE = { letter: [1.36, 0, 0], key: [1.1, 0, 0.5], stethoscope: [1.0, 0, 0] }
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
/** One we drew ourselves (render/hall.py), in our own finishes: public/things/h-<name>.glb, asked for as `h-<name>`; c-<name> is the same thing as a quiet gray device. */
async function drawn(n) {
  const src = (await loader.loadAsync(`/things/${n}.glb`)).scene, device = n.startsWith('c-'), F = device ? quiet() : finishes(); if (device) F.ink = F.shell; else { F.ink.color.set('#242423'); F.steel.roughness = 0.26; F.ash.color.set('#c4c3bf'); F.mist.color.set('#7f7e7c')
  Object.assign(F.ember, { toneMapped: false, envMapIntensity: 0.5, clearcoat: 0.3 }); F.ember.color.set('#ff501e') // the lamp in the hall turns orange into pink, so the orange keeps its own value
  }
  src.traverse((m) => { if (!m.isMesh) return; m.material = F[m.material.name] || F.ink; m.castShadow = m.receiveShadow = true }); return { n, src }
}
/** One object, standing up, with its own surface: /cms/t-<name>.glb */
export async function thing(n) {
  if (/^[hc]-/.test(n)) return drawn(n)
  const src = (await loader.loadAsync(`/cms/t-${n}.glb`)).scene
  src.traverse((m) => { if (!m.isMesh) return; const o = m.material, real = !!o.roughnessMap; m.material = new MeshStandardMaterial({ map: o.map, normalMap: o.normalMap, roughnessMap: o.roughnessMap, metalnessMap: o.metalnessMap, vertexColors: !!m.geometry.attributes.color && !o.map, roughness: real ? 1 : 0.5, metalness: real ? 0.85 : 0.22, side: o.side ?? 0 }); if (o.normalMap) m.material.normalScale.copy(o.normalScale); for (const t of [o.map, o.normalMap, o.roughnessMap]) if (t) t.anisotropy = 8; m.castShadow = m.receiveShadow = true })
  if (!POSE[n]) return { n, src }; const turn = new Group(), hold = new Group(); turn.add(src); turn.rotation.set(...POSE[n]); hold.add(turn); hold.updateMatrixWorld(true); return { n, src: hold }
}
export const things = async (names) => (await Promise.all(names.map((n) => thing(n).catch(() => null)))).filter(Boolean)
const free = (o) => o.traverse((m) => { m.geometry?.dispose(); [].concat(m.material || []).forEach((k) => { [k.map, k.normalMap, k.roughnessMap, k.metalnessMap].forEach((t) => t?.dispose()); k.dispose() }) })
export class Hall {
  /** Opens as soon as the thing you stand at is there; the others come when you get near. */
  static async make(canvas, names, o) { const h = new Hall(canvas, names, o); await h.load(clamp(Math.round(o.start?.() ?? 0), 0, names.length - 1)); return h }
  constructor(canvas, list, { phone, fly = [], center = false, crowd, aside = 0.44, day = false }) {
    Object.assign(this, { canvas, phone, fly, center, aside, T: 0, at: 0, to: 0, down: false, v: 0, tilt: 0, mouse: new Vector2(), mm: new Vector2() })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true
    const s = (this.s = new Scene()); const air = day ? '#d9d7d2' : '#0b0b0a'; s.background = new Color(air); s.fog = new Fog(air, day ? 20 : 15, day ? 52 : 40); s.environment = day ? studio(r) : dim(r); if (day) { s.environmentIntensity = 0.62; r.toneMappingExposure = 1 } this.cam = new PerspectiveCamera(30, 1, 0.1, 80); const N = (this.N = list.length), len = (N + 1) * GAP + 30
    const stone = new MeshStandardMaterial({ color: day ? '#e6e4df' : '#4a4947', roughness: 0.86, map: cast(), envMapIntensity: day ? 0.75 : 0.22, emissive: day ? '#8b8983' : '#000000' }), w = new Mesh(wall(Math.ceil(len / 3.2) + 6, 3.2, 2.4, 19), stone); w.position.set(-GAP, 0, -10.5); w.receiveShadow = true; s.add(w)
    const f = new Mesh(new PlaneGeometry(len + 70, 60), new MeshStandardMaterial({ color: day ? '#bfbdb8' : '#1c1b1b', roughness: day ? 0.8 : 0.62, metalness: day ? 0 : 0.1, envMapIntensity: day ? 0.9 : 0.3 })); f.rotation.x = -Math.PI / 2; f.position.set((N - 1) * GAP / 2, 0, 4); f.receiveShadow = true; s.add(f)
    this.q = list.map((n, i) => { const g = new Group(), t = new Group(), up = fly.includes(n) ? 1.5 : 0; g.add(t); g.position.set(i * GAP, up, 0); s.add(g); return { n, i, g, t, up, a: -0.45, r: 2.6, k: 1, born: 0, state: 0 } })
    this.key = new SpotLight('#ffffff', day ? 400 : list[0].startsWith('c-') ? 520 : 900, 40, 0.5, 0.75, 1.75); this.key.castShadow = true; this.key.shadow.mapSize.set(phone ? 1536 : 2048, phone ? 1536 : 2048); this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.07; this.key.shadow.radius = day ? 9 : 5; this.key.shadow.camera.near = 4; this.key.shadow.camera.far = 34
    this.rim = new SpotLight('#ffffff', day ? 90 : 420, 34, 0.6, 0.9, 1.8); s.add(this.key, this.key.target, this.rim, this.rim.target)
    // few people per thing, some of them just looking up
    const M = (this.M = N * (crowd || (phone ? 5 : 7))); this.P = new People(M, '#ffffff'); this.P.mesh.material.color.set('#1a1a19'); s.add(this.P.mesh)
    this.folk = Array.from({ length: M }, (_, i) => { const o = Math.floor(i / (M / N)), look = rnd(i, 3) < 0.62, side = rnd(i, 1) < 0.5 ? -1 : 1; return { i, o, side, x0: o * GAP, v: look ? 0 : side * (0.3 + rnd(i, 4) * 0.2), ph: rnd(i, 6), h: 0.66 + rnd(i, 7) * 0.1 } }); this.q.forEach((q) => this.stand(q))
    this.bind(); this.fit()
  }
  // people keep their distance from whatever is there
  stand(q) { this.folk.forEach((w) => { if (w.o !== q.i) return; w.x = w.x0 + w.side * (q.r * 0.5 + 0.5 + rnd(w.i, 5) * 2.6); w.z = q.r * 0.75 + 0.7 + rnd(w.i, 2) * 1.7 }) }
  async load(i) {
    const q = this.q[i]; if (!q || q.state) return; q.state = 1
    try {
      const { src } = await thing(q.n); if (this.dead) return free(src)
      const b = new Box3().setFromObject(src, true), z = b.getSize(new Vector3()), c = b.getCenter(new Vector3()); q.k = Math.min(H / z.y, (q.up ? 11 : 7.4) / Math.hypot(z.x, z.z)); q.r = Math.hypot(z.x, z.z) * q.k / 2
      src.position.x -= c.x; src.position.y -= b.min.y; src.position.z -= c.z; src.traverse((m) => { if (m.isMesh) [m.material.map, m.material.normalMap, m.material.roughnessMap].forEach((t) => t && this.r.initTexture(t)) }); q.src = src; q.t.add(src); q.born = this.T; q.state = 2; this.stand(q)
    } catch (e) { q.state = 3; console.warn('3D scene:', q.n, e) }
  }
  // what is near gets fetched, closest first and one at a time; what is far away is let go
  feed() { let best = -1, m = 1e9; this.q.forEach((q) => { const d = Math.min(Math.abs(q.i - this.to), Math.abs(q.i - this.at)); if (q.state === 2 && d > 4) { q.t.remove(q.src); free(q.src); q.src = null; q.state = 0 } if (!q.state && d < 2.6 && d < m) { m = d; best = q.i } }); if (best >= 0 && (m < 0.6 || !this.q.some((q) => q.state === 1))) this.load(best) }
  bind() {
    let x = 0, y = 0, sx = 0, sy = 0; const c = this.canvas
    c.addEventListener('pointerdown', (e) => { this.down = true; x = sx = e.clientX; y = sy = e.clientY; if (e.pointerType === 'mouse') c.setPointerCapture(e.pointerId) })
    c.addEventListener('pointermove', (e) => { const w = c.clientWidth, h = c.clientHeight, r = c.getBoundingClientRect(); this.mouse.set((e.clientX - r.left) / w * 2 - 1, (e.clientY - r.top) / h * 2 - 1); if (!this.down) return; if (e.pointerType === 'mouse') { this.v = (e.clientX - x) * 0.008; this.q[Math.round(this.at)].a += this.v; this.tilt = clamp(this.tilt + (e.clientY - y) * 0.003, -0.15, 0.35) } x = e.clientX; y = e.clientY })
    const up = (e) => { if (!this.down) return; this.down = false; const dx = e.clientX - sx; if (e.pointerType !== 'mouse' && Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(e.clientY - sy)) this.onSwipe?.(dx < 0 ? 1 : -1) }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', () => { this.down = false })
  }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  pace(dt) { if (dt > 0.2) return; this.slow = (this.slow ?? 0.016) * 0.96 + dt * 0.04; this.beat = (this.beat || 0) + 1; if (this.beat > 60 && this.slow > 0.026 && this.r.getPixelRatio() > 1) { this.beat = 0; this.r.setPixelRatio(Math.max(1, this.r.getPixelRatio() * 0.85)); this.r.setSize(this.W, this.H, false) } }
  tick(dt, still) {
    this.fit(); this.pace(dt); dt = Math.min(dt, 0.05); this.T += dt; const e = still ? 1 : 1 - Math.exp(-dt * 4.2), was = this.at; this.at += (this.to - this.at) * e; this.mm.lerp(this.mouse, 1 - Math.exp(-dt * 3)); const go = clamp(Math.abs(this.to - this.at) * 1.4), a = this.cam.aspect, tall = this.center || a < 1.25, X = this.at * GAP, i = clamp(Math.round(this.at), 0, this.N - 1), q = this.q[i]
    if (!this.down) { this.v *= Math.exp(-dt * 2.4); this.tilt *= Math.exp(-dt * 1.6) }
    this.feed(); this.q.forEach((o, k) => { const on = k === i, gr = still ? 1 : 1 - (1 - clamp((this.T - o.born) / 0.7)) ** 4; o.t.scale.setScalar(o.k * (0.86 + 0.14 * gr)); if (on && !this.down) o.a += this.v; if (!still) o.a += dt * (on && this.down ? 0 : 0.16); o.t.rotation.y = o.a + (k - this.at) * 0.7; o.g.rotation.x = on ? this.tilt : 0; if (o.up) o.g.position.y = o.up + Math.sin(this.T * 0.9 + k) * 0.18; o.g.visible = Math.abs(k - this.at) < 1.9 })
    // stand low, so the thing towers; step back while walking to the next one
    const d = this.center ? 15 / Math.min(1.1, a) : tall ? 12.6 / Math.max(0.62, a * 0.9) * 0.98 : 14.6, side = tall ? 0 : -d * 0.268 * a * this.aside, back = go * 2.2; this.cam.position.set(X + side + this.mm.x * 0.7, 1.35 - this.mm.y * 0.35 + go * 0.5, d + back); this.cam.lookAt(X + side + this.mm.x * 0.2, tall ? 2.35 : 2.75, 0)
    this.key.position.set(X - 6.5, 15, 9.5); this.key.target.position.set(X, 1.8, 0); this.rim.position.set(X + 7, 9, -7.5); this.rim.target.position.set(X, 2.6, 0); this.key.target.updateMatrixWorld(); this.rim.target.updateMatrixWorld()
    this.folk.forEach((w, k) => { if (w.v && !still) { w.x += w.v * dt; w.ph += dt * 1.1; if (Math.abs(w.x - w.x0) > GAP / 2) w.x = w.x0 - Math.sign(w.v) * GAP / 2 } this.P.set(k, w.x, 0, w.z, w.v ? Math.PI / 2 * Math.sign(w.v) : Math.atan2(w.x0 - w.x, -w.z), w.h, w.ph, w.v ? 0.55 : 0.05) }); this.P.flush(); this.r.render(this.s, this.cam); return was
  }
  destroy() { this.dead = true; this.q.forEach((q) => q.src && free(q.src)); this.s.environment?.dispose(); this.s.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose() }) }); this.r.dispose(); this.r.forceContextLoss() }
}
