import { pictureLum } from './ink.js'
import { has3d } from './gl.js'
// A picture on a sheet that folds. `fold` 0 is flat, 1 is pleated on the brand's own slope: 3 up for 4 across.
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;varying vec2 v;uniform sampler2D t,t2;uniform vec2 r,i,i2;uniform float f,n,z,q;uniform vec2 m,m2;
vec3 pic(sampler2D s2,vec2 u,vec2 im,vec2 mm){float a=r.x/r.y,b=im.x/im.y;vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);s*=mix(1.,.78,min(1.,f))/z;u=(u-.5)*s+.5+mm*(1.-s)*.5;u.y=clamp(u.y,.001,.999);return texture2D(s2,vec2(u.x,1.-u.y)).rgb;}
void main(){
  float x=v.x*n, k=abs(fract(x*.5)*2.-1.);             // 0..1..0 along each pair of panels
  float side=step(.5,fract(x*.5));                      // which way this panel faces
  float half_=r.x/n, up=half_*.75/r.y;                  // a run of one panel rises three quarters of it
  vec2 u=v; u.y+=(k-.5)*up*f; u.x+=(side-.5)*(fract(x)-.5)*.10*f/n*2.;
  vec3 c=pic(t,u,i,m);
  if(q>0.){float w=clamp(q*1.7-floor(x)/n*.7,0.,1.);if((side>.5?1.-fract(x):fract(x))<w*1.001)c=pic(t2,u,i2,m2);} // the next picture comes in panel by panel
  float sh=mix(1.,side>.5?1.10-.12*fract(x):.52+.26*fract(x),min(1.,f)*.92);
  gl_FragColor=vec4(c*sh,1.);}`
export class Pleat {
  constructor(canvas, { n = 4, focus = [0, 0] } = {}) {
    canvas.lumAt = (x, y, r) => this.lumAt(x, y, r); this.c = canvas; this.n = n; this.focus = focus; this.fold = 0; this.q = 0; this.zoom = 1; this.tex = new Map(); this.dirty = true
    const g = (this.g = !has3d() ? null : canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }))
    if (!g) return
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o }
    const p = (this.p = g.createProgram()); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0)
    this.u = Object.fromEntries(['r', 'i', 'f', 'n', 'z', 'm', 'i2', 'm2', 'q', 't2'].map((k) => [k, g.getUniformLocation(p, k)]))
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas); this.size()
  }
  size() { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(this.c.clientWidth * d), h = Math.round(this.c.clientHeight * d); if (!w || !h || (this.c.width === w && this.c.height === h)) return; this.c.width = w; this.c.height = h; this.g?.viewport(0, 0, w, h); this.dirty = true; this.draw() }
  load(url) {
    if (!this.tex.has(url)) this.tex.set(url, new Promise((res) => {
      const im = new Image(); im.onerror = () => res(null)
      im.onload = () => { if (this.dead) return res(null); if (!this.g) return res({ im, w: im.naturalWidth, h: im.naturalHeight }); const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); this.dirty = true; res({ t, im, w: im.naturalWidth, h: im.naturalHeight }) }
      im.src = url
    }))
    return this.tex.get(url)
  }
  show(url) { this.want = url; this.c.style.backgroundImage = `url(${url})`; return this.load(url).then((t) => { if (t && this.want === url) { this.cur = t; this.dirty = true; this.draw() } }) }
  /** A film on the folding sheet: the first frame shows at once, the film takes over when it can play and rests while it is out of view. */
  film(src) {
    const v = (this.v = document.createElement('video')), g = this.g; Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.src = src
    v.addEventListener('playing', () => { if (this.dead || this.roll) return; if (!g) { v.className = 'plain'; this.c.after(v); this.roll = {}; return } const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x); this.roll = { t, im: this.cur?.im, w: v.videoWidth, h: v.videoHeight } })
    this.io = new IntersectionObserver(([e]) => { this.on = e.isIntersecting; e.isIntersecting ? v.play().catch(() => {}) : v.pause() }, { rootMargin: '10% 0px' }); this.io.observe(this.c)
  }
  /** Turn to another picture: panel by panel while `q` runs from 0 to 1, then done() makes it the one that stays. */
  async next(url, focus) { const t = await this.load(url); if (t) this.to = { t, focus }; return !!t }
  done() { if (!this.to) return; this.cur = this.to.t; this.focus = this.to.focus; this.to = null; this.q = 0; this.dirty = true }
  set(f) { if (Math.abs(f - this.fold) < 0.0008) return; this.fold = f; this.dirty = true }
  draw() {
    const g = this.g; if (!g) { this.c.style.backgroundPosition = `${50 + this.focus[0] * 50}% 50%`; if (this.v) this.v.style.objectPosition = this.c.style.backgroundPosition; return } if (this.roll && this.on && this.v.readyState >= 2 && this.v.currentTime !== this.vt) { this.vt = this.v.currentTime; g.bindTexture(g.TEXTURE_2D, this.roll.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, this.v); this.cur = this.roll; this.dirty = true }
    if (!g || !this.cur || !this.dirty || !this.c.width) return; this.dirty = false
    g.bindTexture(g.TEXTURE_2D, this.cur.t); g.uniform2f(this.u.r, this.c.width, this.c.height); g.uniform2f(this.u.i, this.cur.w, this.cur.h); g.uniform1f(this.u.f, this.fold); g.uniform1f(this.u.n, this.n); g.uniform1f(this.u.z, this.zoom); g.uniform2f(this.u.m, this.focus[0], this.focus[1]); if (this.to) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.to.t.t); g.activeTexture(g.TEXTURE0); g.uniform1i(this.u.t2, 1); g.uniform2f(this.u.i2, this.to.t.w, this.to.t.h); g.uniform2f(this.u.m2, this.to.focus[0], this.to.focus[1]) } g.uniform1f(this.u.q, this.to ? this.q : 0); g.drawArrays(g.TRIANGLES, 0, 3)
  }
  // the same sums as the shader, for the header to read what is under it
  lumAt(px, py, r) {
    if (!this.cur) return null
    const f = this.fold, n = this.n, fr = (v) => v - Math.floor(v), vx = px / r.width, x = vx * n, k = Math.abs(fr(x / 2) * 2 - 1), side = fr(x / 2) >= 0.5
    let u = vx + ((side ? 1 : 0) - 0.5) * (fr(x) - 0.5) * 0.2 * f / n, v = 1 - py / r.height + (k - 0.5) * ((r.width / n) * 0.75 / r.height) * f
    const a = r.width / r.height, b = this.cur.w / this.cur.h, z = (1 - 0.22 * Math.min(1, f)) / this.zoom, sx = (a > b ? 1 : a / b) * z, sy = (a > b ? b / a : 1) * z
    u = (u - 0.5) * sx + 0.5 + this.focus[0] * (1 - sx) / 2; v = (v - 0.5) * sy + 0.5 + this.focus[1] * (1 - sy) / 2
    return pictureLum(this.cur.im, u, 1 - v)
  }
  destroy() { this.dead = true; this.io?.disconnect(); if (this.v) { this.v.pause(); this.v.removeAttribute('src'); this.v.load() } this.ro?.disconnect(); this.g?.getExtension('WEBGL_lose_context')?.loseContext() }
}
