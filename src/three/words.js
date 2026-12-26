// The first-line test in 3D: a sentence as blocks, one lighthouse and a hall full of people who haven't heard of you yet.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NeutralToneMapping, Mesh, PlaneGeometry, BoxGeometry, CylinderGeometry, MeshStandardMaterial, ShaderMaterial, AdditiveBlending, DoubleSide, SpotLight, Vector2, Vector3, Box3, Color, Fog, CanvasTexture, Raycaster, Plane, Group } from 'three'
import RAPIER from '@dimforge/rapier3d-compat'
import { wall, dim, thing } from './hall.js'
import { People } from './people.js'
import { cast } from '../world/world.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (i, k = 0) => { const x = Math.sin(i * 47.3 + k * 13.1) * 7351.9; return x - Math.floor(x) }, UP = new Vector3(0, 1, 0)
const TOWER = 9.4, HI = 0.94, DEEP = 0.62 // how high the tower is; how tall and thick a word is
// where the camera stands: x, y, z, then what it looks at
const CAM = { intro: [[-2.4, 1.6, 13.6], [-2.1, 4.5, -7]], words: [[-3.7, 2.3, 21.5], [-3.1, 4.1, -2]], light: [[-3, 8.6, 21], [-2.4, 2.6, -2]], own: [[-3.7, 2.3, 21.5], [-3.1, 4.1, -2]], dark: [[-1.4, 1.7, 17], [0.6, 2.6, 0]] }
const CAMP = { intro: [[0.6, 1.5, 18], [0.1, 4.1, -7]], words: [[0, 2.4, 25], [0, 3.2, 0]], facts: [[0, 2.6, 26], [0, 1.7, 0]], light: [[0, 9.5, 26], [0, 2.6, -2]], own: [[0, 2.6, 26], [0, 1.7, 0]], dark: [[0, 2.4, 24], [0, 2.4, 0]] }
const S = 200, font = `900 ${S * 0.72}px "Söhne", Helvetica, Arial, sans-serif`, pen = (x) => { x.font = font; x.letterSpacing = `${-S * 0.72 * 0.045}px` }, ruler = () => (ruler.x ||= document.createElement('canvas').getContext('2d'))
const wide = (text) => { const x = ruler(); pen(x); return Math.ceil(x.measureText(text).width + S * 0.5) / S * HI } // how wide a word's block is at full size
function face(text, hot, w = wide(text)) { // the word, cast on the front of its block
  const c = document.createElement('canvas'), x = c.getContext('2d'), full = w / HI * S; c.width = Math.min(3072, Math.round(full)); c.height = S; const k = c.width / full
  x.fillStyle = hot ? '#FF501E' : '#dcdcd8'; x.fillRect(0, 0, c.width, S); x.scale(k, 1); pen(x); x.fillStyle = '#121211'; x.textBaseline = 'alphabetic'; x.fillText(text, S * 0.23, S * 0.74)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return { t, w }
}
export class Words {
  static async make(canvas, o) { const [m] = await Promise.all([thing('lighthouse'), RAPIER.init(), document.fonts?.load?.('900 100px "Söhne"')]); return new Words(canvas, m.src, o) }
  constructor(canvas, tower, { phone, onWord, onLand, onCrowd }) {
    Object.assign(this, { canvas, phone, onWord, onLand, onCrowd, T: 0, acc: 0, mode: 'intro', words: [], shake: 0, glow: 0, beam: 0, seen: 0, auto: false, aim: new Vector3(6, 0, 6), to: new Vector3(6, 0, 6), mm: new Vector2(), mouse: new Vector2(), drop: [] })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true
    const s = (this.s = new Scene()); s.background = new Color('#090908'); s.fog = new Fog('#090908', 20, 54); s.environment = dim(r); s.environmentIntensity = 0.5; this.cam = new PerspectiveCamera(30, 1, 0.1, 90)
    const w = new Mesh(wall(22, 3.4, 2.6, 24), new MeshStandardMaterial({ color: '#4a4947', roughness: 0.86, map: cast(), envMapIntensity: 0.2 })); w.position.set(-16, 0, -12); w.receiveShadow = true; s.add(w)
    const f = new Mesh(new PlaneGeometry(120, 70), new MeshStandardMaterial({ color: '#23211f', roughness: 0.7, metalness: 0.05, envMapIntensity: 0.25 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; s.add(f)
    // the lighthouse
    const b = new Box3().setFromObject(tower, true), z = b.getSize(new Vector3()), c = b.getCenter(new Vector3()), k = TOWER / z.y; tower.position.set(-c.x, -b.min.y, -c.z); this.home = new Vector3(phone ? 0 : 2.9, 0, -6.6); const g = (this.tower = new Group()); g.add(tower); g.scale.setScalar(k); g.position.copy(this.home); s.add(g); this.lamp = this.home.clone().add(new Vector3(0, TOWER * 0.745, 0)); this.base = Math.max(z.x, z.z) * k / 2
    this.key = new SpotLight('#ffffff', 700, 50, 0.62, 0.85, 1.7); this.key.position.set(-9, 17, 12); this.key.target.position.set(1, 1.5, -2); this.key.castShadow = true; this.key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.05; this.key.shadow.radius = 5; this.key.shadow.camera.near = 5; this.key.shadow.camera.far = 42
    this.rim = new SpotLight('#ffffff', 420, 44, 0.6, 0.9, 1.7); this.rim.position.set(11, 12, -9); this.rim.target.position.set(0, 3, 0); this.ray = new SpotLight('#fff1e4', 0, 46, 0.12, 0.55, 1.25); this.ray.castShadow = !phone; this.ray.shadow.mapSize.set(1024, 1024); this.ray.shadow.bias = -0.0005; this.ray.shadow.camera.near = 1.4; this.ray.position.copy(this.lamp); s.add(this.key, this.key.target, this.rim, this.rim.target, this.ray, this.ray.target)
    this.cone = new Mesh(new CylinderGeometry(0.16, 1, 1, 48, 1, true).translate(0, -0.5, 0), new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=-position.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float h;varying vec3 n,v;uniform float k;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.93,.86)*k*e*(.34*(1.-h)+.05),1.);}' })); this.cone.frustumCulled = false; s.add(this.cone)
    this.bulb = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy*5.,0.,0.));}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float d=length(u)*2.;gl_FragColor=vec4(vec3(1.,.9,.8)*k*(pow(max(0.,1.-d),4.)*.9+pow(max(0.,1.-d*5.),2.)),1.);}' })); this.bulb.position.copy(this.lamp); s.add(this.bulb)
    // people
    const n = (this.n = phone ? 64 : 110); this.P = new People(n, '#ffffff'); this.P.mesh.material.color.set('#1d1d1b'); s.add(this.P.mesh); const W = phone ? 9 : 17
    this.folk = Array.from({ length: n }, (_, i) => { const back = rnd(i, 9) < 0.34, v = (rnd(i, 1) < 0.5 ? -1 : 1) * (0.55 + rnd(i, 2) * 0.5); return { x: (rnd(i, 3) - 0.5) * 2 * W, z: back ? -3.4 + rnd(i, 4) * 3.6 : 4.6 + rnd(i, 4) * (phone ? 6 : 4.6), v, W, ph: rnd(i, 5), h: 0.92 + rnd(i, 6) * 0.14, in: 0, tx: 0, tz: 0, sp: 1.5 + rnd(i, 7) * 0.9, turn: v > 0 ? 1.57 : -1.57 } })
    // the ground, and the block the tower stands on
    this.w = new RAPIER.World({ x: 0, y: -16, z: 0 }); this.w.numSolverIterations = 14; this.w.createCollider(RAPIER.ColliderDesc.cuboid(60, 1, 60).setTranslation(0, -1, 0).setFriction(1)); this.X = phone ? 0 : 1.6; this.Z = phone ? 2.4 : 2.6; const half = phone ? 3.4 : 4.45; this.sz = phone ? 0.8 : 1; for (const q of [-1, 1]) this.w.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 30, 8).setTranslation(this.X + q * (half + 0.5), 28, this.Z)); this.half = half
    this.rc = new Raycaster(); this.fl = new Plane(UP, 0); this.box = new BoxGeometry(1, 1, 1); this.bind(); this.fit(); const [p, l] = (phone ? CAMP : CAM).intro; this.cp = new Vector3(...p); this.cl = new Vector3(...l)
  }
  /** Build a line as a wall of words, top row first. `list` = [{ text, heavy, hot }] */
  say(list) {
    this.clear(); const room = this.half * 2 - 0.4, G = 0.07, W = list.map((o) => wide(o.text)); let z = this.sz, rows
    const fold = (max, k) => { const out = [[]]; let x = 0; W.forEach((w, i) => { const q = Math.min(w * k, room); if (x + q > max + 0.001 && out[out.length - 1].length) { out.push([]); x = 0 } out[out.length - 1].push(i); x += q + G }); return out }
    while ((rows = fold(room, z)).length > 5 && z > 0.42) z *= 0.92
    // even rows: the narrowest wall that still has this many rows, then every row is filled out to the same width so nothing falls off the end
    let max = room; const widest = Math.min(room, Math.max(...W) * z); while (max - 0.1 >= widest && fold(max - 0.1, z).length === rows.length) max -= 0.1
    rows = fold(max, z); const long = Math.max(...rows.map((r) => r.reduce((a, i) => a + Math.min(W[i] * z, room) + G, -G)))
    rows.forEach((row, j) => { const ws = row.map((i) => Math.min(W[i] * z, room)), extra = (long - ws.reduce((a, w) => a + w + G, -G)) / row.length; let px = this.phone ? this.X - long / 2 : this.X - this.half + 0.2; row.forEach((n, i) => { const k = ws[i] / W[n], w = ws[i] + extra, f = face(list[n].text, list[n].hot, w / k); this.drop.push({ q: { ...list[n], ...f, w, h: HI * k, straight: true }, x: px + w / 2, y: 9 + (rows.length - 1 - j) * 2.2, at: this.T + (rows.length - 1 - j) * 0.42 + i * 0.03 }); px += w + G }) })
  }
  /** One more thing, from high up. */
  add(o) { this.loose(); const f = face(o.text, o.hot), k = Math.min(this.sz, (this.half * 2 - 0.4) / f.w), w = f.w * k; const x = this.X + (rnd(this.words.length, 3) - 0.5) * Math.max(0, this.half * 2 - w - 0.6) * 0.4; this.drop.push({ q: { ...o, ...f, w, h: HI * k }, x: this.phone ? x : Math.min(x, this.X + this.half - w / 2 - 0.2), y: 12, at: (this.last = Math.max(this.T, (this.last || 0) + 0.7)) }) }
  spawn({ q, x, y }) {
    const m = new MeshStandardMaterial({ color: q.hot ? '#e2430f' : '#cfcfca', roughness: 0.82, envMapIntensity: 0.5 }), fr = new MeshStandardMaterial({ map: q.t, roughness: 0.82, envMapIntensity: 0.5 }), mesh = new Mesh(this.box, [m, m, m, m, fr, m]); mesh.scale.set(q.w, q.h, DEEP); mesh.castShadow = mesh.receiveShadow = true; this.s.add(mesh)
    const b = this.w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, this.Z).enabledRotations(false, false, !q.straight).enabledTranslations(true, true, false).setAngularDamping(1.2).setCcdEnabled(true)); this.w.createCollider(RAPIER.ColliderDesc.cuboid(q.w / 2, q.h / 2, 5 /* deeper than it looks, so blocks never part along the locked axis */).setDensity(q.heavy ? 0.4 : 0.07).setRestitution(q.heavy ? 0.03 : 0.16).setFriction(0.9), b)
    const o = { ...q, m, fr, mesh, b, vy: 0, hit: false, off: false }; mesh.userData.o = o; this.words.push(o); if (q.feather) { b.setGravityScale(0.12, true); b.setLinvel({ x: 0, y: -4.5, z: 0 }, true); o.fly = this.T + 1.25 }
  }
  /** It weighs nothing, so off it goes. */
  lift(o) { if (o.off) return; o.off = true; o.mesh.castShadow = false; this.loose(); const b = o.b; b.setEnabledTranslations(true, true, true, true); b.setEnabledRotations(true, true, true, true); b.setGravityScale(-0.16, true); b.setLinearDamping(0.5); for (let i = 0; i < b.numColliders(); i++) b.collider(i).setSensor(true); const s = rnd(this.words.indexOf(o), 8) - 0.5; b.setLinvel({ x: s * 1.4, y: 1.5, z: 0.25 + (this.air = ((this.air || 0) + 1) % 4) * 0.75 }, true); b.setAngvel({ x: 0.3 + s * 0.5, y: s * 0.9, z: s * 0.8 }, true); this.words.forEach((q) => q.b.wakeUp()) }
  // words that landed in line may tumble once something moves
  loose() { this.words.forEach((q) => { if (q.straight && !q.off) { q.straight = false; q.b.setEnabledRotations(false, false, true, true) } }) }
  nudge(o) { o.b.applyImpulse({ x: 0, y: o.b.mass() * 2.6, z: 0 }, true) }
  gone(o) { this.w.removeRigidBody(o.b); this.s.remove(o.mesh); o.t.dispose(); o.m.dispose(); o.fr.dispose() }
  clear() { this.drop = []; this.words.forEach((o) => this.gone(o)); this.words = [] }
  /** Drive past the words once, at night. Calls back when they are out of sight. */
  pass(sec, then) { this.go = { t: 0, sec, then }; this.mode = 'pass' }
  step(mode) { this.go = null; this.low = false; this.mode = mode; if (mode === 'light') { this.seen = 0; this.done = false; this.folk.forEach((p) => { p.in = 0 }) } }
  bind() {
    const c = this.canvas, xy = (e) => { const r = c.getBoundingClientRect(); this.mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)) }
    const pick = () => { this.rc.setFromCamera(this.mouse, this.cam); return this.rc.intersectObjects(this.words.filter((o) => !o.off).map((o) => o.mesh))[0]?.object.userData.o }
    c.addEventListener('pointermove', (e) => { xy(e); if (this.mode === 'words' && e.pointerType === 'mouse') { const o = pick(); c.style.cursor = o ? 'pointer' : ''; this.over = o } if (this.mode === 'light') { this.auto = false; this.point() } })
    c.addEventListener('pointerdown', (e) => { xy(e); if (this.mode === 'light') { this.auto = false; this.point() } if (this.mode === 'words') { const o = pick(); if (o) this.onWord?.(o) } })
  }
  point() { const p = new Vector3(); this.rc.setFromCamera(this.mouse, this.cam); if (this.rc.ray.intersectPlane(this.fl, p)) { const L = this.phone ? 10 : 18; this.to.set(clamp(p.x, -L, L), 0, clamp(p.z, -8, 12)) } }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = this.phone ? 34 : w / h < 1.5 ? 36 : 30; this.phone && this.cam.setViewOffset(w, h, 0, h * 0.2, w, h); this.cam.updateProjectionMatrix() }
  tick(dt, still) {
    this.fit(); if (dt < 0.2) { this.slow = (this.slow ?? 0.016) * 0.96 + dt * 0.04; if ((this.beat = (this.beat || 0) + 1) > 60 && this.slow > 0.027 && this.r.getPixelRatio() > 1) { this.beat = 0; this.r.setPixelRatio(Math.max(1, this.r.getPixelRatio() * 0.85)); this.r.setSize(this.W, this.H, false) } }
    dt = Math.min(dt, 0.05); this.T += dt; const lit = this.mode === 'light', L = (a, b, k) => a + (b - a) * (still ? 1 : 1 - Math.exp(-dt * k))
    // words
    this.drop = this.drop.filter((d) => { if (d.at > this.T) return true; this.spawn(d); return false }); this.acc += dt; let g = 0; while (this.acc > 1 / 60 && g++ < 4) { this.acc -= 1 / 60; this.w.timestep = 1 / 60; this.words.forEach((o) => { o.vy = o.b.linvel().y; if (o.off || o.straight) return; const q = o.b.rotation(), a = 2 * Math.atan2(q.z, q.w), t = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(t) > 0.55 && Math.abs(o.b.angvel().z) < 3) o.b.applyTorqueImpulse({ x: 0, y: 0, z: -Math.sign(t) * o.b.mass() * o.w * 0.035 }, true) }); this.w.step(); this.words.forEach((o) => { if (!o.hit && o.vy < -3 && o.b.linvel().y > -1) { o.hit = true; if (o.heavy) { this.shake = Math.min(1, this.shake + (o.hot ? 0.9 : 0.25)); this.scare = this.T } this.onLand?.(o) } }) }
    for (const o of [...this.words]) { const t = o.b.translation(), q = o.b.rotation(); o.mesh.position.set(t.x, t.y, t.z); o.mesh.quaternion.set(q.x, q.y, q.z, q.w); if (o.fly && this.T > o.fly) { o.fly = 0; this.lift(o) } o.mesh.visible = this.mode !== 'dark' || this.key.intensity > 40; const h = o === this.over && !o.off ? 1.035 : 1; o.mesh.scale.set(o.w * h, o.h * h, DEEP); if (o.off && t.y > 13) { this.gone(o); this.words.splice(this.words.indexOf(o), 1) } }
    // the light
    if (lit && this.auto) { const a = this.T * 0.55, R = this.phone ? 6 : 9; this.to.set(Math.sin(a) * R, 0, 2.6 + Math.cos(a * 1.31) * 5.4) }
    this.aim.x = L(this.aim.x, this.to.x, 5); this.aim.z = L(this.aim.z, this.to.z, 5); this.beam = L(this.beam, lit ? 1 : this.mode === 'own' ? 0.55 : 0, this.go ? 9 : 2.2); if (this.mode === 'own') this.to.set(Math.sin(this.T * 0.4) * 9, 0, 7)
    const end = this.aim, d = this.lamp.distanceTo(end), R = 1.9; this.ray.intensity = this.beam * 1500; this.ray.target.position.copy(end); this.ray.target.updateMatrixWorld(); this.ray.angle = Math.atan(R * 1.25 / d); this.ray.visible = this.beam > 0.01; this.cone.visible = this.bulb.visible = this.beam > 0.01; this.cone.position.copy(this.lamp); this.cone.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), end.clone().sub(this.lamp).normalize()); this.cone.scale.set(R, d, R); this.cone.material.uniforms.k.value = this.beam; this.bulb.material.uniforms.k.value = this.beam
    this.glow = L(this.glow, this.done ? 1 : 0, 1.2); this.key.intensity = L(this.key.intensity, this.mode === 'intro' ? 380 : this.mode === 'dark' ? 0 : this.mode === 'pass' ? 1300 : lit ? 240 + this.glow * 900 : 1250, this.mode === 'dark' || this.go ? 7 : 1.8); this.rim.intensity = L(this.rim.intensity, this.mode === 'dark' ? 0 : lit && !this.done ? 160 : 420, this.mode === 'dark' ? 6 : 1.8); this.s.environmentIntensity = L(this.s.environmentIntensity, this.mode === 'dark' ? 0.012 : 0.5, this.mode === 'dark' ? 7 : 2)
    // people: they walk past until the light finds them
    const scare = this.scare && this.T - this.scare < 0.7
    this.folk.forEach((p, i) => {
      if (lit && !p.in && ((p.x - end.x) ** 2 + (p.z - end.z) ** 2 < R * R || (this.done && rnd(i, 4) < this.T % 1))) { p.in = 1; const k = this.seen++, per = this.phone ? 11 : 17, ring = Math.floor(k / per), a = 0.42 + ((k % per) + (ring % 2) * 0.5) / per * 2.3, q = this.half + 0.9 + ring * 0.92 + rnd(i, 12) * 0.35; p.tx = this.X - Math.cos(a) * q; p.tz = this.Z - 0.6 + Math.sin(a) * q * 0.72; this.onCrowd?.(this.seen, this.n) }
      let e = 0
      if (p.in) { const x = p.tx - p.x, z = p.tz - p.z, m = Math.hypot(x, z); if (m > 0.08) { const s = Math.min(m, p.sp * dt * (still ? 99 : 1)); p.x += x / m * s; p.z += z / m * s; e = 0.75; p.turn = Math.atan2(x, z) } else p.turn += (((Math.atan2(this.X - p.x, this.Z - 1 - p.z) - p.turn + 9.4248) % 6.2832) - 3.1416) * Math.min(1, dt * 5) }
      else if (!still) { if (!lit && this.mode !== 'intro' && p.z > 3) { const q = this.half + 0.7, u = p.x - this.X; if (Math.abs(u) < q) p.v = Math.abs(p.v) * Math.sign(u || 1) } const run = !lit && this.mode !== 'intro' && p.z > 3 && Math.abs(p.x - this.X) < this.half + 0.6; p.x += p.v * dt * (scare || run ? 2.6 : 1); if (Math.abs(p.x) > p.W) p.x = -Math.sign(p.v) * p.W; e = scare || run ? 1 : 0.55; p.turn = p.v > 0 ? 1.57 : -1.57 }
      p.ph += dt * (e ? 1.25 * (0.7 + p.sp * 0.3) : 0); this.P.set(i, p.x, 0, p.z, p.turn, p.h, p.ph, e || 0.03, this.done && p.in === 1 && i % 6 === 0 ? 2 : 0)
    }); this.P.flush(); if (lit && !this.done && this.seen >= this.n * 0.6) this.done = true
    // camera
    let [p, l] = (this.phone ? CAMP[this.mode] : CAM[this.mode === 'facts' ? 'words' : this.mode]) || [[0, 2, 20], [0, 2, 0]], K = 1.7
    if (this.low && this.phone) { p = [p[0], p[1], p[2] + 3]; l = [l[0], l[1] - 3.4, l[2]] }
    if (this.go) { const g = this.go; g.t += dt; const u = Math.min(1, g.t / g.sec), e = u < 0.5 ? 0.5 - Math.pow(1 - 2 * u, 1.6) / 2 : 0.5 + Math.pow(2 * u - 1, 1.6) / 2, D = this.phone ? 13.5 : 11.5, q = (e * 2 - 1) * (this.phone ? 7.5 : 11.5), y = this.phone ? 0.5 : 2.1; p = [this.X + q, 1.9, this.Z + D]; l = [this.X + q * (this.phone ? 0.86 : 0.6), y, this.Z]; K = g.t < 0.05 || still ? 999 : 14; if (still) { p[0] = l[0] = this.X }; if (u >= 1) { const f = g.then; this.go = null; this.step('dark'); f?.() } } this.mm.lerp(this.mouse, 1 - Math.exp(-dt * 2.5)); this.cp.set(L(this.cp.x, p[0], K), L(this.cp.y, p[1], K), L(this.cp.z, p[2], K)); this.cl.set(L(this.cl.x, l[0], K), L(this.cl.y, l[1], K), L(this.cl.z, l[2], K)); this.shake *= Math.exp(-dt * 7); const j = this.shake * 0.16
    this.cam.position.set(this.cp.x + this.mm.x * (lit ? 0.2 : 0.6), this.cp.y + this.mm.y * 0.25 + Math.sin(this.T * 71) * j, this.cp.z); this.cam.lookAt(this.cl.x + Math.sin(this.T * 53) * j * 0.5, this.cl.y, this.cl.z); this.r.render(this.s, this.cam)
  }
  /** A portrait of the line, to take home. */
  photo(w = 1200, h = 1500) {
    const r = this.r, c = this.cam, [W, H, pr, fov] = [this.W, this.H, r.getPixelRatio(), c.fov], b = [this.key.intensity, this.beam]; r.setPixelRatio(1); r.setSize(w, h, false); c.clearViewOffset(); c.aspect = w / h; c.fov = 34; const xs = this.words.flatMap((o) => [o.mesh.position.x - o.w / 2, o.mesh.position.x + o.w / 2]), mid = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : this.X; c.position.set(mid, 5.6, this.phone ? 24 : 26); c.lookAt(mid + (this.phone ? 0 : 0.2), 3.5, -1); c.updateProjectionMatrix(); this.key.intensity = 1050
    r.render(this.s, c); const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(this.canvas, 0, 0, w, h); this.key.intensity = b[0]; c.fov = fov; r.setPixelRatio(pr); this.W = 0; this.fit(); return o
  }
  destroy() { this.clear(); this.w.free(); this.s.environment?.dispose(); this.s.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { [m.map, m.normalMap, m.roughnessMap].forEach((t) => t?.dispose()); m.dispose() }) }); this.r.dispose(); this.r.forceContextLoss() }
}
