import * as THREE from 'three'

/* ------------------------------------------------------------------
   Ten stylised models built from primitives: fighter, tank, helicopter,
   satellite, destroyer, ground-station dish, drone, missile, chip, dome.
   Forward = +X, up = +Y. Each builder returns a Group; a group may carry
   userData.tick(t) for moving parts (rotors, dish, etc).
   To use real models instead (e.g. exported from Spline as .glb), set
   `glb: '/models/x.glb'` on an industry; see viewer.loadGLB.
------------------------------------------------------------------- */

const BODY = new THREE.MeshStandardMaterial({ color: 0x6b6b65, roughness: 0.5, metalness: 0.4, flatShading: true, side: THREE.DoubleSide })
const BODY2 = new THREE.MeshStandardMaterial({ color: 0x8d8e88, roughness: 0.55, metalness: 0.35, flatShading: true, side: THREE.DoubleSide })
const RED = new THREE.MeshStandardMaterial({ color: 0x2a0d05, emissive: 0xf54c1c, roughness: 0.8, metalness: 0, flatShading: true, side: THREE.DoubleSide })
const GLASS = new THREE.MeshStandardMaterial({ color: 0x1d1d1b, emissive: 0x0c0c0b, roughness: 0.2, metalness: 0.8, flatShading: true })
const LINE = new THREE.LineBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.55 })
const LINE_R = new THREE.LineBasicMaterial({ color: 0xFF501E })
export const sharedMaterials = [BODY, BODY2, RED, GLASS, LINE, LINE_R]

function part(geo, mat = BODY, pos = [0, 0, 0], rot = [0, 0, 0], opts = {}) {
  const m = new THREE.Mesh(geo, mat)
  m.position.set(...pos); m.rotation.set(...rot)
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, opts.angle ?? 24), mat === RED ? LINE_R : LINE)
  m.add(e)
  return m
}
const box = (w, h, d, ...a) => part(new THREE.BoxGeometry(w, h, d), ...a)
const cyl = (rt, rb, h, seg, ...a) => part(new THREE.CylinderGeometry(rt, rb, h, seg), ...a)
const scaled = (obj, sx, sy, sz) => { const g = new THREE.Group(); g.add(obj); g.scale.set(sx, sy, sz); return g }
const flat = (pts, depth) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }) }
const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg)
const mirrorZ = (obj) => { const g = new THREE.Group(); g.add(obj); g.scale.z = -1; return g }

/* ---------------- FIGHTER ---------------- */
function fighter() {
  const g = new THREE.Group()
  g.add(scaled(part(lathe([[0, 1.95], [0.07, 1.8], [0.2, 1.2], [0.32, 0.3], [0.36, -0.6], [0.3, -1.5], [0.22, -1.85], [0, -1.85]], 14), BODY, [0, 0, 0], [0, 0, -Math.PI / 2], { angle: 18 }), 1, 0.7, 1.15))
  const wing = part(flat([[0.9, 0], [-0.7, 1.95], [-1.2, 1.95], [-1.25, 0]], 0.05), BODY2, [0, -0.02, 0], [Math.PI / 2, 0, 0])
  g.add(wing, mirrorZ(part(flat([[0.9, 0], [-0.7, 1.95], [-1.2, 1.95], [-1.25, 0]], 0.05), BODY2, [0, -0.02, 0], [Math.PI / 2, 0, 0])))
  for (const s of [1, -1]) {
    g.add(part(flat([[-1.0, 0], [-1.5, 0], [-1.75, 0.95], [-1.35, 0.95]], 0.04), BODY, [0, 0.12, s * 0.27], [s * 0.22, 0, 0]))
    g.add(part(flat([[0.3, 0], [-0.55, 0.85], [-0.85, 0.85], [-0.85, 0]], 0.035), BODY2, [-1.15, 0, 0.22 * s], s > 0 ? [Math.PI / 2, 0, 0] : [-Math.PI / 2, 0, 0]))
    g.add(box(0.9, 0.2, 0.17, BODY2, [0.1, -0.06, s * 0.33], [0, s * -0.05, 0]))
    g.add(cyl(0.045, 0.045, 0.75, 8, RED, [-0.1, -0.1, s * 1.05], [0, 0, Math.PI / 2]))
  }
  g.add(scaled(part(new THREE.SphereGeometry(0.3, 14, 8), GLASS, [0, 0, 0]), 1.7, 0.6, 0.6).translateX(0.6).translateY(0.22))
  g.add(cyl(0.2, 0.17, 0.3, 12, RED, [-1.9, 0, 0], [0, 0, Math.PI / 2]))
  return g
}

/* ---------------- TANK ---------------- */
function tank() {
  const g = new THREE.Group()
  g.add(box(3.2, 0.5, 1.7, BODY, [0, 0.6, 0]))
  g.add(box(0.9, 0.5, 1.7, BODY2, [1.75, 0.62, 0], [0, 0, 0.55]))
  for (const s of [-1, 1]) {
    g.add(box(3.6, 0.55, 0.42, BODY2, [0, 0.34, s * 1.02]))
    g.add(box(3.0, 0.28, 0.08, BODY, [0, 0.86, s * 1.2]))
    for (let i = 0; i < 7; i++) g.add(cyl(0.24, 0.24, 0.46, 14, BODY, [-1.45 + i * 0.48, 0.28, s * 1.02], [Math.PI / 2, 0, 0]))
    g.add(cyl(0.2, 0.2, 0.46, 12, BODY2, [-1.85, 0.5, s * 1.02], [Math.PI / 2, 0, 0]))
    g.add(cyl(0.2, 0.2, 0.46, 12, BODY2, [1.85, 0.5, s * 1.02], [Math.PI / 2, 0, 0]))
  }
  g.add(cyl(0.62, 0.74, 0.42, 8, BODY2, [-0.1, 1.07, 0]))
  g.add(box(0.95, 0.38, 0.95, BODY, [0.5, 1.07, 0], [0, Math.PI / 8, 0]))
  g.add(cyl(0.075, 0.075, 2.4, 10, BODY, [1.9, 1.1, 0], [0, 0, Math.PI / 2]))
  g.add(box(0.28, 0.14, 0.14, BODY2, [3.1, 1.1, 0]))
  g.add(cyl(0.18, 0.2, 0.14, 10, BODY, [-0.35, 1.36, 0.3]))
  g.add(box(0.12, 0.1, 0.2, RED, [0.25, 1.32, -0.32]))
  g.add(cyl(0.025, 0.025, 0.9, 6, BODY2, [0.1, 1.4, -0.4], [0, 0, Math.PI / 2]))
  return g
}

/* ---------------- HELICOPTER ---------------- */
function heli() {
  const g = new THREE.Group()
  g.add(scaled(part(new THREE.SphereGeometry(1, 16, 10), BODY, [0, 0, 0], [0, 0, 0], { angle: 20 }), 1.35, 0.62, 0.62))
  g.add(scaled(part(new THREE.SphereGeometry(0.5, 12, 8), GLASS, [0, 0, 0]), 1.2, 0.8, 1.0).translateX(0.82).translateY(0.1))
  g.add(cyl(0.08, 0.25, 2.8, 10, BODY, [-2.1, 0.14, 0], [0, 0, Math.PI / 2]))
  g.add(part(flat([[0, 0], [0.55, 0], [0.25, 0.8], [-0.1, 0.8]], 0.05), BODY2, [-3.45, 0.1, -0.025]))
  g.add(box(0.9, 0.26, 0.5, BODY2, [-0.2, 0.6, 0]))
  g.add(cyl(0.07, 0.07, 0.4, 8, BODY2, [0.05, 0.85, 0]))
  const rotor = new THREE.Group(); rotor.position.set(0.05, 1.08, 0)
  rotor.add(box(4.6, 0.03, 0.2, BODY2), box(0.2, 0.03, 4.6, BODY2), cyl(0.15, 0.15, 0.12, 10, RED))
  g.add(rotor)
  const tail = new THREE.Group(); tail.position.set(-3.5, 0.5, 0.1)
  const tr = new THREE.Group(); tr.add(box(0.8, 0.025, 0.1, RED), box(0.1, 0.025, 0.8, RED)); tr.rotation.x = Math.PI / 2; tail.add(tr); g.add(tail)
  for (const s of [-1, 1]) {
    g.add(box(2.5, 0.05, 0.08, BODY2, [0, -0.82, s * 0.58]))
    g.add(box(0.05, 0.5, 0.05, BODY2, [0.55, -0.58, s * 0.55]), box(0.05, 0.5, 0.05, BODY2, [-0.55, -0.58, s * 0.55]))
  }
  g.userData.tick = (t) => { rotor.rotation.y = t * 22; tr.rotation.z = t * 28 }
  return g
}

/* ---------------- SATELLITE ---------------- */
function satellite() {
  const g = new THREE.Group()
  g.add(box(1.0, 1.0, 1.4, BODY))
  g.add(box(1.04, 0.1, 1.44, BODY2, [0, 0.38, 0]), box(1.04, 0.1, 1.44, BODY2, [0, -0.38, 0]))
  for (const s of [-1, 1]) {
    g.add(cyl(0.04, 0.04, 0.5, 8, BODY2, [0, 0, s * 0.95], [Math.PI / 2, 0, 0]))
    const panel = box(1.5, 0.04, 1.7, BODY2, [0, 0, s * 2.0]); g.add(panel)
    const pts = []
    for (let i = 0; i <= 5; i++) { const z = -0.85 + i * 0.34; pts.push(new THREE.Vector3(-0.75, 0.03, z), new THREE.Vector3(0.75, 0.03, z)) }
    for (let i = 0; i <= 4; i++) { const x = -0.75 + i * 0.375; pts.push(new THREE.Vector3(x, 0.03, -0.85), new THREE.Vector3(x, 0.03, 0.85)) }
    panel.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), LINE_R))
  }
  g.add(part(new THREE.SphereGeometry(0.62, 22, 8, 0, Math.PI * 2, 0, 0.95), BODY2, [0.85, 0.28, 0], [0, 0, -Math.PI / 2], { angle: 12 }))
  g.add(cyl(0.02, 0.02, 0.62, 6, BODY, [1.15, 0.28, 0], [0, 0, Math.PI / 2]), cyl(0.05, 0.05, 0.1, 8, RED, [1.48, 0.28, 0], [0, 0, Math.PI / 2]))
  g.add(cyl(0.02, 0.02, 1.0, 6, BODY, [-0.1, 1.0, -0.35]), part(new THREE.SphereGeometry(0.06, 8, 6), RED, [-0.1, 1.5, -0.35]))
  g.add(cyl(0.18, 0.1, 0.2, 10, RED, [-0.62, 0, 0], [0, 0, Math.PI / 2]))
  g.userData.tick = (t) => { g.rotation.z = Math.sin(t * 0.5) * 0.04 }
  return g
}

/* ---------------- DESTROYER ---------------- */
function ship() {
  const g = new THREE.Group()
  g.add(part(flat([[-2.4, -0.5], [1.4, -0.55], [2.6, 0], [1.4, 0.55], [-2.4, 0.5]], 0.55), BODY, [0, 0, 0], [-Math.PI / 2, 0, 0]))
  g.add(box(1.4, 0.38, 0.72, BODY2, [-0.2, 0.74, 0]), box(0.9, 0.3, 0.56, BODY2, [-0.15, 1.08, 0]), box(0.5, 0.22, 0.6, BODY, [0.15, 1.34, 0]))
  g.add(cyl(0.03, 0.03, 1.0, 6, BODY, [-0.3, 1.9, 0]), box(0.02, 0.02, 0.5, BODY2, [-0.3, 2.1, 0]))
  g.add(part(new THREE.SphereGeometry(0.14, 10, 8), RED, [0.22, 1.58, 0]), part(new THREE.SphereGeometry(0.1, 10, 8), BODY2, [-0.7, 1.4, 0]))
  g.add(box(0.3, 0.34, 0.26, BODY, [-0.85, 1.05, 0.2]), box(0.3, 0.34, 0.26, BODY, [-0.85, 1.05, -0.2]))
  g.add(cyl(0.2, 0.22, 0.12, 12, BODY2, [1.5, 0.61, 0]), cyl(0.03, 0.03, 0.62, 8, BODY, [1.9, 0.66, 0], [0, 0, Math.PI / 2]))
  g.add(box(0.7, 0.05, 0.5, BODY2, [0.85, 0.575, 0]))
  g.add(cyl(0.34, 0.34, 0.02, 20, RED, [-1.7, 0.57, 0]))
  g.add(cyl(0.09, 0.1, 0.2, 8, BODY2, [0.55, 0.65, 0.3]))
  g.userData.tick = (t) => { g.position.y = Math.sin(t * 1.3) * 0.015; g.rotation.z = Math.sin(t * 0.9) * 0.01 }
  return g
}

/* ---------------- GROUND-STATION DISH ---------------- */
function dish() {
  const g = new THREE.Group()
  g.add(cyl(0.7, 0.85, 0.2, 10, BODY2, [0, 0.1, 0]), cyl(0.14, 0.2, 0.95, 10, BODY, [0, 0.67, 0]), box(0.55, 0.12, 0.16, BODY2, [0, 1.17, 0]))
  g.add(box(0.1, 0.55, 0.14, BODY2, [0, 1.4, 0.32]), box(0.1, 0.55, 0.14, BODY2, [0, 1.4, -0.32]))
  const head = new THREE.Group(); head.position.set(0, 1.55, 0)
  const tilt = new THREE.Group(); tilt.rotation.z = 1.05; head.add(tilt)
  tilt.add(part(new THREE.SphereGeometry(1.25, 28, 10, 0, Math.PI * 2, 0, 0.72), BODY2, [0, 0, 0], [0, 0, -Math.PI / 2], { angle: 10 }))
  tilt.add(cyl(0.18, 0.18, 0.3, 10, BODY, [-0.1, 0, 0], [0, 0, Math.PI / 2]))
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const arm = cyl(0.016, 0.016, 1.15, 5, BODY, [0.35, Math.sin(a) * 0.42, Math.cos(a) * 0.42], [a + Math.PI / 2 * 0, 0, 0.72 * 0 + Math.PI / 2 - 0.55]); tilt.add(arm) }
  tilt.add(cyl(0.07, 0.04, 0.2, 8, RED, [0.95, 0, 0], [0, 0, Math.PI / 2]))
  g.add(head)
  g.add(box(0.9, 0.5, 0.7, BODY, [-1.5, 0.25, 0.9]), cyl(0.02, 0.02, 0.8, 5, BODY2, [-1.5, 0.9, 0.9]), part(new THREE.SphereGeometry(0.05, 8, 6), RED, [-1.5, 1.32, 0.9]))
  g.userData.tick = (t) => { head.rotation.y = Math.sin(t * 0.45) * 0.9; tilt.rotation.z = 1.05 + Math.sin(t * 0.7) * 0.14 }
  return g
}

/* ---------------- DRONE ---------------- */
function drone() {
  const g = new THREE.Group()
  g.add(box(0.8, 0.2, 0.5, BODY), scaled(part(new THREE.SphereGeometry(0.35, 12, 8), BODY2, [0, 0.1, 0]), 1.0, 0.4, 0.7))
  const rotors = []
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const arm = box(1.25, 0.06, 0.09, BODY2, [sx * 0.5, 0.02, sz * 0.5], [0, Math.atan2(-sz, sx), 0]); g.add(arm)
    g.add(cyl(0.1, 0.1, 0.16, 10, BODY, [sx * 0.9, 0.06, sz * 0.9]))
    const r = new THREE.Group(); r.position.set(sx * 0.9, 0.17, sz * 0.9)
    r.add(box(0.95, 0.015, 0.07, RED), box(0.07, 0.015, 0.95, RED))
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.004, 28), new THREE.MeshBasicMaterial({ color: 0xFF501E, transparent: true, opacity: 0.12 }))
    r.add(disc); g.add(r); rotors.push([r, sx * sz])
  }
  g.add(part(new THREE.SphereGeometry(0.13, 10, 8), BODY2, [0.38, -0.17, 0]), cyl(0.05, 0.05, 0.09, 8, GLASS, [0.5, -0.17, 0], [0, 0, Math.PI / 2]))
  for (const s of [-1, 1]) g.add(box(0.04, 0.34, 0.04, BODY2, [-0.2, -0.2, s * 0.22], [s * 0.35, 0, 0]), box(0.7, 0.03, 0.04, BODY2, [-0.2, -0.38, s * 0.33]))
  g.userData.tick = (t) => { rotors.forEach(([r, d]) => { r.rotation.y = t * 40 * d }); g.position.y = Math.sin(t * 1.6) * 0.04 }
  return g
}

/* ---------------- MISSILE ---------------- */
function missile() {
  const g = new THREE.Group()
  g.add(part(lathe([[0, 2.5], [0.07, 2.36], [0.17, 1.9], [0.23, 1.25], [0.25, 0.8], [0.25, -1.6], [0.19, -1.9], [0, -1.9]], 18), BODY, [0, 0, 0], [0, 0, -Math.PI / 2], { angle: 14 }))
  g.add(cyl(0.262, 0.262, 0.14, 18, RED, [0.25, 0, 0], [0, 0, Math.PI / 2]), cyl(0.262, 0.262, 0.05, 18, RED, [-0.9, 0, 0], [0, 0, Math.PI / 2]))
  for (let k = 0; k < 4; k++) {
    const fin = new THREE.Group(); fin.rotation.x = (k * Math.PI) / 2
    fin.add(part(flat([[-1.0, 0.22], [-1.92, 0.22], [-1.92, 0.78], [-1.55, 0.78]], 0.035), BODY2, [0, 0, -0.0175]))
    fin.add(part(flat([[1.0, 0.2], [0.6, 0.2], [0.6, 0.45], [0.8, 0.45]], 0.03), BODY2, [0, 0, -0.015]))
    g.add(fin)
  }
  g.add(cyl(0.15, 0.2, 0.16, 14, RED, [-1.95, 0, 0], [0, 0, Math.PI / 2]))
  g.userData.tick = (t) => { g.rotation.x = t * 0.9 }
  return g
}

/* ---------------- CHIP ---------------- */
function chip() {
  const g = new THREE.Group()
  g.add(box(2.2, 0.16, 2.2, BODY, [0, 0.08, 0]), box(1.7, 0.06, 1.7, BODY2, [0, 0.19, 0]), box(1.05, 0.12, 1.05, RED, [0, 0.28, 0]))
  const pts = []
  for (let i = -4; i <= 4; i++) { const o = i * 0.17; pts.push(new THREE.Vector3(o, 0.225, -0.85), new THREE.Vector3(o, 0.225, -0.56), new THREE.Vector3(o, 0.225, 0.56), new THREE.Vector3(o, 0.225, 0.85), new THREE.Vector3(-0.85, 0.225, o), new THREE.Vector3(-0.56, 0.225, o), new THREE.Vector3(0.56, 0.225, o), new THREE.Vector3(0.85, 0.225, o)) }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), LINE_R))
  for (let i = 0; i < 12; i++) { const o = -0.95 + i * 0.172; for (const [x, z, rx, rz] of [[o, -1.17, 0.07, 0.24], [o, 1.17, 0.07, 0.24], [-1.17, o, 0.24, 0.07], [1.17, o, 0.24, 0.07]]) g.add(box(rx, 0.07, rz, BODY2, [x, 0.06, z])) }
  g.userData.tick = (t) => { g.position.y = Math.sin(t * 1.4) * 0.06; g.rotation.x = Math.sin(t * 0.8) * 0.06 }
  return g
}

/* ---------------- DOME ---------------- */
function dome() {
  const g = new THREE.Group()
  g.add(box(3.2, 0.12, 1.8, BODY2, [0, 0.06, 0]), box(2.9, 0.12, 1.55, BODY2, [0, 0.18, 0]), box(2.6, 0.72, 1.2, BODY, [0, 0.6, 0]))
  g.add(box(0.9, 0.55, 1.0, BODY, [-1.75, 0.5, 0]), box(0.9, 0.55, 1.0, BODY, [1.75, 0.5, 0]))
  for (let i = 0; i < 8; i++) g.add(cyl(0.06, 0.06, 0.72, 8, BODY2, [-1.05 + i * 0.3, 0.6, 0.7]))
  g.add(part(flat([[-1.4, 0], [1.4, 0], [0, 0.42]], 0.14), BODY2, [0, 0.96, 0.58]))
  g.add(box(2.9, 0.07, 0.34, BODY2, [0, 0.96, 0.62]))
  g.add(cyl(0.62, 0.66, 0.36, 18, BODY, [0, 1.16, 0]))
  g.add(part(new THREE.SphereGeometry(0.62, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), BODY2, [0, 1.34, 0], [0, 0, 0], { angle: 12 }))
  g.add(cyl(0.13, 0.15, 0.32, 10, BODY, [0, 1.99, 0]), part(new THREE.SphereGeometry(0.1, 10, 8), RED, [0, 2.24, 0]))
  return g
}

/* ---------------- BOTTLE + CAN ---------------- */
function bottle() {
  const g = new THREE.Group()
  const prof = [[0, 0], [0.46, 0], [0.52, 0.06], [0.54, 0.2], [0.54, 1.05], [0.5, 1.35], [0.34, 1.65], [0.22, 1.95], [0.2, 2.25], [0.2, 2.4], [0, 2.4]]
  g.add(part(lathe(prof, 26), BODY, [-0.6, 0, 0], [0, 0, 0], { angle: 14 }))
  g.add(cyl(0.555, 0.555, 0.62, 26, BODY2, [-0.6, 0.62, 0]))
  g.add(cyl(0.575, 0.575, 0.07, 26, RED, [-0.6, 0.95, 0]))
  g.add(cyl(0.27, 0.27, 0.18, 18, RED, [-0.6, 2.5, 0]))
  g.add(cyl(0.42, 0.42, 1.55, 26, BODY2, [0.8, 0.78, 0]), cyl(0.44, 0.44, 0.07, 26, BODY, [0.8, 1.58, 0]), cyl(0.425, 0.425, 0.12, 26, RED, [0.8, 0.85, 0]), cyl(0.38, 0.38, 0.05, 26, BODY, [0.8, 0.03, 0]))
  return g
}

/* ---------------- WIND TURBINES (a small farm) ---------------- */
function oneTurbine(h, bl) {
  const grp = new THREE.Group()
  grp.add(cyl(0.055, 0.11, h, 14, BODY2, [0, h / 2, 0]), cyl(0.4, 0.48, 0.1, 18, BODY, [0, 0.05, 0]), box(0.5, 0.18, 0.2, BODY, [0.04, h + 0.02, 0]))
  grp.add(part(new THREE.SphereGeometry(0.1, 12, 8), RED, [0.34, h + 0.02, 0]))
  const rotor = new THREE.Group(); rotor.position.set(0.34, h + 0.02, 0)
  for (let k = 0; k < 3; k++) {
    const arm = new THREE.Group(); arm.rotation.x = (k * Math.PI * 2) / 3
    arm.add(part(flat([[-0.1, 0.1], [0.1, 0.1], [0.04, bl], [-0.02, bl]], 0.04), BODY2, [-0.02, 0, 0], [0, Math.PI / 2, 0]))
    rotor.add(arm)
  }
  grp.add(rotor)
  return { grp, rotor }
}
function turbine() {
  const g = new THREE.Group()
  const a = oneTurbine(2.0, 1.45), b = oneTurbine(1.6, 1.15), c = oneTurbine(1.6, 1.15)
  b.grp.position.set(-0.7, 0, -1.8); c.grp.position.set(-0.7, 0, 1.8)
  g.add(a.grp, b.grp, c.grp)
  g.userData.tick = (t) => { a.rotor.rotation.x = t * 1.1; b.rotor.rotation.x = t * 1.1 + 1.2; c.rotor.rotation.x = t * 1.1 + 2.4 }
  return g
}

/* ---------------- PAYMENT CARDS ---------------- */
const rrect = (w, h, r, d) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 5 }) }
function card() {
  const g = new THREE.Group()
  const one = (mat, z, lift, tilt) => {
    const c = new THREE.Group(); c.add(part(rrect(3.2, 2.0, 0.16, 0.07), mat, [0, 0, 0]))
    c.add(part(rrect(0.5, 0.38, 0.05, 0.03), mat === RED ? BODY2 : RED, [-1.05, 0.22, 0.07]))
    for (let i = 0; i < 4; i++) c.add(box(0.5, 0.07, 0.02, BODY2, [-1.05 + i * 0.68, -0.32, 0.085]))
    c.add(box(1.0, 0.06, 0.02, BODY2, [-0.8, -0.68, 0.085]))
    c.position.set(z * 0.3, 1.25 + lift, z); c.rotation.set(-0.1, tilt, -0.08); return c
  }
  const a = one(BODY, -0.45, 0.3, 0.12), b = one(BODY2, 0, 0.1, 0.12), c = one(RED, 0.45, -0.1, 0.12)
  g.add(a, b, c); g.rotation.y = 0.5
  return g
}

/* ---------------- PHONE ---------------- */
function phone() {
  const g = new THREE.Group()
  g.add(part(rrect(1.5, 3.0, 0.2, 0.16), BODY, [0, 1.55, 0]), part(rrect(1.34, 2.8, 0.13, 0.02), GLASS, [0, 1.55, 0.16]))
  g.add(box(1.1, 0.5, 0.05, RED, [0, 2.45, 0.21]))
  for (let i = 0; i < 3; i++) g.add(box(1.1, 0.3, 0.03, BODY2, [0, 1.85 - i * 0.42, 0.2]))
  g.add(box(1.1, 0.26, 0.05, BODY2, [0, 0.42, 0.21]))
  return g
}

export const builders = { fighter, tank, heli, satellite, ship, dish, drone, missile, chip, dome, bottle, turbine, card, phone }

/** Build, centre on the floor and scale to a common footprint. */
export function buildModel(key) {
  const raw = (builders[key] || chip)()
  const holder = new THREE.Group(); holder.add(raw)
  const bb = new THREE.Box3().setFromObject(holder), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3())
  const s = 3.3 / Math.max(size.x, size.z * 1.05, size.y * 1.55)
  raw.position.set(-c.x, -bb.min.y, -c.z)
  const fit = new THREE.Group(); fit.add(holder); holder.scale.setScalar(s)
  holder.position.y = 0.0
  fit.userData.tick = raw.userData.tick
  fit.userData.height = size.y * s
  return fit
}

export function disposeObject(o) {
  o.traverse((n) => {
    if (n.geometry) n.geometry.dispose()
    if (n.material && !sharedMaterials.includes(n.material)) { (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => m.dispose()) }
  })
}
