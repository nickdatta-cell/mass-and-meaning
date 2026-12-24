// The brand's own geometry: 3 up for 4 across, and a gap a third of a fold.
export function folds({ w = 1440, h = 270, half = 90, fill = '#FF501E', cls = '' } = {}) {
  const up = half * 0.75, step = up * 4 / 3; let d = ''
  for (let y = 0; y < h; y += step) {
    const a = []; for (let x = 0, i = 0; x <= w + half; x += half, i++) a.push([x, y + (i % 2 ? 0 : up)])
    d += 'M' + a.map((p) => p.join(' ')).join('L') + 'L' + a.reverse().map((p) => `${p[0]} ${p[1] + up}`).join('L') + 'Z'
  }
  return `<svg class="folds ${cls}" viewBox="0 0 ${w} ${h}" fill="${fill}" aria-hidden="true" preserveAspectRatio="xMidYMin slice"><path d="${d}"/></svg>`
}
/** clip-path with a folded top edge. `a` runs from 1 (full fold) to 0 (flat). */
export function edge(W, a, teeth = 4, bottom = false) {
  const half = W / (teeth * 2), up = half * 0.75 * a, p = []
  for (let i = 0; i <= teeth * 2; i++) p.push(`${(i * half).toFixed(1)}px ${(i % 2 ? 0 : up).toFixed(1)}px`)
  if (!bottom) return `polygon(${p.join(',')},100% 100%,0 100%)`
  for (let i = teeth * 2; i >= 0; i--) p.push(`${(i * half).toFixed(1)}px calc(100% - ${(i % 2 ? up : 0).toFixed(1)}px)`)
  return `polygon(${p.join(',')})`
}
