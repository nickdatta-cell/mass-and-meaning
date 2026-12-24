/** The symbol, extended sideways. Folds and gaps stay 3 to 1 at any scale. */
export function folds({ w = 1440, h = 300, half = 180, fill = '#FF501E', cls = 'folds' } = {}) {
  const u = half / 32, r = 24 * u, pitch = 32 * u
  let d = ''
  for (let y = 0; y < h; y += pitch) {
    const a = []; let up = false
    for (let x = 0; x <= w + half; x += half) { a.push([x, up ? y : y + r]); up = !up }
    d += 'M' + a.map((p) => p.join(' ')).join('L') + 'L' + a.reverse().map((p) => `${p[0]} ${p[1] + r}`).join('L') + 'Z'
  }
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" fill="${fill}" aria-hidden="true" preserveAspectRatio="xMidYMin slice"><path d="${d}"/></svg>`
}
/** clip-path polygon with a folded top and bottom edge, for covers that slide */
export function foldClip(el) {
  const w = el.offsetWidth || innerWidth, h = el.offsetHeight
  const half = Math.min(240, Math.max(64, innerWidth * 0.125)) , r = half * 0.75
  const n = Math.ceil(w / half) + 1, top = [], bot = []
  for (let i = 0; i <= n; i++) { top.push(`${i * half}px ${i % 2 ? 0 : r}px`); bot.unshift(`${i * half}px ${i % 2 ? h - r : h}px`) }
  el.style.clipPath = `polygon(${top.concat(bot).join(',')})`
}
