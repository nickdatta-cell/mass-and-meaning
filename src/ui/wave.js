import gsap from 'gsap'

/** A loose line that settles into the fold. getNoise() returns 0..1. Returns a stop function. */
export function miniWave(cv, getNoise, { ink = '#FFFFFF', hot = '#FF501E', n = 260, half = 0 } = {}) {
  const ctx = cv.getContext('2d')
  const dpr = Math.min(devicePixelRatio || 1, 2)
  let W = 0, H = 0
  const rs = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
  rs(); addEventListener('resize', rs)
  const ys = new Float32Array(n), vs = new Float32Array(n)
  const tick = () => {
    const loose = getNoise()
    ctx.clearRect(0, 0, W, H)
    const amp = loose * H * 0.24, hw = half || Math.min(H * 0.9, 120), r = hw * 0.75
    for (let i = 0; i < n; i++) {
      vs[i] += -ys[i] * 0.08 + (Math.random() - 0.5) * amp * 0.55
      vs[i] *= 0.8; ys[i] += vs[i]; ys[i] = Math.max(-H * 0.32, Math.min(H * 0.32, ys[i]))
    }
    const y = (x, i) => { const p = (x / hw) % 2, t = p < 1 ? p : 2 - p; return H / 2 + (0.5 - t) * r * (1 - loose) + ys[i] }
    ctx.beginPath()
    if (loose < 0.03) {                       // settled: draw the true corners
      for (let k = -1; k * hw <= W + hw; k++) { const yy = H / 2 + (Math.abs(k) % 2 ? -0.5 : 0.5) * r; k === -1 ? ctx.moveTo(-hw, yy) : ctx.lineTo(k * hw, yy) }
    } else for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * W; i ? ctx.lineTo(x, y(x, i)) : ctx.moveTo(x, y(x, i)) }
    ctx.lineJoin = 'miter'; ctx.lineWidth = 1.8 + (1 - loose) * (r * 0.32); ctx.strokeStyle = loose < 0.18 ? hot : ink
    ctx.stroke()
  }
  gsap.ticker.add(tick)
  return () => { gsap.ticker.remove(tick); removeEventListener('resize', rs) }
}
