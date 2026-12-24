// A picture on a sheet that folds. `fold` 0 is flat, 1 is pleated on the brand's own slope: 3 up for 4 across.
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r,i;uniform float f,n,z;uniform vec2 m;
void main(){
  float x=v.x*n, k=abs(fract(x*.5)*2.-1.);             // 0..1..0 along each pair of panels
  float side=step(.5,fract(x*.5));                      // which way this panel faces
  float half_=r.x/n, up=half_*.75/r.y;                  // a run of one panel rises three quarters of it
  vec2 u=v; u.y+=(k-.5)*up*f; u.x+=(side-.5)*(fract(x)-.5)*.10*f/n*2.;
  float a=r.x/r.y,b=i.x/i.y; vec2 s=a>b?vec2(1.,b/a):vec2(a/b,1.);
  s*=mix(1.,.78,min(1.,f))/z; u=(u-.5)*s+.5+m*(1.-s)*.5; u.y=clamp(u.y,.001,.999);
  vec3 c=texture2D(t,vec2(u.x,1.-u.y)).rgb;
  float sh=mix(1.,side>.5?1.10-.12*fract(x):.52+.26*fract(x),min(1.,f)*.92);
  gl_FragColor=vec4(c*sh,1.);}`
export class Pleat {
  constructor(canvas, { n = 4, focus = [0, 0] } = {}) {
    this.c = canvas; this.n = n; this.focus = focus; this.fold = 0; this.zoom = 1; this.tex = new Map(); this.dirty = true
    const g = (this.g = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }))
    if (!g) return
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o }
    const p = (this.p = g.createProgram()); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p)
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0)
    this.u = Object.fromEntries(['r', 'i', 'f', 'n', 'z', 'm'].map((k) => [k, g.getUniformLocation(p, k)]))
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas); this.size()
  }
  size() { const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(this.c.clientWidth * d), h = Math.round(this.c.clientHeight * d); if (!w || !h || (this.c.width === w && this.c.height === h)) return; this.c.width = w; this.c.height = h; this.g?.viewport(0, 0, w, h); this.dirty = true; this.draw() }
  load(url) {
    if (!this.tex.has(url)) this.tex.set(url, new Promise((res) => {
      const im = new Image(); im.onerror = () => res(null)
      im.onload = () => { if (this.dead || !this.g) return res(null); const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); this.dirty = true; res({ t, w: im.naturalWidth, h: im.naturalHeight }) }
      im.src = url
    }))
    return this.tex.get(url)
  }
  show(url) { this.want = url; this.c.style.backgroundImage = `url(${url})`; return this.load(url).then((t) => { if (t && this.want === url) { this.cur = t; this.dirty = true; this.draw() } }) }
  set(f) { if (Math.abs(f - this.fold) < 0.0008) return; this.fold = f; this.dirty = true }
  draw() {
    const g = this.g; if (!g || !this.cur || !this.dirty || !this.c.width) return; this.dirty = false
    g.bindTexture(g.TEXTURE_2D, this.cur.t); g.uniform2f(this.u.r, this.c.width, this.c.height); g.uniform2f(this.u.i, this.cur.w, this.cur.h); g.uniform1f(this.u.f, this.fold); g.uniform1f(this.u.n, this.n); g.uniform1f(this.u.z, this.zoom); g.uniform2f(this.u.m, this.focus[0], this.focus[1]); g.drawArrays(g.TRIANGLES, 0, 3)
  }
  destroy() { this.dead = true; this.ro?.disconnect(); this.g?.getExtension('WEBGL_lose_context')?.loseContext() }
}
