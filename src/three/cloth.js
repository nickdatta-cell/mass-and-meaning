// Something big stands under a cloth. The cloth was simulated once in Blender (render/cloth.py); here it plays back and forth with your hand.
import { WebGLRenderer, Scene, PerspectiveCamera, SRGBColorSpace, NeutralToneMapping, PCFShadowMap, Group, Mesh, InstancedMesh, BufferGeometry, BufferAttribute, PlaneGeometry, BoxGeometry, CylinderGeometry, SphereGeometry, ExtrudeGeometry, Shape, MeshStandardMaterial, SpotLight, PointLight, HemisphereLight, Object3D, Vector3, DoubleSide, Color, Fog } from 'three'
import { People } from './people.js'
const NX = 113, NY = 89, NV = NX * NY, NF = 14, UX = NX * 2 - 1, UY = NY * 2 - 1, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (t) => t * t * (3 - 2 * t), rnd = (i, k) => { const x = Math.sin(i * 47.3 + k * 13.1) * 7351.9; return x - Math.floor(x) }
async function frames() {
  const z = await fetch('/things/cloth.bin'); if (!z.ok) throw new Error('cloth'); const raw = await z.arrayBuffer(), h = new Uint8Array(raw, 0, 2)
  const u = new Uint8Array(h[0] === 31 && h[1] === 139 ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw), n = u.length / 2, v = new Int16Array(n)
  for (let i = 0; i < n; i++) v[i] = u[i] | (u[i + n] << 8)
  const F = []; for (let f = 0; f < NF; f++) { const a = new Float32Array(NV * 3), o = f * NV * 3; for (let c = 0; c < 3; c++) { let s = 0; for (let i = 0; i < NV; i++) { const d = v[o + c * NV + i]; if (!f) { s += d; a[i * 3 + c] = s } else a[i * 3 + c] = F[f - 1][i * 3 + c] * 6000 + d } } for (let i = 0; i < a.length; i++) a[i] /= 6000; F.push(a) } return F
}
export class Cloth {
  static async make(canvas, o) { return new Cloth(canvas, await frames(), o) }
  constructor(canvas, F, { phone } = {}) {
    Object.assign(this, { canvas, F, phone, T: 0, p: 0, v: 0, hold: null, mx: 0, my: 0, px: 0, py: 0, up: 0 })
    const r = (this.r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.outputColorSpace = SRGBColorSpace; r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.0; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap
    const s = (this.s = new Scene()); s.background = new Color('#0a0a09'); s.fog = new Fog('#0a0a09', 17, 34); this.cam = new PerspectiveCamera(30, 1, 0.1, 60); this.junk = []
    const M = (o) => { const m = new MeshStandardMaterial(o); this.junk.push(m); return m }
    // light: one soft lamp from the left, a thin edge from behind
    const key = new SpotLight('#fff8f0', 780, 0, 0.58, 0.9, 2); key.position.set(-7.5, 10.5, 8); key.target.position.set(0, 1.4, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 6; key.shadow.camera.far = 24; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; key.shadow.radius = 5; s.add(key, key.target)
    const rim = new SpotLight('#eef2ff', 240, 0, 0.5, 1, 2); rim.position.set(7.5, 7.5, -5.5); rim.target.position.set(0, 2.2, 0); s.add(rim, rim.target, new HemisphereLight('#d6d5d2', '#2a2a28', 0.5))
    { const w = new SpotLight('#f3f3f4', 420, 0, 0.95, 1, 2); w.position.set(-3, 11, 3); w.target.position.set(1, 3.5, -9); s.add(w, w.target) }
    this.glow = [[1.8, 0.8, 1.5, 2.6], [-1.1, 0.7, 1.1, 1.8], [2.7, 1.1, 0.5, 4.4], [0.5, 1.7, 1.0, 2.0]].map(([x, y, z, e]) => { const l = new PointLight('#ff5208', e, 6, 1.5); l.position.set(x, y, z); l.userData.e = e; s.add(l); return l })
    // the hall: folded walls and a floor with a little shine
    const fl = new Mesh(new PlaneGeometry(90, 60), M({ color: '#3a3a38', roughness: 0.62 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; s.add(fl)
    const wm = M({ color: '#4b4b4a', roughness: 0.92 }), lm = M({ color: '#030303', roughness: 1 }), L = 4.6, A = 0.42, wg = new BoxGeometry(L * 1.02, 15, 0.3), hg = new BoxGeometry(L, 0.022, 0.02), vg = new BoxGeometry(0.018, 15, 0.02); this.junk.push(wg, hg, vg)
    for (let i = -6; i <= 6; i++) { const g = new Group(); g.position.set(i * L * Math.cos(A), 7.5, -8.6); g.rotation.y = i % 2 ? -A : A; const w = new Mesh(wg, wm); w.receiveShadow = true; g.add(w); for (const y of [2.4, 4.8, 7.2, 9.6]) { const l = new Mesh(hg, lm); l.position.set(0, y - 7.5, 0.16); g.add(l) } for (const x of [-0.25, 0.25]) { const l = new Mesh(vg, lm); l.position.set(x * L, 0, 0.16); g.add(l) } s.add(g) }
    // what's under it
    const K = 4 / 128, em = M({ color: '#c43a02', roughness: 0.75, emissive: '#ff4604', emissiveIntensity: 0.42 })
    for (const k of [0, 32, 64]) { const q = new Shape(); [[0, 24], [32, 0], [64, 24], [96, 0], [128, 24], [128, 48], [96, 24], [64, 48], [32, 24], [0, 48]].forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo']((x - 64) * K, (112 - y - k) * K + 0.02)); const g = new ExtrudeGeometry(q, { depth: 1.19, bevelThickness: 0.03, bevelSize: 0.025, bevelOffset: -0.025, bevelSegments: 3 }).translate(0, 0, -0.595), m = new Mesh(g, em); m.castShadow = m.receiveShadow = true; s.add(m) }
    // the cloth
    const g = (this.g = new BufferGeometry()), ix = new Uint32Array((UX - 1) * (UY - 1) * 6); let n = 0; for (let j = 0; j < UY - 1; j++) for (let i = 0; i < UX - 1; i++) { const a = j * UX + i, b = a + 1, c = a + UX, d = c + 1; ix.set([a, b, d, a, d, c], n); n += 6 }
    this.q = new Float32Array(NV * 3); this.pos = new BufferAttribute(new Float32Array(UX * UY * 3), 3); this.nrm = new BufferAttribute(new Float32Array(UX * UY * 3), 3); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nrm); g.setIndex(new BufferAttribute(ix, 1))
    const cm = new MeshStandardMaterial({ color: '#cfcec9', roughness: 0.86, side: DoubleSide, shadowSide: DoubleSide }); this.junk.push(cm)
    this.warm = { value: 1 }; cm.onBeforeCompile = (q) => { q.uniforms.warm = this.warm; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float warm;').replace('#include <color_fragment>', '#include <color_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb*=vec3(1.,.6,.42);').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float in_=smoothstep(2.6,.1,vW.y)*smoothstep(3.1,1.2,abs(vW.x-.2))*smoothstep(2.6,.7,abs(vW.z)); totalEmissiveRadiance+=vec3(1.,.17,.03)*in_*(gl_FrontFacing?.07:.06)*warm; /* light coming through the weave */`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      if(gl_FrontFacing){vec3 d_=reflectedLight.directDiffuse,e_=reflectedLight.directSpecular;reflectedLight.directDiffuse=min(d_,vec3(d_.b*1.07,d_.b*1.035,d_.b));reflectedLight.directSpecular=min(e_,vec3(e_.b*1.07,e_.b*1.035,e_.b));}`) }
    const c = (this.c = new Mesh(g, cm)); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; s.add(c)
    this.corner = [91, 92, 93]
    // rope and crew
    this.end = phone ? new Vector3(2.75, 0.27, 4.9) : new Vector3(5.3, 0.27, 3.0); this.o = new Object3D(); this.rope = new InstancedMesh(new CylinderGeometry(0.014, 0.014, 1, 6), M({ color: '#8b877e', roughness: 0.9 }), 18); this.rope.castShadow = true; this.rope.frustumCulled = false; s.add(this.rope); this.knot = new Mesh(new SphereGeometry(0.055, 12, 10), lm); s.add(this.knot)
    const W = phone ? [[-1.6, 3.7], [-1.15, 3.9], [-2.6, 1.5], [3.2, -1.2]] : [[-3.4, 2.7], [-3.85, 2.3], [-5.3, 1.1], [0.35, 5.0], [0.85, 4.8], [5.1, -0.9], [5.5, -0.7], [-6.3, 3.4]]
    this.pp = new People(3 + W.length, '#0b0b0a'); this.watch = W; s.add(this.pp.mesh); this.A = new Vector3(); this.B = new Vector3(); this.fit(); this.shape()
  }
  fit() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this.W && h === this.H)) return; this.W = w; this.H = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.6)); this.r.setSize(w, h, false)
    const c = this.cam, a = w / h, tan = Math.tan(c.fov * Math.PI / 360), ph = a < 0.9, d = ph ? 3.72 / tan / a : Math.max(6.35 / tan / a, 3.5 / tan); c.aspect = a; this.look = new Vector3(ph ? 0.7 : 1.35, ph ? 1.7 : 1.62, 0); this.eye = new Vector3(this.look.x, ph ? 1.9 : 1.35, d); this.s.fog.near = d + 3; this.s.fog.far = d + 24; c.setViewOffset(w, h, 0, ph ? h * 0.13 : h * 0.02, w, h); c.updateProjectionMatrix()
  }
  shape() { // between two recorded moments, smooth in time
    const f = clamp(this.p) * (NF - 1), i = Math.min(NF - 2, f | 0), t = f - i, F = this.F, a = F[Math.max(0, i - 1)], b = F[i], c = F[i + 1], d = F[Math.min(NF - 1, i + 2)], q = this.q, t2 = t * t, t3 = t2 * t, wa = -0.5 * t3 + t2 - 0.5 * t, wb = 1.5 * t3 - 2.5 * t2 + 1, wc = -1.5 * t3 + 2 * t2 + 0.5 * t, wd = 0.5 * t3 - 0.5 * t2, T = this.T, e = 0.006 + Math.min(0.05, Math.abs(this.v) * 0.035)
    for (let k = 0; k < q.length; k += 3) { const x = wa * a[k] + wb * b[k] + wc * c[k] + wd * d[k], y = wa * a[k + 1] + wb * b[k + 1] + wc * c[k + 1] + wd * d[k + 1], z = wa * a[k + 2] + wb * b[k + 2] + wc * c[k + 2] + wd * d[k + 2], l = clamp((2.5 - y) / 2) * e; q[k] = x; q[k + 1] = y; q[k + 2] = z + Math.sin(x * 2.3 + y * 1.7 - T * 2.6) * l * (z > 0 ? 1 : 0.4) }
    this.weave()
  }
  weave() { // twice as fine, and the way each spot faces
    const q = this.q, P = this.pos.array, N = this.nrm.array, sx = UX * 3
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = (j * NX + i) * 3, o = j * 2 * sx + i * 6; for (let c = 0; c < 3; c++) { P[o + c] = q[a + c]; if (i < NX - 1) { const l = i ? q[a + c - 3] : 2 * q[a + c] - q[a + c + 3], r = i < NX - 2 ? q[a + c + 6] : 2 * q[a + c + 3] - q[a + c]; P[o + 3 + c] = (9 * (q[a + c] + q[a + c + 3]) - l - r) / 16 } } }
    for (let j = 1; j < UY; j += 2) for (let i = 0; i < sx; i++) { const o = j * sx + i, u = P[o - sx], d = P[o + sx], uu = j > 2 ? P[o - 3 * sx] : 2 * u - d, dd = j < UY - 2 ? P[o + 3 * sx] : 2 * d - u; P[o] = (9 * (u + d) - uu - dd) / 16 }
    for (let j = 0; j < UY; j++) { const v0 = (j ? -sx : 0), v1 = (j < UY - 1 ? sx : 0); for (let i = 0; i < UX; i++) { const o = j * sx + i * 3, h0 = i ? -3 : 0, h1 = i < UX - 1 ? 3 : 0, ax = P[o + h1] - P[o + h0], ay = P[o + h1 + 1] - P[o + h0 + 1], az = P[o + h1 + 2] - P[o + h0 + 2], bx = P[o + v1] - P[o + v0], by = P[o + v1 + 1] - P[o + v0 + 1], bz = P[o + v1 + 2] - P[o + v0 + 2], x = by * az - bz * ay, y = bz * ax - bx * az, z = bx * ay - by * ax, l = Math.hypot(x, y, z) || 1; N[o] = x / l; N[o + 1] = y / l; N[o + 2] = z / l } }
    this.pos.needsUpdate = this.nrm.needsUpdate = true
  }
  point(x, y) { this.mx = x; this.my = y }
  grab() { this.hold = this.p; this.goal = this.p }
  drag(dx, dy) { if (this.hold !== null) this.goal = clamp(this.goal + dx * 1.1 - dy * 1.7) } // up or to the right
  drop() { this.hold = null }
  lift() { this.auto = 1.5 }
  tick(dt, still) {
    this.fit(); if (!this.W) return; dt = Math.min(dt, 0.04); this.T += dt; const T = this.T
    // left alone, the crew tugs at it: a pull, a slip, a rest
    const c = (T * 0.23) % 1, tug = c < 0.34 ? sm(c / 0.34) : c < 0.62 ? 1 - 0.08 * Math.sin((c - 0.34) * 60) * 0.3 : 1 - sm((c - 0.62) / 0.38), idle = 0.27 + tug * 0.19; this.auto = Math.max(0, (this.auto || 0) - dt)
    const to = still ? 0.45 : this.hold !== null ? this.goal : this.auto ? 1 : idle, up = to > this.p, k = this.hold !== null ? 90 : up ? 16 : 9, damp = this.hold !== null ? 17 : up ? 7 : 6; if (still) { this.p = to; this.v = 0 } else { this.v += ((to - this.p) * k - this.v * damp) * dt; this.p = clamp(this.p + this.v * dt) } this.shape()
    const q = this.q, A = this.A.set(0, 0, 0); for (const i of this.corner) A.add(this.B.set(q[i * 3], q[i * 3 + 1], q[i * 3 + 2])); A.divideScalar(3); this.knot.position.copy(A)
    const E = this.end, sag = 0.10 + 0.25 * (1 - clamp(this.p / 0.45)), at = (t, o) => { o.lerpVectors(A, E, t); o.y = Math.max(0.03, o.y - Math.sin(Math.PI * t) * sag); return o }, O = this.o, P = this.B, Q = new Vector3(), n = this.rope.count
    for (let i = 0; i < n; i++) { at(i / n, P); at((i + 1) / n, Q); O.position.copy(P).add(Q).multiplyScalar(0.5); O.scale.set(1, P.distanceTo(Q) * 1.03, 1); O.quaternion.setFromUnitVectors(Object3D.DEFAULT_UP, Q.sub(P).normalize()); O.updateMatrix(); this.rope.setMatrixAt(i, O.matrix) } this.rope.instanceMatrix.needsUpdate = true
    const dx = E.x - 3.4, dz = E.z - 2.6, dl = Math.hypot(dx, dz), ux = dx / dl, uz = dz / dl, face = Math.atan2(-ux, -uz), pull = clamp((this.p - 0.2) / 0.3), SZ = 0.64, eff = Math.abs(this.v)
    for (let i = 0; i < 3; i++) { const o = -i * 0.52 + 0.28 + (pull - 1) * 0.45; this.pp.set(i, E.x + ux * o + uz * (i % 2 ? 0.05 : -0.05), 0, E.z + uz * o - ux * (i % 2 ? 0.05 : -0.05), face, SZ, T * 0.5 + i * 0.37, 0.22 + clamp(eff * 1.2, 0, 0.5), 3, -0.16 - 0.32 * pull) }
    const wow = this.p > 0.72; this.watch.forEach(([x, z], j) => { const a = Math.atan2(0.4 - x, -z) + Math.sin(T * 0.35 + j) * 0.12, h = wow ? Math.max(0, Math.sin(T * 7 + j * 2.1)) * 0.05 : 0; this.pp.set(3 + j, x, h, z, a, 0.6 + rnd(j, 3) * 0.05, rnd(j, 1), 0.03, wow && j % 3 !== 1 ? 2 : 0) }); this.pp.flush()
    const g = 0.8 + 0.2 * Math.sin(T * 1.3) * Math.sin(T * 0.7) + this.p * 0.5; this.glow.forEach((l) => { l.intensity = l.userData.e * g }); this.warm.value = g
    this.px += (this.mx - this.px) * 0.04; this.py += (this.my - this.py) * 0.04; const C = this.cam; C.position.set(this.eye.x + this.px * 0.7, this.eye.y - this.py * 0.25, this.eye.z); C.lookAt(this.look); this.r.render(this.s, C)
  }
  destroy() { this.dead = true; this.s.traverse((o) => { o.geometry?.dispose() }); this.junk.forEach((m) => m.dispose()); this.r.dispose(); this.r.forceContextLoss() }
}
