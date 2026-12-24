import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NoToneMapping, Mesh, PlaneGeometry, BufferGeometry, BufferAttribute, MeshStandardMaterial, ShaderMaterial, ShadowMaterial, DirectionalLight, HemisphereLight, CanvasTexture, TextureLoader, Color, Fog, Vector2, Vector3, Raycaster, RepeatWrapping, InstancedMesh, LatheGeometry, CylinderGeometry, SphereGeometry, Object3D, Points, PointsMaterial, CatmullRomCurve3, DynamicDrawUsage } from 'three'
import { EL, H, L, D, A, wallZ, panel, stand, lane, onMark } from './plan.js'
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const V = (x, y, z) => new Vector3(x, y, z)
// ground and sky are one color, so the walls stand in nothing at all
const LOOK = { ember: ['#FF501E', '#262623'], ash: ['#E9EAE6', '#FF501E'], night: ['#121211', '#FF501E'], pale: ['#E9EAE6', '#2a2a27'], ink: ['#121211', '#d9dad5'], end: ['#121211', '#FF501E'] }

/** Four panels, folded, with real thickness. */
function wall(b) {
  const T = 0.05, N = 240, pos = [], nor = [], uv = [], ix = [], pt = (s) => { const x = -2 + 4 * s; return [x, wallZ(b, x)] }
  const push = (x, y, z, nx, ny, nz, u, v) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u, v); return pos.length / 3 - 1 }
  const rows = []
  for (let i = 0; i <= N; i++) {
    const s = i / N, e = 0.004, p = pt(s), a = pt(Math.max(0, s - e)), c = pt(Math.min(1, s + e)); let dx = c[0] - a[0], dz = c[1] - a[1]; const l = Math.hypot(dx, dz); dx /= l; dz /= l; const n = [-dz, dx], half = T / 2 * (L / 1) * 0.8
    const f = [p[0] + n[0] * half, p[1] + n[1] * half], k = [p[0] - n[0] * half, p[1] - n[1] * half], u = s * 4
    rows.push([push(f[0], 0, f[1], n[0], 0, n[1], u, 0), push(f[0], H, f[1], n[0], 0, n[1], u, 1), push(k[0], 0, k[1], -n[0], 0, -n[1], -u, 0), push(k[0], H, k[1], -n[0], 0, -n[1], -u, 1), push(f[0], H, f[1], 0, 1, 0, 0.02, 0.02), push(k[0], H, k[1], 0, 1, 0, 0.02, 0.02)])
  }
  for (let i = 0; i < N; i++) { const p = rows[i], q = rows[i + 1]; ix.push(p[0], q[0], p[1], q[0], q[1], p[1], q[2], p[2], q[3], p[2], p[3], q[3], p[4], q[4], p[5], q[4], q[5], p[5]) }
  for (const [r, sx] of [[rows[0], -1], [rows[N], 1]]) { const g = (k) => pos.slice(k * 3, k * 3 + 3), P = [g(r[0]), g(r[1]), g(r[2]), g(r[3])].map((q) => push(q[0], q[1], q[2], sx, 0, 0, 0.02, 0.02)); sx < 0 ? ix.push(P[0], P[1], P[2], P[1], P[3], P[2]) : ix.push(P[0], P[2], P[1], P[1], P[2], P[3]) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); return g
}
// cast in sections, with the holes the ties leave behind: the detail that tells you how big it is
function cast() {
  const c = document.createElement('canvas'), w = 1024, h = 570; c.width = w; c.height = h; const x = c.getContext('2d'), r = Math.random; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) { const a = r() * w, b = r() * h, s = 60 + r() * 200, g = x.createRadialGradient(a, b, 0, a, b, s); g.addColorStop(0, `rgba(0,0,0,${r() * 0.07})`); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, w, h) }
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.05})`; x.fillRect(r() * w, 0, 1 + r() * 5, h * (0.3 + r() * 0.7)) }
  const cx = 5, cy = 4, W = w / cx, Q = h / cy; for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) { x.strokeStyle = 'rgba(0,0,0,.34)'; x.lineWidth = 1.4; x.strokeRect(i * W, j * Q, W, Q); for (const [a, b] of [[0.2, 0.25], [0.8, 0.25], [0.2, 0.75], [0.8, 0.75]]) { x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc((i + a) * W, (j + b) * Q, 3.1, 0, 7); x.fill() } }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t
}
const PIC = {
  v: `uniform vec2 uP;uniform float uH;varying vec2 v;varying float d,b;void main(){v=uv;vec2 q=(uv-uP)*vec2(1.8,1.);float g=exp(-dot(q,q)*9.);b=uH*g;vec3 p=position;p.z+=b*.075;vec4 m=modelViewMatrix*vec4(p,1.);d=-m.z;gl_Position=projectionMatrix*m;}`,
  f: `precision highp float;uniform sampler2D t;uniform vec2 uI,uP;uniform float uA,uR,uN,uF,uM,uS;uniform vec3 uC,uK;varying vec2 v;varying float d,b;
  void main(){float a=uA,i=uI.x/uI.y;vec2 s=a>i?vec2(1.,i/a):vec2(a/i,1.);vec2 u=(v-.5)*s*(1.-.06*uS)+.5;
   float z=abs(fract(v.x*uN)*2.-1.)*.75*.5/uN*a;float e=v.y-z;float r=uR*(1.+.5/uN*a*.8)-.02;if(e>r)discard;
   vec4 c=texture2D(t,u);if(uM>.5){if(c.a<.35)discard;c.rgb=uK;}
   vec2 q=(v-uP)*vec2(1.8,1.);c.rgb*=.9+.18*exp(-dot(q,q)*3.)*step(.001,b)+.1;
   c.rgb=mix(c.rgb,uC,1.-exp(-d*d*uF*uF));gl_FragColor=linearToOutputTexel(vec4(c.rgb,1.));}`,
}
export class World {
  constructor(canvas, { projects, industries, phone, words, onArrive }) {
    Object.assign(this, { canvas, phone, onArrive, p: 0, look: new Vector2(), lk: new Vector2(), hover: null, mapped: [64, 56], vel: 0, flight: null, pics: [], open: null, tint: 0, header: null })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false
    this.s = new Scene(); this.bg = new Color(LOOK.ember[0]); this.s.background = this.bg; this.s.fog = new Fog(this.bg, 4, 26); this.cam = new PerspectiveCamera(50, 1, 0.02, 80)
    this.mat = new MeshStandardMaterial({ color: LOOK.ember[1], roughness: 0.86, metalness: 0.05, map: cast() })
    for (let b = 0; b < 3; b++) { const m = new Mesh(wall(b), this.mat); m.castShadow = m.receiveShadow = true; this.s.add(m) }
    this.ground = new Mesh(new PlaneGeometry(70, 70), new ShadowMaterial({ opacity: 0.4 })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.ground.material.fog = false; this.s.add(this.ground)
    this.sun = new DirectionalLight('#fff', 3.2); this.sun.castShadow = true; const q = phone ? 1024 : 2048; this.sun.shadow.mapSize.set(q, q); Object.assign(this.sun.shadow.camera, { left: -5.5, right: 5.5, top: 5, bottom: -5, near: 0.5, far: 24 }); this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.012; this.s.add(this.sun, this.sun.target); this.s.add((this.hemi = new HemisphereLight('#fff', '#fff', 1.5)))
    this.people(); this.dust()
    const L8 = new TextureLoader(), tex = (u) => { const t = L8.load(u, (k) => { k.userData.ok = true }); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t }
    // seven corners, seven projects
    const at = [[1, 0, true], [0, 1, false], [1, 2, true], [0, 3, false], [1, 2, false], [2, 1, true], [1, 0, false]]
    this.work = projects.map((w, i) => { const q = panel(...at[i]); return this.pic(q, 0, 1, tex(`/work/${w.slug}.webp`), { kind: 'work', i, href: `/work/${w.slug}` }) })
    // sixteen industries, across the front like an open book, twice
    this.ind = industries.map((d, i) => this.pic(panel(2, Math.floor(i / 4), false), (i % 4) / 4, 1 / 4, tex(`/img/${d.id}${phone ? '-s' : ''}.webp`), { kind: 'industry', i, href: `/industries/${d.id}` }))
    this.words = this.sign(); this.write(words); this.path(at); this.fit(); this.ray = new Raycaster(); this.t = 0; this.last = -1
  }
  /** A picture mounted on a wall: from u0, w wide, both 0..1 along the panel. */
  pic(q, u0, w, t, data, mask) {
    const W = L * w, m = new Mesh(new PlaneGeometry(W, H, mask ? 1 : 36, mask ? 1 : 20), new ShaderMaterial({ vertexShader: PIC.v, fragmentShader: PIC.f, uniforms: { t: { value: t }, uI: { value: new Vector2(16, 9) }, uP: { value: new Vector2(0.5, 0.5) }, uH: { value: 0 }, uA: { value: W / H }, uR: { value: 0 }, uN: { value: Math.max(1, Math.round(W / 0.41)) }, uF: { value: 0.09 }, uM: { value: mask ? 1 : 0 }, uS: { value: 0 }, uC: { value: this.bg }, uK: { value: new Color('#121211') } } }))
    // left to right as seen from the front of the wall
    const flip = q.n[1] < 0, k = flip ? 1 - u0 - w / 2 : u0 + w / 2, out = 0.0345, near = Math.round(q.a[0]) % 2 === 0 ? 1 : -1, sl = out * (A / 1) / L * (flip ? 1 : -1) * near, x = lerp(q.a[0], q.c[0], k) + (q.c[0] - q.a[0]) * sl, z = lerp(q.a[1], q.c[1], k) + (q.c[1] - q.a[1]) * sl; m.position.set(x + q.n[0] * 0.0345, H / 2, z + q.n[1] * 0.0345); m.rotation.y = Math.atan2(q.n[0], q.n[1]); m.userData = { ...data, q, r: 0, h: 0 }; this.s.add(m); this.pics.push(m); return m
  }
  sign() { const c = document.createElement('canvas'); c.width = this.phone ? 2048 : 4096; c.height = Math.round(c.width * H / (4 * L)); this.sc = c; const t = new CanvasTexture(c); t.anisotropy = 8; this.st = t; return [0, 1, 2, 3].map((p) => { const m = this.pic(panel(2, p, false), 0, 1, t, { kind: 'words' }, true); m.material.uniforms.uI.value.set(L, H); m.material.vertexShader = m.material.vertexShader.replace('v=uv;', `v=uv;w=vec2((uv.x+${p}.)/4.,uv.y);`).replace('varying vec2 v;', 'varying vec2 v,w;'); m.material.fragmentShader = m.material.fragmentShader.replace('varying vec2 v;', 'varying vec2 v,w;').replace('texture2D(t,u)', 'texture2D(t,w)'); m.material.uniforms.t.value = t; return m }) }
  write(s) { const c = this.sc, x = c.getContext('2d'), t = (s || '').trim() || ' '; x.clearRect(0, 0, c.width, c.height); x.font = '900 200px "Söhne",Helvetica,sans-serif'; try { x.letterSpacing = '-10px' } catch (e) {} const two = x.measureText(t).width > 3300, ws = t.split(' '); let ls = [t]; if (two && ws.length > 1) { let b = 1e9; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), d = ws.slice(i).join(' '), w = Math.max(x.measureText(a).width, x.measureText(d).width); if (w < b) { b = w; ls = [a, d] } } } const wide = Math.max(...ls.map((l) => x.measureText(l).width)), z = Math.min(200 * c.width * 0.95 / wide, c.height * (ls.length > 1 ? 0.52 : 0.98)); x.font = `900 ${z}px "Söhne",Helvetica,sans-serif`; try { x.letterSpacing = `${-0.05 * z}px` } catch (e) {} x.textBaseline = 'alphabetic'; x.fillStyle = '#000'; const y = (c.height - ls.length * z * 0.82) / 2 + z * 0.76; ls.forEach((l, i) => x.fillText(l, c.width * 0.02, y + i * z * 0.82)); this.st.needsUpdate = true }
  people() {
    const body = () => new LatheGeometry([[0.001, 0.86], [0.028, 0.855], [0.03, 0.835], [0.075, 0.818], [0.112, 0.79], [0.115, 0.74], [0.098, 0.62], [0.09, 0.55], [0.1, 0.47], [0.085, 0.43], [0.001, 0.42]].map(([x, y]) => new Vector2(x, y)), 14), limb = (a, b, h) => new CylinderGeometry(a, b, h, 8)
    const spots = [[-1.72, 0, 0.16, 0], [-1.35, 0, -0.2, 1], [-0.4, 0, 0.22, 0], [0.12, 0, -0.18, 0], [0.7, 0, 0.2, 1], [1.55, 0, -0.24, 0], [1.6, 1, 0.2, 0], [0.62, 1, -0.2, 1], [-0.15, 1, 0.2, 0], [-0.7, 1, -0.22, 0], [-1.5, 1, 0.18, 1]].map(([x, k, o, w]) => ({ x, z: lane(k, x) + o, w, k, o })); spots.push({ x: -1.12, z: 1.12, w: 0 }, { x: -0.9, z: 1.2, w: 0 }, { x: 0.85, z: 1.0, w: 0 }, { x: 0.3, z: 2.1, w: 0 }, { x: 2.5, z: 0.9, w: 0 }, { x: 2.62, z: 0.98, w: 0 }, { x: -2.5, z: -1.0, w: 0 })
    const s = H / 9 * 1.75, mat = (this.pm = new MeshStandardMaterial({ color: '#0e0e0d', roughness: 1 })); this.crowd = spots; const g = [[body(), 0], [limb(0.042, 0.027, 0.47), 0.25, -0.05], [limb(0.042, 0.027, 0.47), 0.25, 0.05], [new SphereGeometry(0.058, 14, 12), 0.925], [limb(0.026, 0.018, 0.4), 0.61, -0.128], [limb(0.026, 0.018, 0.4), 0.61, 0.128]]
    this.bodies = g.map(([geo, y, x = 0]) => { const m = new InstancedMesh(geo, mat, spots.length); m.castShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(DynamicDrawUsage); m.userData = { y, x }; this.s.add(m); return m }); this.ps = s; this.o = new Object3D()
  }
  walk(t) { const o = this.o; this.bodies.forEach((m, k) => { this.crowd.forEach((c, i) => { let x = c.x, z = c.z, a = i * 1.7, st = 0; if (c.w) { x = c.x + Math.sin(t * 0.045 + i) * 0.3; z = lane(c.k, x) + c.o; const dir = Math.cos(t * 0.045 + i); a = Math.atan2(dir, (lane(c.k, x + 0.01 * Math.sign(dir)) - lane(c.k, x)) * 100 * Math.abs(dir)); st = Math.sin(t * 5 + i) * 0.38 } const s = this.ps * (0.94 + (i % 4) * 0.035); o.position.set(x + Math.cos(a) * m.userData.x * s, m.userData.y * s, z - Math.sin(a) * m.userData.x * s); o.rotation.set((k === 1 || k === 5 ? st : k === 2 || k === 4 ? -st : 0), a, 0, 'YXZ'); o.scale.setScalar(s); if (k === 0) o.scale.set(s, s, s * 0.62); if (Math.hypot(this.cam.position.x - x, this.cam.position.z - z) < (this.phone ? 0.95 : 0.66) && this.cam.position.y < 1) o.scale.setScalar(0.0001); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }); m.instanceMatrix.needsUpdate = true }) }
  dust() { const n = this.phone ? 160 : 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 6; p[i * 3 + 1] = Math.random() * 1.5; p[i * 3 + 2] = (Math.random() - 0.5) * 6 } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); this.motes = new Points(g, new PointsMaterial({ color: '#fff', size: 0.006, transparent: true, opacity: 0.5, depthWrite: false })); this.motes.material.onBeforeCompile = (h) => { h.vertexShader = h.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\ngl_PointSize=min(gl_PointSize,4.);') }; this.s.add(this.motes) }
  /** One continuous walk. Keys with a name are places to stop, the rest are the way between them. */
  path(at) {
    const ph = this.phone, eye = 0.27, K = (this.keys = []), add = (n, w, p, l, f, look) => K.push({ n, w, p, l, f, look })
    const far = 40, hv = V(0, Math.sin(EL), Math.cos(EL)), mid = V(0, H / 2, -A / 2)
    this.top = (w) => { const a = this.cam.aspect; const need = Math.max(4 / a / w, 3.5 / (ph ? 0.6 : 0.9)); return { p: mid.clone().addScaledVector(hv, far), f: 2 * Math.atan(need / 2 / far) * 180 / Math.PI } }
    add('hero', 0.85, null, mid, null, 'ember')
    add('', 0.35, V(-1.6, 3.4, 3.1), V(-0.9, 0.3, -0.4), 46, 'ember'); add('say', 0.75, V(-3.6, 1.55, 0.7), V(-1.3, 0.35, -0.7), 54, 'ember')
    const F = ph ? 74 : 60, wk = at.map((a) => { const q = panel(...a), s = stand(q, ph ? 1.7 : 1.45); return { q, s } }), corner = (k, x, lx) => add('', 0.3, V(x, eye + 0.03, lane(k, x) + 0.1), V(lx, eye + 0.12, lane(k, lx)), F + 6, null)
    const W = (i) => { const { q, s } = wk[i]; add('work' + i, 0.82, V(s[0], eye, s[1]), V(q.m[0], H * 0.485, q.m[1]), F, i < 4 ? 'ember' : 'night') }
    W(0); W(1); corner(0, -0.93, 0); W(2); corner(0, 0.0, 1); W(3); corner(0, 1.04, 1.9)
    add('do', 0.95, V(3.7, 0.46, 0.35), ph ? V(1.3, 0.2, 0.1) : V(1.3, 0.4, 1.35), ph ? 72 : 56, 'ash')
    W(4); corner(1, 0.95, 0); W(5); corner(1, 0.0, -1); W(6); corner(1, -1.04, -1.95)
    add('', 0.35, V(-2.9, 0.45, 2.1), V(-1.2, 0.4, 1), 60, 'pale')
    const back = ph ? 2.75 : 1.85; add('ind0', 0.95, V(-1, 0.36, 0.44 + back), V(-1, ph ? 0.36 : 0.27, 0.44), ph ? 70 : 58, 'pale'); add('ind1', 0.95, V(1, 0.36, 0.44 + back), V(1, ph ? 0.36 : 0.27, 0.44), ph ? 70 : 58, 'pale')
    add('ask', 0.95, V(0.0, ph ? 1.0 : 0.62, ph ? 9.7 : 4.25), V(0, ph ? 0.1 : 0.26, 0.9), ph ? 48 : 48, 'ink'); add('end', 1.0, null, mid, null, 'end')
    let s = 0; K.forEach((k) => { k.s = s; s += k.w; k.e = s }); this.total = s; let cur = 'ember'; K.forEach((k) => { k.look = cur = k.look || cur })
    this.names = K.filter((k) => k.n)
  }
  at(name) { const k = this.keys.find((q) => q.n === name); return k ? (k.s + k.w * 0.5) / this.total : 0 }
  pose(p, out) {
    // stay at a stop for the middle of its stretch, travel between
    const K = this.keys, x = clamp(p) * this.total, mid = (k) => (k.s + k.e) / 2, hold = (k) => (k.n ? 0.2 * k.w : 0); let i = K.findIndex((k) => mid(k) >= x); if (i < 0) i = K.length - 1
    const ka = K[Math.max(0, i - 1)], kb = K[i], sa = mid(ka) + hold(ka), sb = mid(kb) - hold(kb), u = i === 0 || x >= mid(kb) ? 1 : clamp((x - sa) / (sb - sa)), a = ka, b = kb
    const P = (k) => { if (k.p) return k; const hero = k.n === 'hero', t = this.top(this.phone ? 0.88 : hero ? 0.62 : 0.5), sh = this.phone ? 0 : hero ? -0.95 : 0, dn = this.phone && hero ? -0.75 : 0; return { ...k, p: t.p.add(V(sh, 0, 0)).addScaledVector(V(0, Math.cos(EL), -Math.sin(EL)), dn), l: k.l.clone().add(V(sh, 0, 0)).addScaledVector(V(0, Math.cos(EL), -Math.sin(EL)), dn), f: t.f } }, k0 = P(K[Math.max(0, i - 2)]), k1 = P(ka), k2 = P(kb), k3 = P(K[Math.min(K.length - 1, i + 1)]), e = b.n || a.n ? u * u * (3 - 2 * u) * 0.75 + u * 0.25 : u
    const flat = !ka.p || !kb.p
    if (flat) { // the long drop from (or climb to) the plan: keep the framing steady while the lens opens
      const t = e, d1 = k1.p.distanceTo(k1.l), d2 = k2.p.distanceTo(k2.l), g1 = d1 * Math.tan(k1.f * Math.PI / 360), g2 = d2 * Math.tan(k2.f * Math.PI / 360), g = Math.exp(lerp(Math.log(g1), Math.log(g2), t)), ti = !ka.p ? 1 - (1 - t) ** 3 : t ** 3, f = Math.exp(lerp(Math.log(k1.f), Math.log(k2.f), ti)), dist = g / Math.tan(f * Math.PI / 360), n1 = k1.p.clone().sub(k1.l).normalize(), n2 = k2.p.clone().sub(k2.l).normalize(), n = n1.lerp(n2, t).normalize(); out.l.lerpVectors(k1.l, k2.l, t); out.p.copy(out.l).addScaledVector(n, dist); out.f = f
    } else {       const cv = new CatmullRomCurve3([k0.p.distanceTo(k1.p) > 8 ? k1.p.clone().lerp(k2.p, -0.3) : k0.p, k1.p, k2.p, k3.p.distanceTo(k2.p) > 8 ? k2.p.clone().lerp(k1.p, -0.3) : k3.p], false, 'centripetal'); cv.getPoint((1 + e) / 3, out.p)
      // turn the head, not the target: directions swing, distances blend
      const d1 = k1.l.clone().sub(k1.p), d2 = k2.l.clone().sub(k2.p), y1 = Math.atan2(d1.x, d1.z); let y2 = Math.atan2(d2.x, d2.z); while (y2 - y1 > Math.PI) y2 -= 2 * Math.PI; while (y2 - y1 < -Math.PI) y2 += 2 * Math.PI
      const y = lerp(y1, y2, e), r1 = Math.hypot(d1.x, d1.z), r2 = Math.hypot(d2.x, d2.z), pt = lerp(d1.y / r1, d2.y / r2, e); out.l.set(out.p.x + Math.sin(y), out.p.y + pt, out.p.z + Math.cos(y)); out.f = lerp(k1.f, k2.f, e) }
    out.a = ka.look; out.b = kb.look; out.m = e; out.near = u < 0.42 ? ka.n : u > 0.58 ? kb.n : ''; out.k = u; return out
  }
  fit() { const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || (w === this.W && h === this.HH)) return; this.W = w; this.HH = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.phone ? 2 : 1.6)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  /** Lift off, cross over the walls, land somewhere else. */
  fly(p, sec = 1.9) { const n = () => ({ p: V(0, 0, 0), l: V(0, 0, 0), f: 50 }), a = n(); a.p.copy(this.cam.position); a.l.copy(this.lookAt); a.f = this.cam.fov; this.flight = { a, t: 0, sec, from: this.p }; this.p = p }
  /** Walk up to a picture until it is all you see. */
  enter(m, done) { this.open = { m, t: 0, done, p: this.cam.position.clone(), l: this.lookAt.clone(), f: this.cam.fov } }
  pick(nx, ny) { this.ray.setFromCamera(new Vector2(nx, -ny), this.cam); const h = this.ray.intersectObjects(this.s.children.filter((o) => o.visible && o.isMesh && !o.isInstancedMesh && o !== this.ground), false)[0]; return h && h.object.userData.href && h.object.userData.r > 0.5 ? h : null }
  /** Keeps it smooth on slower machines by drawing fewer pixels. */
  pace(dt) { if (dt > 0.2) return; this.slow = (this.slow ?? 0.016) * 0.96 + dt * 0.04; this.beat = (this.beat || 0) + 1; if (this.beat > 70 && this.slow > 0.0255 && this.r.getPixelRatio() > 0.85) { this.beat = 0; this.r.setPixelRatio(Math.max(0.8, this.r.getPixelRatio() * 0.8)); this.r.setSize(this.W, this.HH, false) } }
  tick(dt, p, still) {
    this.fit(); this.pace(dt); dt = Math.min(dt, 0.05); this.t += dt; const was = this.p; this.p = p; this.vel += ((Math.abs(p - was) * this.total / Math.max(dt, 0.001)) - this.vel) * 0.1
    const o = (this.pp ??= { p: V(0, 0, 0), l: V(0, 0, 0), f: 50 }), c = this.cam; this.pose(p, o); this.lk.lerp(this.look, 0.06)
    let pos = o.p.clone(), tgt = o.l.clone(), f = o.f
    if (this.flight) { const F = this.flight; F.t += dt / F.sec; const e = sm(0, 1, F.t), lift = Math.sin(Math.PI * clamp(F.t)); pos = F.a.p.clone().lerp(o.p, e); const cap = 5.4; if (F.a.p.length() > 20 || o.p.length() > 20) { pos = F.a.p.clone().lerp(o.p, 1 - (1 - e) ** 3); f = Math.exp(lerp(Math.log(F.a.f), Math.log(o.f), e)) } else { pos.y += lift * 2.6; f = lerp(F.a.f, o.f, e) + lift * 6 } pos.y = Math.min(pos.y, 60 + cap); const d1 = F.a.l.clone().sub(F.a.p).normalize(), d2 = o.l.clone().sub(o.p).normalize(), d = d1.lerp(d2, e); d.y -= lift * 0.7; if (d.length() < 0.2) d.set(0.2, -0.8, 0.2); tgt = pos.clone().add(d.normalize()); if (F.t >= 1) this.flight = null }
    if (this.open) { const O = this.open, q = O.m.userData.q; O.t += dt / 0.95; const e = sm(0, 1, O.t), a = c.aspect, w = O.m.geometry.parameters.width, fv = 40, d = Math.min(H / 2 / Math.tan(fv * Math.PI / 360), w / 2 / a / Math.tan(fv * Math.PI / 360)) * 0.985, P = O.m.position; pos = O.p.clone().lerp(V(P.x + q.n[0] * d, H / 2, P.z + q.n[1] * d), e); tgt = O.l.clone().sub(O.p).normalize().multiplyScalar(d).lerp(V(-q.n[0] * d, 0, -q.n[1] * d), e).add(pos); f = lerp(O.f, fv, e); if (O.t >= 1 && O.done) { const g = O.done; O.done = null; g() } }
    c.position.copy(pos); if (Math.abs(c.fov - f) > 1e-4) { c.fov = f; c.updateProjectionMatrix() } c.near = Math.max(0.02, pos.length() > 20 ? 20 : 0.02); c.updateProjectionMatrix(); c.lookAt(tgt); this.lookAt = tgt
    const free = this.open || still ? 0 : f < 20 ? 0.12 : 1; c.rotateY(-this.lk.x * 0.13 * free); c.rotateX(-this.lk.y * 0.07 * free); if (!still && f > 20 && !this.open) { c.position.y += Math.sin(this.t * 1.1) * 0.004 }
    // color, light and time of day follow the walk
    const A1 = LOOK[o.a], B1 = LOOK[o.b], m = sm(0.25, 0.75, o.m), k = this._c ??= [new Color(), new Color()]; this.bg.set(A1[0]).lerp(k[0].set(B1[0]), m); this.mat.color.set(A1[1]).lerp(k[1].set(B1[1]), m); const dark = this.bg.r < 0.2 ? 1 : 0
    const high = f < 20 ? 1 : 0; this.s.fog.color.copy(this.bg); this.s.fog.near = high || pos.y > 1.2 ? 60 : 2.2; this.s.fog.far = high || pos.y > 1.2 ? 120 : 11 + Math.max(0, pos.z - 3) * 3; this.pics.forEach((q) => { q.material.uniforms.uF.value = pos.y > 1.2 ? 0 : 0.075 }); this.hemi.color.copy(this.bg).lerp(k[0].set('#ffffff'), 0.62); this.hemi.groundColor.copy(this.bg); this.hemi.intensity = lerp(1.7, 1.25, dark); this.ground.material.opacity = lerp(0.42, 0.75, dark); this.pm.color.set(dark ? '#FF501E' : '#0e0e0d'); this.motes.material.color.set(dark ? '#ffffff' : this.bg.g > 0.7 ? '#121211' : '#ffffff')
    const a = lerp(-2.35, 0.5, p); this.sun.position.set(Math.sin(a) * 7, 6.6, Math.cos(a) * 3.4 + 4.2); this.sun.intensity = 3.1
    // pictures print themselves as you come round the corner
    for (const q of this.pics) { const u = q.userData; let want = 0; if (u.kind === 'work') { const i = this.keys.findIndex((z) => z.n === 'work' + u.i), z = this.keys[i], x = p * this.total; want = x > z.s - 0.3 && x < z.e + 1.1 ? 1 : 0 } else if (u.kind === 'industry') { const z = this.keys.find((z) => z.n === (u.i < 8 ? 'ind0' : 'ind1')), x = p * this.total; want = x > z.s - 0.45 - (u.i < 8 ? 0.2 : 0) && x < this.keys.find((z) => z.n === 'ask').s - 0.12 ? 1 : 0 } else { const z = this.keys.find((z) => z.n === 'ask'), x = p * this.total; want = x > z.s + 0.05 && x < z.e + 0.12 ? 1 : 0 }
      if (want && u.kind !== 'words' && !q.material.uniforms.t.value.userData.ok) want = 0; u.r = still ? want : u.r + (want - u.r) * (1 - Math.exp(-dt * (want ? 2.6 : 5))); q.visible = u.r > 0.004; const U = q.material.uniforms; U.uR.value = u.r > 0.985 ? 1.6 : u.r; if (u.kind !== 'words' && U.t.value.image?.width) U.uI.value.set(U.t.value.image.width, U.t.value.image.height)
      const h = this.hover?.object === q ? 1 : 0; u.h += (h - u.h) * 0.09; U.uH.value = this.open ? 0 : u.h; U.uS.value = u.h; if (h) U.uP.value.lerp(this.hover.uv, 0.14); if (u.kind === 'words') U.uK.value.set(dark ? '#121211' : '#fff') }
    if (!still) { this.walk(this.t); this.motes.rotation.y = this.t * 0.012; this.motes.position.y = Math.sin(this.t * 0.2) * 0.05 } else if (!this.stood) { this.stood = true; this.walk(0) }
    this.n = (this.n || 0) + 1; if (this.n % 3 === 1 || still) this.r.shadowMap.needsUpdate = true
    this.r.render(this.s, c)
    // the header asks how bright it is up there
    if (this.n % 12 === 0 && this.headY) { const g = this.r.getContext(), w = this.r.domElement.width, y = this.r.domElement.height - Math.round(this.headY * this.r.getPixelRatio()); this.header ??= new Uint8Array(w * 4); if (this.header.length !== w * 4) this.header = new Uint8Array(w * 4); g.readPixels(0, y, w, 1, g.RGBA, g.UNSIGNED_BYTE, this.header); if (this.hudAt) { const pr = this.r.getPixelRatio(), [hx, hw, h1] = this.hudAt, n = Math.max(1, Math.round(hw * pr)); if (this.hudPx?.length !== n * 4) this.hudPx = new Uint8Array(n * 4); g.readPixels(Math.round(hx * pr), this.r.domElement.height - Math.round(h1 * pr), n, 1, g.RGBA, g.UNSIGNED_BYTE, this.hudPx) } }
    this.mapped = high ? null : onMark(pos.x, 0, pos.z); if (o.near !== this.lastNear) { this.lastNear = o.near; this.onArrive?.(o.near) }
  }
  destroy() { this.s.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.uniforms?.t?.value?.dispose?.(); o.material.dispose() } }); this.r.dispose(); this.r.forceContextLoss() }
}
