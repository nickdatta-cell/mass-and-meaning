import * as THREE from 'three'
import gsap from 'gsap'
import { buildModel, disposeObject } from './models.js'

/** Self-contained 3D viewer for one canvas: orbit-drag, auto-rotate, scan-line build reveal. */
export class ModelViewer {
  constructor(canvas) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace   // brand colors as specified
    this.plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
    this.renderer.clippingPlanes = [this.plane]
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    this.az = 0.9; this.el = 0.34; this.radius = 6.3; this.target = new THREE.Vector3(0, 0.85, 0)
    this.drag = false; this.idle = 0; this.t = 0; this.visible = true; this.dead = false

    this.scene.add(new THREE.HemisphereLight(0xe9eae6, 0x121211, 1.5))
    const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(3, 6, 4); this.scene.add(key)
    const rim = new THREE.DirectionalLight(0xe9eae6, 1.1); rim.position.set(-5, 2.5, -4); this.scene.add(rim)
    const fill = new THREE.DirectionalLight(0xBDBEB8, 0.6); fill.position.set(-3, 1, 5); this.scene.add(fill)

    const grid = new THREE.PolarGridHelper(2.9, 16, 6, 96, 0x6b6b65, 0x363632); grid.position.y = -0.012
    grid.material.transparent = true; grid.material.opacity = 0.7
    this.scene.add(grid)
    this.scan = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.62, 96), new THREE.MeshBasicMaterial({ color: 0xFF501E, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }))
    this.scan.rotation.x = -Math.PI / 2; this.scan.visible = false; this.scene.add(this.scan)
    this.pulse = new THREE.Mesh(new THREE.RingGeometry(0.98, 1, 96), new THREE.MeshBasicMaterial({ color: 0xFF501E, side: THREE.DoubleSide, transparent: true, opacity: 0.4 }))
    this.pulse.rotation.x = -Math.PI / 2; this.pulse.position.y = -0.005; this.scene.add(this.pulse)

    this.holder = new THREE.Group(); this.scene.add(this.holder)

    this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(canvas.parentElement)
    this._io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting }, { threshold: 0.01 }); this._io.observe(canvas)
    this._down = (e) => { this.drag = true; this.lx = e.clientX; this.ly = e.clientY; canvas.setPointerCapture?.(e.pointerId); canvas.style.cursor = 'grabbing' }
    this._move = (e) => {
      if (!this.drag) return
      this.az -= (e.clientX - this.lx) * 0.009; this.el = Math.max(0.05, Math.min(1.1, this.el + (e.clientY - this.ly) * 0.005))
      this.lx = e.clientX; this.ly = e.clientY; this.idle = 0
    }
    this._up = () => { this.drag = false; canvas.style.cursor = '' }
    canvas.addEventListener('pointerdown', this._down); addEventListener('pointermove', this._move); addEventListener('pointerup', this._up)
    canvas.style.touchAction = 'pan-y'
    this._tick = (time, dtMs) => this.frame(time, Math.min(dtMs, 50) / 1000)
    gsap.ticker.add(this._tick)
    this.resize()
  }

  resize() {
    const p = this.canvas.parentElement, w = p.clientWidth, h = p.clientHeight
    if (!w || !h) return
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 2))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.radius = w / h < 1 ? 9.6 : 6.3
    this.camera.updateProjectionMatrix()
  }

  setModel(key) {
    const swap = () => {
      if (this.dead) return
      if (this.model) { this.holder.remove(this.model); disposeObject(this.model) }
      this.model = buildModel(key); this.holder.add(this.model); this.modelTick = this.model.userData.tick
      this.target.y = Math.max(0.7, this.model.userData.height * 0.5)
      this.plane.constant = 0; this.scan.visible = true; this.pulse.scale.setScalar(0.01)
      gsap.to(this.plane, { constant: this.model.userData.height + 0.4, duration: 1.7, ease: 'power2.inOut', onComplete: () => { this.scan.visible = false; this.plane.constant = 9 } })
      gsap.fromTo(this.pulse.scale, { x: 0.2, y: 0.2, z: 0.2 }, { x: 3, y: 3, z: 3, duration: 1.6, ease: 'expo.out' })
      gsap.fromTo(this.pulse.material, { opacity: 0.6 }, { opacity: 0, duration: 1.6, ease: 'power2.out' })
      this.az += 0.5
    }
    if (this.model) gsap.to(this.plane, { constant: 0, duration: 0.4, ease: 'power2.in', onComplete: swap, overwrite: true })
    else swap()
  }

  frame(time, dt) {
    if (this.dead || !this.visible) return
    this.t = time
    if (!this.drag) { this.idle += dt; this.az += dt * (this.idle > 1.2 ? 0.28 : 0.05) }
    const ce = Math.cos(this.el)
    this.camera.position.set(this.target.x + this.radius * ce * Math.sin(this.az), this.target.y + this.radius * Math.sin(this.el), this.target.z + this.radius * ce * Math.cos(this.az))
    this.camera.lookAt(this.target)
    if (this.scan.visible) this.scan.position.y = Math.max(0.001, this.plane.constant - 0.01)
    this.modelTick?.(time)
    this.renderer.render(this.scene, this.camera)
  }

  destroy() {
    this.dead = true
    gsap.ticker.remove(this._tick); gsap.killTweensOf(this.plane)
    this._ro.disconnect(); this._io.disconnect()
    this.canvas.removeEventListener('pointerdown', this._down); removeEventListener('pointermove', this._move); removeEventListener('pointerup', this._up)
    if (this.model) disposeObject(this.model)
    this.scene.traverse((n) => { if (n.geometry) n.geometry.dispose(); if (n.material && !n.material.userData?.shared) { try { n.material.dispose() } catch (e) {} } })
    this.renderer.dispose(); this.renderer.forceContextLoss?.()
  }
}
