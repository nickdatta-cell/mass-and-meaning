import { pictureLum } from './ink.js'
// Plays a rendered film from single frames, so scrolling or the pointer can hold any moment of it.
const cache = new Map()
const load = (url, high) => {
  if (!cache.has(url)) cache.set(url, new Promise((res) => {
    const im = new Image(); im.decoding = 'async'; if (high) im.fetchPriority = 'high'
    im.onload = () => (im.decode ? im.decode().then(() => res(im), () => res(im)) : res(im)); im.onerror = () => res(null); im.src = url
  }))
  return cache.get(url)
}
// first, last, middle, then the gaps: a coarse version is ready long before every frame is
const order = (n) => { const o = [0, n - 1], seen = new Set(o); for (let s = n / 2; s >= 0.5; s /= 2) for (let i = 0; i < n; i += s) { const k = Math.round(i); if (k < n && !seen.has(k)) { seen.add(k); o.push(k) } } return o }

export class Film {
  constructor(canvas, { src, n, fit = 'cover', focus = [0.5, 0.5], scale = 1, after = null, feather = 0 }) {
    Object.assign(this, { canvas, src, n, fit, focus, scale, after, feather, f: 0, drawn: -1, frames: [], W: 0, H: 0 })
    canvas.lumAt = (x, y) => { const p = this.pick?.(x, y); if (p !== undefined) return p; const b = this.box, u = (x - b.x) / b.w, v = (y - b.y) / b.h; return this.drawn < 0 || u < 0.08 || v < 0.08 || u > 1 || v > 0.95 ? null : pictureLum(this.frames[this.drawn], u, v) }
    this.ctx = canvas.getContext('2d'); this.box = { x: 0, y: 0, w: 1, h: 1 }
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas); this.size()
  }
  first() { return this.get(0, true) }
  get(i, high) { return load(this.src(i), high).then((im) => { if (im && !this.dead) { this.frames[i] = im; if (this.drawn < 0 || Math.abs(i - this.f) <= Math.abs(this.drawn - this.f)) this.draw() } return im }) }
  async all(lanes = 5) {
    if (this.started) return this.started
    const q = order(this.n)
    return (this.started = Promise.all(Array.from({ length: lanes }, async () => { while (q.length && !this.dead) await this.get(q.shift()) })))
  }
  size() {
    const c = this.canvas, d = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight
    if (!W || !H || (W === this.W && H === this.H)) return
    this.W = W; this.H = H; c.width = Math.round(W * d); c.height = Math.round(H * d); this.d = d; this.draw()
  }
  set(f) { f = Math.max(0, Math.min(this.n - 1, f)); if (Math.round(f) === Math.round(this.f) && this.drawn >= 0 && !this.after) return; this.f = f; this.draw() }
  progress(p) { this.set(p * (this.n - 1)) }
  draw() {
    const { ctx, W, H, d } = this; if (!W) return
    const t = Math.round(this.f); let k = -1
    for (let r = 0; r < this.n; r++) { if (this.frames[t - r]) { k = t - r; break } if (this.frames[t + r]) { k = t + r; break } }
    const im = this.frames[k]; if (!im) return
    this.drawn = k
    const s = (this.fit === 'cover' ? Math.max : Math.min)(W / im.naturalWidth, H / im.naturalHeight) * (typeof this.scale === 'function' ? this.scale(W, H) : this.scale)
    const w = im.naturalWidth * s, h = im.naturalHeight * s, [x, y] = typeof this.focus === 'function' ? this.focus(W, H, w, h) : [(W - w) * this.focus[0], (H - h) * this.focus[1]]
    this.box = { x, y, w, h }
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = 1
    if (this.after?.(ctx, this) === false) return
    ctx.drawImage(im, x, y, w, h)
    if (!this.feather) return
    // shadows run past the frame: fade its edges so the ground looks endless
    const e = this.feather; ctx.globalCompositeOperation = 'destination-in'
    for (const [x1, y1] of this.leftOnly ? [[w, 0]] : [[w, 0], [0, h]]) { const g = ctx.createLinearGradient(x, y, x + x1, y + y1); g.addColorStop(0, 'transparent'); g.addColorStop(e, '#000'); if (!this.leftOnly) { g.addColorStop(1 - e, '#000'); g.addColorStop(1, 'transparent') }; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
    ctx.globalCompositeOperation = 'source-over'
  }
  destroy() { this.dead = true; this.ro.disconnect() }
}
const two = (i) => String(i).padStart(2, '0')
const phone = () => typeof innerWidth !== 'undefined' && innerWidth < 760
export const heroFilm = (c, o = {}) => { const m = phone(); return new Film(c, { src: (i) => (m ? `/film/hero-m/${two(i)}.webp` : `/film/hero/${two(i)}.webp`), n: m ? 48 : 96, ...o }) }
