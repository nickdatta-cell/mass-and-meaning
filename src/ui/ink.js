// The header reads what is really behind it. The logo and every link each pick white or ink, whichever stands out more.
import gsap from 'gsap'
let tc = null
const thumbs = new WeakMap(), S = 48
const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
// orange counts as a dark wall: we put white on it
export const lum = (r, g, b) => r > 170 && g < 130 && b < 90 && r > g * 1.7 ? 0.12 : 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
const colors = new Map()
const cssLum = (c) => { if (!tc) { const t = document.createElement('canvas'); t.width = t.height = 1; tc = t.getContext('2d', { willReadFrequently: true }) } if (!colors.has(c)) { tc.clearRect(0, 0, 1, 1); tc.fillStyle = 'rgba(0,0,0,0)'; tc.fillStyle = c; tc.fillRect(0, 0, 1, 1); const d = tc.getImageData(0, 0, 1, 1).data; colors.set(c, d[3] < 128 ? null : lum(d[0], d[1], d[2])) } return colors.get(c) }
/** A picture's brightness at u,v (0..1), from a small copy made once. */
export function pictureLum(im, u, v) {
  if (!im?.naturalWidth) return null
  let t = thumbs.get(im)
  if (!t || t.src !== im.currentSrc) { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, S, S); t = { src: im.currentSrc, d: x.getImageData(0, 0, S, S).data }; thumbs.set(im, t) }
  const at = (n) => Math.min(S - 1, Math.max(0, Math.floor(n * S))), i = (at(v) * S + at(u)) * 4
  return lum(t.d[i], t.d[i + 1], t.d[i + 2])
}
function behind(x, y) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (el.closest('.nav,.menu,.curtain,.loader,.skip,.up')) continue
    let l = null
    if (el.lumAt || el.tagName === 'IMG') {
      const r = el.getBoundingClientRect(), px = x - r.left, py = y - r.top
      if (el.lumAt) l = el.lumAt(px, py, r)
      else { const s = Math.max(r.width / el.naturalWidth, r.height / el.naturalHeight), w = el.naturalWidth * s, h = el.naturalHeight * s; const [ox, oy] = getComputedStyle(el).objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5)); l = pictureLum(el, (px + (w - r.width) * ox) / w, (py + (h - r.height) * (oy ?? 0.5)) / h) }
    } else if (el instanceof SVGGeometryElement) l = cssLum(getComputedStyle(el).fill)
    else l = cssLum(getComputedStyle(el).backgroundColor)
    if (l != null) return l
  }
  return 1
}
export function initInk() {
  const root = document.documentElement, logo = document.querySelector('.nav__logo'), items = [logo, ...document.querySelectorAll('.nav__links a,.nav__burger,.up')], CAP = Math.log(4.5)
  const look = () => {
    if (root.classList.contains('menu-open')) return
    for (const el of items) {
      const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0) continue
      const w = el === logo && root.classList.contains('scrolled') ? r.width * 0.108 : r.width
      let white = 0, ink = 0, lw = 9, li = 9 // the worst spot counts most: a link half over a dark wall has to read there too
      for (const fx of [0.06, 0.35, 0.65, 0.94]) for (const fy of [0.2, 0.8]) { let l = behind(r.left + w * fx, r.top + r.height * fy); if (l === 0.12 && el.classList.contains('up')) l = 0.8; const a = Math.min(CAP, Math.log(1.05 / (l + 0.05))), b = Math.min(CAP, Math.log((l + 0.05) / 0.0556)); white += a; ink += b; lw = Math.min(lw, a); li = Math.min(li, b) }
      white = white * 0.3 + lw * 5.6; ink = ink * 0.3 + li * 5.6
      const now = el.dataset.ink, d = (ink - white) / 8 + (now === 'dark' ? 0.1 : now ? -0.1 : 0), next = d > 0 ? 'dark' : 'light'
      if (next !== now) el.dataset.ink = next
    }
  }
  let n = 0; gsap.ticker.add(() => { if (n++ % 6 === 0) look() }); look()
}
