import * as THREE from 'three'
import gsap from 'gsap'
import { Ridge } from './ridge.js'
import { MediaPlane } from './plane.js'
import { scroll } from '../scroll.js'

THREE.ColorManagement.enabled = false

export const GL = {
  ok: false, renderer: null, scene: null, camera: null, W: 1, H: 1, canvas: null,
  ridge: null, ridgeVisible: null, planes: [], time: 0, mobile: false,
  mouse: { x: -9999, y: -9999, px: 0, py: 0, e: 0 },
}

export function initGL(canvas) {
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    renderer.setClearColor(0x000000, 0)
    GL.renderer = renderer
  } catch (e) {
    document.documentElement.classList.add('no-gl')
    return false
  }
  GL.canvas = canvas
  GL.scene = new THREE.Scene()
  GL.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000)
  GL.camera.position.z = 10
  GL.ok = true
  resize()
  addEventListener('resize', resize)
  addEventListener('pointermove', (e) => {
    const m = GL.mouse
    const dx = e.clientX - m.px, dy = e.clientY - m.py
    m.e = Math.min(1, m.e + Math.hypot(dx, dy) * 0.0035)
    m.x = e.clientX; m.y = e.clientY; m.px = e.clientX; m.py = e.clientY
  }, { passive: true })
  document.addEventListener('pointerleave', () => { GL.mouse.x = -9999 })
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault() })
  gsap.ticker.add(frame)
  return true
}

function resize() {
  if (!GL.renderer) return
  const W = innerWidth, H = innerHeight
  GL.W = W; GL.H = H
  GL.mobile = W < 820
  GL.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, GL.mobile ? 1.5 : 2))
  GL.renderer.setSize(W, H, false)
  const c = GL.camera
  c.left = -W / 2; c.right = W / 2; c.top = H / 2; c.bottom = -H / 2
  c.updateProjectionMatrix()
  GL.ridge?.resize(W, H, GL.mobile)
}

let last = 0
function frame(t) {
  if (!GL.ok) return
  const dt = Math.min(0.05, t - last); last = t
  GL.time = t
  const m = GL.mouse
  m.e *= 0.94
  if (GL.ridge) {
    const u = GL.ridge.u
    u.uTime.value = t
    u.uMouse.value.set(m.x, m.y)
    u.uMouseE.value += (m.e - u.uMouseE.value) * 0.18
    u.uScroll.value = GL.ridgeScroll === false ? 0 : scroll.y
    GL.ridge.group.visible = GL.ridgeVisible != null ? GL.ridgeVisible : (scroll.y < GL.H * 1.15 || GL.ridgeAlways)
  }
  const vel = scroll.vel || 0
  for (const p of GL.planes) p.update(t, vel, GL.W, GL.H)
  GL.renderer.render(GL.scene, GL.camera)
}

export function addRidge(opts = {}) {
  if (!GL.ok) return null
  removeRidge()
  GL.ridgeVisible = null
  GL.ridge = new Ridge()
  GL.ridgeScroll = opts.scroll !== false
  GL.ridgeAlways = !!opts.always
  GL.scene.add(GL.ridge.group)
  GL.ridge.resize(GL.W, GL.H, GL.mobile)
  return GL.ridge
}
export function removeRidge() {
  if (!GL.ridge) return
  GL.scene.remove(GL.ridge.group)
  GL.ridge.dispose(); GL.ridge = null
}
export function addPlane(el, src) {
  if (!GL.ok) return null
  const p = new MediaPlane(GL, el, src)
  GL.planes.push(p)
  return p
}
export function clearPlanes() {
  GL.planes.forEach((p) => p.dispose()); GL.planes = []
}
export function snapshot() {
  if (!GL.ok) return null
  GL.renderer.render(GL.scene, GL.camera)
  return GL.canvas.toDataURL('image/png')
}

export function downloadPNG(name = 'mass-and-meaning-folds.png') {
  const url = snapshot(); if (!url) return
  const img = new Image()
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
    const x = c.getContext('2d'); x.fillStyle = '#121211'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0)
    c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) })
  }
  img.src = url
}
