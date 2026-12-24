// The mark, cast in glass. It turns as you scroll, its three folds drift apart, and you leave through the gap.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, ACESFilmicToneMapping, Group, Mesh, Shape, ExtrudeGeometry, PlaneGeometry, BoxGeometry, ShaderMaterial, MeshBasicMaterial, MeshPhysicalMaterial, PMREMGenerator, BackSide, PointLight, Vector2, Color } from 'three'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const U = 4.3 / 128, BACK = `varying vec2 v;uniform float t,p,a;uniform vec2 m;
float tri(float x){return abs(fract(x)-.5)*2.;}
void main(){vec2 q=(v-.5)*vec2(a,1.);vec3 c=vec3(.0055);
 float d=length(q-vec2(m.x*.03,-.2+p*.16));c+=vec3(1.,.075,.01)*(smoothstep(.2,.192,d)*.72+exp(-d*d*4.6)*.27);
 float z=q.y*9.-tri(q.x*1.6+.25)*1.2+t*.06;float l=smoothstep(.012,.0,abs(fract(z)-.5)-.012);c+=vec3(.5,.5,.48)*l*.055*(1.-smoothstep(.2,.95,length(q)));
 c*=1.-smoothstep(.55,1.25,length(q*vec2(.8,1.)))*.9;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
function light(r) { // a dark room: one long lamp overhead, thin strips at the sides, an orange one behind
  const s = new Scene(), b = new BoxGeometry(1, 1, 1), add = (c, k, sc, p, side) => { const m = new Mesh(b, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), ...(side ? { side } : {}) })); m.scale.set(...sc); m.position.set(...p); s.add(m) }
  add('#0b0a0a', 1, [24, 16, 24], [0, 0, 0], BackSide); add('#ffffff', 5, [9, 0.2, 2.4], [0, 7.4, 2]); add('#fff1ea', 9, [0.2, 9, 0.7], [-11, 1, 4]); add('#ff501e', 20, [0.2, 9, 1.2], [11, 0, 1]); add('#ff501e', 16, [8, 0.7, 0.2], [0, -4, -11]); add('#ffffff', 5, [3, 0.4, 0.2], [-4, 3, 11])
  const g = new PMREMGenerator(r), t = g.fromScene(s, 0.02).texture; g.dispose(); return t
}
export class Glass {
  constructor(canvas, { phone }) {
    this.canvas = canvas; this.phone = phone; this.T = 0; this.p = 0; this.q = 0; this.mouse = new Vector2(); this.mm = new Vector2()
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.transmissionResolutionScale = phone ? 0.5 : 0.75
    this.s = new Scene(); this.s.environment = light(r); this.cam = new PerspectiveCamera(32, 1, 0.05, 60)
    this.back = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: BACK, uniforms: { t: { value: 0 }, p: { value: 0 }, a: { value: 1.7 }, m: { value: this.mm } }, depthWrite: false })); this.back.position.z = -7; this.s.add(this.back)
    const mat = new MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, thickness: 1.5, roughness: 0.035, ior: 1.46, attenuationColor: new Color('#ff8a48'), attenuationDistance: 2.6, dispersion: phone ? 0 : 2.4, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.5, specularIntensity: 1, emissive: new Color('#ff3d0c'), emissiveIntensity: 0.075 })
    this.g = new Group(); this.s.add(this.g); this.folds = [32, 0, -32].map((y) => { const s = new Shape(), P = [[-64, 0], [-32, 24], [0, 0], [32, 24], [64, 0], [64, -24], [32, 0], [0, -24], [-32, 0], [-64, -24]]; P.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const g = new ExtrudeGeometry(s, { depth: 22, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.5, bevelOffset: -1.5, bevelSegments: 5 }); g.translate(0, 0, -11); g.scale(U, U, U); const m = new Mesh(g, mat); m.userData.y = y * U; this.g.add(m); return m })
    this.lamp = new PointLight('#ffd9c9', 9, 14); this.lamp.position.set(0, 2, 4); this.s.add(this.lamp); this.fit()
  }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.phone ? 1.5 : 1.5)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  pace(dt) { if (dt > 0.2) return; this.slow = (this.slow ?? 0.016) * 0.96 + dt * 0.04; this.beat = (this.beat || 0) + 1; if (this.beat > 60 && this.slow > 0.026 && this.r.getPixelRatio() > 0.7) { this.beat = 0; this.r.setPixelRatio(Math.max(0.7, this.r.getPixelRatio() * 0.8)); this.r.setSize(this.W, this.H, false) } }
  tick(dt, still) {
    this.fit(); this.pace(dt); dt = Math.min(dt, 0.05); this.T += dt; const k = 1 - Math.exp(-dt * 6); this.q += (this.p - this.q) * (still ? 1 : k); this.mm.lerp(this.mouse, 1 - Math.exp(-dt * 3.5)); const p = this.q, t = still ? 0 : this.T, a = this.cam.aspect, narrow = a < 0.85
    // turn once while the folds part, face front again, and go
    const turn = sm(0, 0.66, p), split = sm(0.16, 0.42, p), dive = sm(0.7, 1, p), free = 1 - dive
    this.g.rotation.y = -0.5 * (1 - sm(0, 0.12, p)) * 0.9 + turn * Math.PI * 2 + (this.mm.x * 0.35 + Math.sin(t * 0.35) * 0.14) * free; this.g.rotation.x = (0.16 - this.mm.y * 0.2 + Math.sin(turn * Math.PI) * 0.28) * free; this.g.position.y = Math.sin(t * 0.6) * 0.05 * free
    this.folds.forEach((m, i) => { const n = 1 - i; m.position.set(0, m.userData.y + n * (split * 0.5 + dive * 0.95), 0); m.rotation.y = Math.sin(split * Math.PI) * n * 0.35 + split * (1 - sm(0.5, 0.7, p)) * n * 0.42 })
    const z0 = narrow ? 5.3 / (0.573 * a) : 9.6, side = narrow ? 0 : 1.35 * (1 - dive), up = narrow ? lerp(0.13, 0, dive) * z0 * 0.573 : 0, gap = lerp(0, 16 * U + 0.72, sm(0.66, 0.84, p)), z = lerp(z0, -2.2, dive * dive * 0.7 + dive * 0.3); this.cam.position.set(-side, gap - up, z); this.cam.lookAt(-side, gap - up, z - 5)
    const hz = z + 7, h = 2 * hz * Math.tan(16 * Math.PI / 180); this.back.scale.set(Math.max(h * a, 0.1) * 1.06, h * 1.06, 1); this.back.position.set(-side, gap - up, -7); const u = this.back.material.uniforms; u.t.value = t; u.p.value = p; u.a.value = a
    this.lamp.position.x = this.mm.x * 4; this.lamp.position.y = 1.5 + this.mm.y * 3; this.r.render(this.s, this.cam)
  }
  destroy() { this.s.environment?.dispose(); this.s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); this.r.dispose(); this.r.forceContextLoss() }
}
