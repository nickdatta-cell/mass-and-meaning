import * as THREE from 'three'
import gsap from 'gsap'
import { buildModel, disposeObject } from './models.js'

/* From drawing to the real thing. Every frame is a pure function of scroll:
   lines draw in, parts fly together, surfaces fill, the object goes to work. */
const ALLOY = new THREE.Color('#BDBEB8'), WHITE = new THREE.Color('#FFFFFF'), HOT = new THREE.Color('#FF501E')
const EMBER = 0xFF501E
const c01 = (v) => Math.min(1, Math.max(0, v))
const span = (v, a, b) => c01((v - a) / (b - a))
const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

const MOTION = {
  satellite: { lift: 0.5, spin: 0.25, roll: 0, az: 0.6, el: 0.42 },
  drone: { lift: 0.75, spin: 1, roll: 0.06, az: 0.85, el: 0.22 },
  card: { lift: 0.25, spin: 0.2, roll: 0, az: 0.5, el: 0.2 },
}
export const PHASES = [['Drawing', 0], ['Assembly', 0.3], ['In use', 0.62]]

export class Build {
  constructor(canvas, keys) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setClearColor(0, 0)
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace   // brand colors as specified
    this.scene = new THREE.Scene(); this.scene.fog = new THREE.Fog(0x121211, 7, 19)
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200)
    this.target = new THREE.Vector3(); this.state = { i: 0, p: 0 }
    this.visible = false; this.dead = false; this.clock = 0; this.spinT = 0
    this.scene.add(new THREE.HemisphereLight(0xe9eae6, 0x121211, 1.5))
    const l = (c, i, x, y, z) => { const d = new THREE.DirectionalLight(c, i); d.position.set(x, y, z); this.scene.add(d) }
    l(0xffffff, 2.4, 3, 6, 4); l(0xe9eae6, 0.9, -5, 2.5, -4); l(0xe9eae6, 0.6, -3, 1, 5)
    this.board = new THREE.GridHelper(30, 120, 0x6b6b65, 0x55564f)
    this.board.material.transparent = true; this.board.material.depthWrite = false; this.scene.add(this.board)
    this.models = keys.map((k) => this.prepare(k)); this.models.forEach((m) => this.scene.add(m.root))
    this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(canvas.parentElement)
    this._io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting }); this._io.observe(canvas)
    this._tick = (_, ms) => this.frame(Math.min(ms, 50) / 1000); gsap.ticker.add(this._tick)
    this.resize()
  }
  prepare(key) {
    const root = buildModel(key), raw = root.children[0].children[0], fills = [], lines = []
    root.traverse((o) => {
      if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0; fills.push(o.material) }
      else if (o.isLineSegments) { const red = o.material.color.getHex() === 0xFF501E; o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0; lines.push({ m: o.material, g: o.geometry, n: o.geometry.attributes.position.count, red }) }
    })
    lines.forEach((x, i) => { x.d = (i / Math.max(1, lines.length - 1)) * 0.55 })
    const mid = new THREE.Box3().setFromObject(raw).getCenter(new THREE.Vector3())
    const parts = raw.children.map((o, i) => {
      const off = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).sub(mid)
      if (off.lengthSq() < 1e-4) off.set(0, 1, 0)
      const r = 0.9 + ((i * 37) % 11) / 11
      return { o, p: o.position.clone(), r: o.rotation.clone(), off: off.normalize().multiplyScalar(1.35 * r).add(new THREE.Vector3(0, 0.45 * r, 0)), tw: ((i % 3) - 1) * 0.6 }
    })
    root.visible = false
    return { root, raw, fills, lines, parts, tick: root.userData.tick, h: root.userData.height, mo: MOTION[key] || MOTION.satellite }
  }
  set(i, p) { this.state.i = i; this.state.p = p }
  resize() {
    const e = this.canvas.parentElement, w = e.clientWidth, h = e.clientHeight; if (!w || !h) return
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 2)); this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h; this.portrait = w / h < 1
    if (this.portrait) this.camera.setViewOffset(w, h, 0, h * 0.13, w, h); else this.camera.setViewOffset(w, h, -w * 0.17, 0, w, h)
    this.camera.updateProjectionMatrix()
  }
  frame(dt) {
    if (this.dead || !this.visible) return
    if (!this.still) this.clock += dt
    const { i, p } = this.state
    this.models.forEach((m, k) => { m.root.visible = k === i })
    const m = this.models[i]; if (!m) return
    const draw = span(p, 0, 0.3), join = io(span(p, 0.2, 0.54)), fill = io(span(p, 0.46, 0.68)), work = io(span(p, 0.6, 0.88)), out = io(span(p, 0.95, 1)) * (i < this.models.length - 1 ? 1 : 0)
    const loose = 1 - join
    m.parts.forEach((x) => { x.o.position.set(x.p.x + x.off.x * loose, x.p.y + x.off.y * loose, x.p.z + x.off.z * loose); x.o.rotation.set(x.r.x + x.tw * loose * 0.5, x.r.y + x.tw * loose, x.r.z) })
    m.lines.forEach((x) => {
      x.g.setDrawRange(0, Math.floor((x.n * c01((draw - x.d) / 0.45)) / 2) * 2)
      x.m.opacity = (0.95 - fill * 0.5) * (1 - out); x.m.color.copy(x.red ? HOT : ALLOY).lerp(x.red ? HOT : WHITE, fill)
    })
    m.fills.forEach((x) => { x.opacity = fill * (1 - out); x.depthWrite = fill > 0.6 })
    if (!this.still) this.spinT += dt * (0.15 + work * 1.6) * (m.mo.spin || 0.2)
    m.tick?.(this.spinT)
    const r = m.root
    r.position.y = work * m.mo.lift + Math.sin(this.clock * 1.1) * 0.04 * work
    r.rotation.x = work * m.mo.roll * Math.sin(this.clock * 0.6 + 1); r.rotation.y = work * Math.sin(this.clock * 0.3) * 0.14
    this.board.material.opacity = 0.55 * (1 - work * 0.75) * Math.min(1, draw * 3) * (1 - out)
    const orbit = io(span(p, 0.12, 0.85)), az = 0.02 + (m.mo.az - 0.02) * orbit + this.clock * 0.02 * work, el = 0.07 + (m.mo.el - 0.07) * orbit
    const d = (this.portrait ? 14.5 : 7.4) - orbit * (this.portrait ? 2.6 : 1.3)
    this.scene.fog.near = d - 0.6; this.scene.fog.far = d + 12
    this.target.set(0, Math.max(0.6, m.h * 0.5) + work * m.mo.lift * 0.6, 0)
    const ce = Math.cos(el)
    this.camera.position.set(this.target.x + d * ce * Math.sin(az), this.target.y + d * Math.sin(el), this.target.z + d * ce * Math.cos(az)); this.camera.lookAt(this.target)
    this.renderer.render(this.scene, this.camera)
  }
  destroy() {
    this.dead = true; gsap.ticker.remove(this._tick); this._ro.disconnect(); this._io.disconnect()
    this.models.forEach((m) => { m.fills.forEach((x) => x.dispose()); m.lines.forEach((x) => x.m.dispose()); disposeObject(m.root) })
    this.board.geometry.dispose(); this.board.material.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss?.()
  }
}
