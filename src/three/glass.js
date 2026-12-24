// The mark, cast in glass. It turns as you scroll, its three folds drift apart, and you leave through the gap.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, ACESFilmicToneMapping, Group, Mesh, Shape, ExtrudeGeometry, PlaneGeometry, BoxGeometry, ShaderMaterial, MeshBasicMaterial, MeshPhysicalMaterial, PMREMGenerator, BackSide, PointLight, Vector2, Color, BufferGeometry, BufferAttribute, MeshStandardMaterial, AdditiveBlending } from 'three'
import { People } from './people.js'
import { cast } from '../world/world.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const U = 4.3 / 128, FLOOR = -3.05
// light through the opening: hot in the middle, falling off to the sides
const GLOW = `varying vec2 v;uniform float o,k;void main(){vec2 q=v-.5;float w=.012+o*.1;float a=exp(-q.x*q.x/(w*w+.012))*smoothstep(.5,.1,abs(q.y));gl_FragColor=vec4(mix(vec3(1.,.1,.015),vec3(.82,.83,.79),k),1.)*a*(.34+o*.5);}`
const GROUND = `varying vec3 w;uniform float o,k;void main(){float d=w.z+7.;float sp=.16+o*1.6+d*(.09+o*.2);float a=exp(-w.x*w.x/(sp*sp))*exp(-d*.13);vec3 c=vec3(.006)+mix(vec3(1.,.085,.012),vec3(.8,.81,.77),k)*a*.62+vec3(1.,.07,.01)*exp(-dot(w.xz-vec2(0.,-.5),w.xz-vec2(0.,-.5))*.09)*.05;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
/** Half of the hall: tall pleats that curve round towards you. */
function hall(side) {
  const n = 13, H = 17, pos = [], nor = [], uv = [], ix = [], P = []; for (let i = 0; i <= n; i++) { const a = i * 0.115, r = 13.5; P.push([side * Math.sin(a) * r, 6.5 - Math.cos(a) * r - (i % 2 ? 0.95 : 0)]) }
  for (let i = 0; i < n; i++) { const [x0, z0] = P[i], [x1, z1] = P[i + 1], l = Math.hypot(x1 - x0, z1 - z0); let nx = -(z1 - z0) / l * side, nz = (x1 - x0) / l * side; const b = pos.length / 3; for (const [x, z, u] of [[x0, z0, 0], [x1, z1, 1]]) for (const y of [0, H]) { pos.push(x, y + FLOOR, z); nor.push(nx, 0, nz); uv.push(u * 0.5 + i * 0.5, y / 5) } side > 0 ? ix.push(b, b + 2, b + 1, b + 2, b + 3, b + 1) : ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g
}
function light(r) { // a dark room: one long lamp overhead, thin strips at the sides, an orange one behind
  const s = new Scene(), b = new BoxGeometry(1, 1, 1), add = (c, k, sc, p, side) => { const m = new Mesh(b, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), ...(side ? { side } : {}) })); m.scale.set(...sc); m.position.set(...p); s.add(m) }
  add('#0b0a0a', 1, [24, 16, 24], [0, 0, 0], BackSide); add('#ffe2d4', 1.7, [9, 0.2, 2.4], [0, 7.4, 2]); add('#fff1ea', 9, [0.2, 9, 0.7], [-11, 1, 4]); add('#ff501e', 20, [0.2, 9, 1.2], [11, 0, 1]); add('#ff501e', 16, [8, 0.7, 0.2], [0, -4, -11]); add('#ffffff', 5, [3, 0.4, 0.2], [-4, 3, 11])
  const g = new PMREMGenerator(r), t = g.fromScene(s, 0.02).texture; g.dispose(); return t
}
export class Glass {
  constructor(canvas, { phone }) {
    this.canvas = canvas; this.phone = phone; this.T = 0; this.p = 0; this.q = 0; this.mouse = new Vector2(); this.mm = new Vector2()
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.transmissionResolutionScale = phone ? 0.5 : 0.75
    this.s = new Scene(); this.s.environment = light(r); this.cam = new PerspectiveCamera(32, 1, 0.05, 70)
    const sh = (fragmentShader, extra) => new ShaderMaterial({ vertexShader: 'varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader, uniforms: { o: { value: 0 }, k: { value: 0 } }, ...extra })
    const stone = new MeshStandardMaterial({ color: '#2b2927', roughness: 0.82, metalness: 0.1, map: cast(), envMapIntensity: 0.1 }); this.halves = [-1, 1].map((q) => { const m = new Mesh(hall(q), stone); this.s.add(m); return m })
    this.out = new Mesh(new PlaneGeometry(60, 40), new MeshBasicMaterial({ color: '#ff501e' })); this.out.position.set(0, 4, -10); this.s.add(this.out); this.hot = new Color('#ff4a16'); this.day = new Color('#f4f5f0')
    this.glow = new Mesh(new PlaneGeometry(12, 22), sh(GLOW, { transparent: true, depthWrite: false, blending: AdditiveBlending })); this.glow.position.set(0, 1.5, -5.6); this.s.add(this.glow); this.ground = new Mesh(new PlaneGeometry(60, 40), sh(GROUND, {})); this.ground.rotation.x = -Math.PI / 2; this.ground.position.set(0, FLOOR, 6); this.s.add(this.ground)
    this.ember = new PointLight('#ff4a14', 70, 15, 1.9); this.ember.position.set(0, -0.4, -3.4); this.top = new PointLight('#e9eef2', 34, 22, 1.6); this.top.position.set(-3, 8, -2.4); this.s.add(this.ember, this.top)
    const N = (this.N = phone ? 9 : 16); this.P = new People(N, '#ffffff'); this.P.mesh.material.color.set('#050504'); this.s.add(this.P.mesh); this.folk = Array.from({ length: N }, (_, i) => { const f = (k) => { const x = Math.sin(i * 47.3 + k * 13.1) * 7351.9; return x - Math.floor(x) }; return { x: (f(1) - 0.5) * (phone ? 6 : 11), z: -5.4 + f(2) * 3, v: f(3) < 0.55 ? 0 : (f(4) < 0.5 ? -1 : 1) * (0.1 + f(5) * 0.08), ph: f(6), h: 0.93 + f(7) * 0.14 } })
    const mat = new MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, thickness: 1.5, roughness: 0.035, ior: 1.46, attenuationColor: new Color('#ff8a48'), attenuationDistance: 2.6, dispersion: phone ? 0 : 2.4, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.5, specularIntensity: 1, emissive: new Color('#ff4a12'), emissiveIntensity: 0.15 })
    this.g = new Group(); this.s.add(this.g); this.folds = [32, 0, -32].map((y) => { const s = new Shape(), P = [[-64, 0], [-32, 24], [0, 0], [32, 24], [64, 0], [64, -24], [32, 0], [0, -24], [-32, 0], [-64, -24]]; P.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const g = new ExtrudeGeometry(s, { depth: 22, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.5, bevelOffset: -1.5, bevelSegments: 5 }); g.translate(0, 0, -11); g.scale(U, U, U); const m = new Mesh(g, mat); m.userData.y = y * U; this.g.add(m); return m })
    this.lamp = new PointLight('#ffd9c9', 0, 14); this.lamp.position.set(0, 2, 4); this.s.add(this.lamp); this.fit()
  }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.phone ? 1.5 : 1.5)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  pace(dt) { if (dt > 0.2) return; this.slow = (this.slow ?? 0.016) * 0.96 + dt * 0.04; this.beat = (this.beat || 0) + 1; if (this.beat > 60 && this.slow > 0.026 && this.r.getPixelRatio() > 0.7) { this.beat = 0; this.r.setPixelRatio(Math.max(0.7, this.r.getPixelRatio() * 0.8)); this.r.setSize(this.W, this.H, false) } }
  tick(dt, still) {
    this.fit(); this.pace(dt); dt = Math.min(dt, 0.05); this.T += dt; const k = 1 - Math.exp(-dt * 6); this.q += (this.p - this.q) * (still ? 1 : k); this.mm.lerp(this.mouse, 1 - Math.exp(-dt * 3.5)); const p = this.q, t = still ? 0 : this.T, a = this.cam.aspect, narrow = a < 0.85
    // turn once while the folds part, face front again, and go
    const turn = sm(0, 0.66, p), split = sm(0.16, 0.42, p), dive = sm(0.7, 1, p), free = 1 - dive
    this.g.rotation.y = -0.5 * (1 - sm(0, 0.12, p)) * 0.9 + turn * Math.PI * 2 + (this.mm.x * 0.35 + Math.sin(t * 0.35) * 0.14) * free; this.g.rotation.x = (0.16 - this.mm.y * 0.2 + Math.sin(turn * Math.PI) * 0.28) * free; this.g.position.y = Math.sin(t * 0.6) * 0.05 * free
    this.folds.forEach((m, i) => { const n = 1 - i; m.position.set(0, m.userData.y + n * (split * 0.5 + dive * 0.95), 0); m.rotation.y = Math.sin(split * Math.PI) * n * 0.35 + split * (1 - sm(0.5, 0.7, p)) * n * 0.42 })
    const z0 = narrow ? 5.3 / (0.573 * a) : 9.6, side = narrow ? 0 : 1.35 * (1 - dive), up = narrow ? lerp(0.13, 0, dive) * z0 * 0.573 : 0, gap = lerp(0, 16 * U + 0.72, sm(0.66, 0.84, p)), z = lerp(z0, -5.6, dive * dive * 0.7 + dive * 0.3); this.cam.position.set(-side, gap - up, z); this.cam.lookAt(-side, gap - up, z - 5)
    const op = sm(0.62, 1, p), day = sm(0.8, 0.97, p), gapw = 0.1 + op * op * 5.2; this.halves[0].position.x = -gapw; this.halves[1].position.x = gapw; this.out.material.color.copy(this.hot).lerp(this.day, day); for (const m of [this.glow, this.ground]) { m.material.uniforms.o.value = op; m.material.uniforms.k.value = day } this.ember.intensity = 70 + op * 60
    this.folk.forEach((w, i) => { if (w.v && !still) { w.x += w.v * dt * 1.6; w.ph += dt * 0.7; if (Math.abs(w.x) > 6.5) w.x = -Math.sign(w.v) * 6.4 } this.P.set(i, w.x, FLOOR, w.z, w.v ? Math.PI / 2 * Math.sign(w.v) : Math.atan2(-w.x, 1.4 - w.z), 0.62 * w.h, w.ph, w.v ? 0.55 : 0.05, 0) }); this.P.flush()
    this.lamp.position.x = this.mm.x * 4; this.lamp.position.y = 1.5 + this.mm.y * 3; this.r.render(this.s, this.cam)
  }
  destroy() { this.s.environment?.dispose(); this.s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); this.r.dispose(); this.r.forceContextLoss() }
}
