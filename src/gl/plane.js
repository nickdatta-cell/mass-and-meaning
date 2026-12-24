import * as THREE from 'three'
import gsap from 'gsap'

const VERT = /* glsl */ `
uniform float uVel; varying vec2 vUv;
void main(){
  vUv = uv; vec3 p = position;
  p.y += sin(uv.x*3.14159) * uVel * 0.045;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
}`

const FRAG = /* glsl */ `
uniform sampler2D uTex; uniform vec2 uRes, uImg, uMouse;
uniform float uHover, uTime, uVel, uReveal, uDim;
varying vec2 vUv;
vec2 cover(vec2 uv){ vec2 r = uRes/uImg; float s = max(r.x, r.y); vec2 size = uImg*s; vec2 off = (uRes-size)*.5; return (uv*uRes-off)/size; }
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 uv = cover(vUv);
  uv = (uv-.5)*(1.-uHover*.05)+.5;                 // the picture comes closer, nothing distorts it
  vec3 c = texture2D(uTex, uv).rgb * (.9 + .12*uHover) * uDim;
  // the picture opens behind a folded edge: 3 up for 4 across
  float halfW = max(uRes.x*.125, 40.);
  float tri = abs(fract(vUv.x*uRes.x/(halfW*2.))*2.-1.) * halfW*.75/uRes.y;
  float edge = uReveal*(1. + halfW*.75/uRes.y);
  float a = 1. - step(edge, (1.-vUv.y) + tri);
  a *= step(.0005, uReveal);
  gl_FragColor = vec4(c, a);
}`

const loader = new THREE.TextureLoader()
const cache = new Map()
function loadTex(src) {
  if (!cache.has(src)) {
    cache.set(src, new Promise((res, rej) => {
      loader.load(src, (t) => {
        t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true
        t.anisotropy = 4
        res(t)
      }, undefined, rej)
    }))
  }
  return cache.get(src)
}
export const preloadTextures = (srcs) => Promise.allSettled(srcs.map(loadTex))

export class MediaPlane {
  constructor(gl, el, src) {
    this.gl = gl; this.el = el; this.src = src
    this.hover = 0; this.hoverT = 0
    this.mouse = new THREE.Vector2(.5, .5); this.mouseT = new THREE.Vector2(.5, .5)
    this.ready = false; this.reveal = { v: 0 }; this.revealed = false
    this.geo = new THREE.PlaneGeometry(1, 1, 24, 24)
    this.mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false,
      uniforms: {
        uTex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uImg: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: this.mouse }, uHover: { value: 0 }, uTime: { value: 0 }, uVel: { value: 0 },
        uReveal: { value: 0 }, uDim: { value: 1 },
      },
    })
    this.mesh = new THREE.Mesh(this.geo, this.mat)
    this.mesh.renderOrder = 10; this.mesh.visible = false; this.mesh.frustumCulled = false
    gl.scene.add(this.mesh)

    loadTex(src).then((t) => {
      if (this.dead) return
      this.mat.uniforms.uTex.value = t
      this.mat.uniforms.uImg.value.set(t.image.width, t.image.height)
      this.ready = true
    }).catch(() => { this.el.classList.add('gl-failed') })

    this._enter = () => { this.hoverT = 1 }
    this._leave = () => { this.hoverT = 0 }
    this._move = (e) => {
      const r = this.el.getBoundingClientRect()
      this.mouseT.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height)
    }
    el.addEventListener('pointerenter', this._enter)
    el.addEventListener('pointerleave', this._leave)
    el.addEventListener('pointermove', this._move)
    el.classList.add('gl-on')
  }

  show(delay = 0, dur = 1.5) {
    if (this.revealed) return
    this.revealed = true
    gsap.to(this.reveal, { v: 1.04, duration: dur, delay, ease: 'power3.inOut' })
  }
  setDim(v) { this.mat.uniforms.uDim.value = v }

  update(time, vel, W, H) {
    const r = this.el.getBoundingClientRect()
    const vis = this.ready && r.bottom > -80 && r.top < H + 80 && r.width > 2
    this.mesh.visible = vis
    if (!vis) return
    this.mesh.scale.set(r.width, r.height, 1)
    this.mesh.position.set(r.left + r.width / 2 - W / 2, -(r.top + r.height / 2 - H / 2), 0)
    const u = this.mat.uniforms
    this.hover += (this.hoverT - this.hover) * 0.09
    this.mouse.lerp(this.mouseT, 0.14)
    u.uHover.value = this.hover
    u.uTime.value = time
    u.uVel.value += (THREE_clamp(vel * 0.06, -1.5, 1.5) - u.uVel.value) * 0.12
    u.uRes.value.set(r.width, r.height)
    u.uReveal.value = this.reveal.v
  }

  dispose() {
    this.dead = true
    this.el.removeEventListener('pointerenter', this._enter)
    this.el.removeEventListener('pointerleave', this._leave)
    this.el.removeEventListener('pointermove', this._move)
    this.el.classList.remove('gl-on')
    gsap.killTweensOf(this.reveal)
    this.gl.scene.remove(this.mesh)
    this.geo.dispose(); this.mat.dispose()
  }
}
const THREE_clamp = (v, a, b) => Math.min(b, Math.max(a, v))
