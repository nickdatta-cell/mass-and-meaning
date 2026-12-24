import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { symbol, lockup } from './marks.js'
import { folds } from './folds.js'
import { work } from '../data/content.js'

// The mark holds still in the middle while everything behind it changes.
// Scrolling pulls back until the film is one tile among the pieces it was made from.

// Everything drawn around the mark uses the mark's own units: 128 x 112, centered on 64,56.
const zig = (x0, x1, y) => { let d = '', up = Math.round(x0 / 32) % 2 !== 0; const a = []
  for (let x = x0; x <= x1; x += 32) { a.push([x, up ? y - 24 : y]); up = !up }
  d = 'M' + a.map((p) => p.join(' ')).join('L') + 'L' + a.reverse().map((p) => `${p[0]} ${p[1] + 24}`).join('L') + 'Z'
  return d }
const field = () => { let d = ''; for (let y = 24 - 32 * 18; y < 112 + 32 * 18; y += 32) d += zig(-896, 1024, y); return d }
const box = 'viewBox="-704 -448 1536 1008"'

const plan = () => {
  const v = [0, 32, 64, 96, 128].map((x) => `M${x} -448V560`).join(''), h = [0, 24, 48, 56, 80, 88, 112].map((y) => `M-704 ${y}H832`).join('')
  // 3 up for 4 across, run out past the mark in both directions
  const s = [0, 48, 64, 112].map((y) => `M-704 ${y + 24 + 528}L832 ${y + 24 - 624}M-704 ${y - 528}L832 ${y + 624}`).join('')
  return `<svg class="rl__svg" ${box} aria-hidden="true"><g fill="none" stroke="#5d5d57" stroke-width=".5" vector-effect="non-scaling-stroke"><path pathLength="1" class="dr" d="${v}"/><path pathLength="1" class="dr" d="${h}"/><path pathLength="1" class="dr dr--e" stroke="#FF501E" d="${s}"/></g>
  <g class="rl__dim" fill="#fff" font-size="9.5"><text x="-50" y="14">24</text><text x="-50" y="56">8</text><text x="8" y="-14">32</text><text x="74" y="-14">32</text><text x="142" y="39">3 up, 4 across</text><text x="142" y="103">fold : gap  3 : 1</text></g></svg>`
}
const LEFT = ['Satellite', 'Engine', 'Radar', 'Bank card', 'Film', 'Trade show', 'Drone', 'App', 'Campaign', 'Manual', 'Launch']
const RIGHT = ['look closer', 'on the stand', 'in one page', 'that works', 'in six seconds', 'people keep', 'from above', 'in the hand', 'on a wall', 'worth reading', 'on the day']
const words = (a, c) => `<ul class="rl__col ${c}">${a.concat(a, a).map((w) => `<li>${w}</li>`).join('')}</ul>`

const SCENES = [
  { n: 'Pattern', bg: 'e', mark: '#fff', h: () => `<svg class="rl__svg rl__field" ${box} aria-hidden="true"><path fill="#121211" d="${field()}"/></svg>` },
  { n: 'Construction', bg: 'i', mark: '#fff', h: plan },
  { n: 'Words', bg: 'a', mark: '#FF501E', h: () => `<div class="rl__words">${words(LEFT, 'l')}${words(RIGHT, 'r')}</div>` },
  { n: 'Photograph, generated', bg: 'i', mark: '#fff', h: () => '<img class="rl__img" src="/img/study-concrete.webp" alt="" loading="lazy" style="object-position:62% 50%">' },
  { n: 'Points', bg: 'i', mark: '#FF501E', h: () => '<canvas class="rl__pts"></canvas>' },
  { n: 'Sizes', bg: 'w', mark: '#121211', h: () => `<div class="rl__sizes">${[16, 32, 64, 0, 256, 512].map((s) => s ? `<span style="--s:${s}">${symbol}<i>${s}</i></span>` : '<b><i>128</i></b>').join('')}</div>` },
  { n: 'Wide', bg: 'e', mark: '#fff', h: () => '<div class="rl__wide"><p>Mass&nbsp;Mass&nbsp;Mass&nbsp;Mass</p><p>Meaning&nbsp;Meaning&nbsp;Meaning</p></div>' },
  { n: 'Screen', bg: 'a', mark: '#fff', h: () => `<div class="rl__phone"><i class="cam"></i><span class="t">16:32</span><div class="lk">${lockup}</div><span class="u">Giving weight to ideas.</span></div>` },
  { n: 'Portrait, generated', bg: 'i', mark: '#FF501E', h: () => '<img class="rl__img" src="/img/study-portrait.webp" alt="" loading="lazy" style="object-position:50% 40%">' },
  { n: 'Projects', bg: 'o', mark: '#fff', h: () => `<div class="rl__strip">${work.concat(work).map((w) => `<img src="${w.cover}" alt="" loading="lazy">`).join('')}</div>` },
]
const HOLD = 0.82

const WEIGHTS = [['Extraleicht', 200], ['Leicht', 300], ['Buch', 400], ['Kräftig', 500], ['Halbfett', 600], ['Dreiviertelfett', 700], ['Fett', 800], ['Extrafett', 900]]
const COLORS = [['Ember', '#FF501E', '#121211'], ['Ink', '#121211', '#fff'], ['Alloy', '#BDBEB8', '#121211'], ['White', '#FFFFFF', '#121211'], ['Oxide', '#3D1008', '#fff']]

export const reelHTML = () => /* html */ `
  <div data-theme="dark" id="film"><section class="rl" id="rl" aria-label="The Mass & Meaning identity in use">
    <div class="rl__stage">
      <div class="tile tl-photo" data-from="l"><img src="/img/study-concrete.webp" alt="" loading="lazy">${symbol}<span class="cap">Generated study</span></div>
      <div class="tile tl-ratio" data-from="l"><b>3:4</b><span class="cap">Every diagonal rises 3 for a run of 4</span></div>
      <div class="tile tl-plan" data-from="t"><svg viewBox="-60 -28 248 168" aria-hidden="true"><g fill="none" stroke="#121211" stroke-width=".7"><path pathLength="1" class="dr" d="M0 -28V140M32 -28V140M64 -28V140M96 -28V140M128 -28V140M-60 0H188M-60 24H188M-60 48H188M-60 80H188M-60 112H188"/><path pathLength="1" class="dr" stroke="#FF501E" stroke-width="1.6" d="M0 24L32 0L64 24L96 0L128 24L128 48L96 24L64 48L32 24L0 48ZM0 56L32 32L64 56L96 32L128 56L128 80L96 56L64 80L32 56L0 80ZM0 88L32 64L64 88L96 64L128 88L128 112L96 88L64 112L32 88L0 112Z"/></g></svg><span class="cap">Symbol</span></div>
      <div class="tile tl-colors" data-from="t">${COLORS.map((c) => `<span style="background:${c[1]};color:${c[2]}"><i>${c[0]}</i><i>${c[1]}</i></span>`).join('')}</div>
      <div class="tile tl-type" data-from="r"><ul>${WEIGHTS.map((w) => `<li style="font-weight:${w[1]}">${w[0]}</li>`).join('')}</ul><span class="cap">Söhne</span></div>
      <div class="tile tl-face" data-from="r"><img src="/img/study-portrait.webp" alt="" loading="lazy"><span class="cap">Generated study</span></div>
      <div class="tile tl-line" data-from="b"><h2>Hold one detail still. Change everything around it.</h2></div>
      <div class="tile tl-folds" data-from="b">${folds({ w: 1280, h: 480, half: 160, fill: '#121211' })}</div>
      <div class="rl__slot" aria-hidden="true"></div>
      <div class="rl__win" aria-hidden="true"><div class="rl__cam">
        ${SCENES.map((s, i) => `<div class="sc sc--${s.bg}${i ? '' : ' is-on'}" data-n="${i}">${s.h()}</div>`).join('')}
        <div class="rl__mark">${symbol}</div>
      </div></div>
      <div class="rl__ui"><span class="mono" id="rlName" aria-hidden="true">01 ${SCENES[0].n}</span><button type="button" class="mono" id="rlBtn">Pause</button></div>
    </div>
  </section></div>`

export function mountReel(root, { reduced }) {
  const $ = (q) => root.querySelector(q), sec = $('#rl'), stage = $('.rl__stage'), win = $('.rl__win'), cam = $('.rl__cam'), slot = $('.rl__slot')
  const scs = [...root.querySelectorAll('.sc')], mark = $('.rl__mark'), name = $('#rlName'), btn = $('#rlBtn')
  const tiles = [...root.querySelectorAll('.tile')], html = document.documentElement
  const L = $('.rl__col.l'), R = $('.rl__col.r'), pts = $('.rl__pts'), px = pts.getContext('2d')
  let held = reduced, live = false, t = 0, cur = 0, p = 0, W = 1, H = 1, s = { x: 0, y: 0, w: 1, h: 1 }
  let li = [], ri = [], rowH = 1

  const measure = () => {
    W = stage.offsetWidth; H = stage.offsetHeight
    s = { x: slot.offsetLeft, y: slot.offsetTop, w: slot.offsetWidth, h: slot.offsetHeight }
    li = [...L.children]; ri = [...R.children]; rowH = li[0]?.offsetHeight || 1
    const d = Math.min(devicePixelRatio || 1, 1.5); pts.width = W * d; pts.height = H * d; px.setTransform(d, 0, 0, d, 0, 0)
    place(p); draw()
  }
  // the window closes from the full screen to its slot, and pushes the tiles in as it goes
  const place = (q) => {
    p = q
    const e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2
    const l = s.x * e, tp = s.y * e, r = (W - s.x - s.w) * e, b = (H - s.y - s.h) * e
    win.style.clipPath = `inset(${tp}px ${r}px ${b}px ${l}px)`
    const k = 1 + (Math.max(s.w / W, s.h / H) - 1) * e
    cam.style.transform = `translate(${(s.x + s.w / 2 - W / 2) * e}px,${(s.y + s.h / 2 - H / 2) * e}px) scale(${k})`
    const off = { l: `translateX(${l - s.x}px)`, r: `translateX(${W - r - s.x - s.w}px)`, t: `translateY(${tp - s.y}px)`, b: `translateY(${H - b - s.y - s.h}px)` }
    tiles.forEach((x) => { x.style.transform = off[W <= 820 ? (x.offsetTop < s.y ? 't' : 'b') : x.dataset.from] })
    sec.classList.toggle('is-open', q > 0.55)
  }
  const show = (i) => {
    if (i === cur) return
    scs[cur].classList.remove('is-on'); scs[i].classList.add('is-on'); cur = i
    mark.style.color = SCENES[i].mark; name.textContent = String(i + 1).padStart(2, '0') + ' ' + SCENES[i].n
  }
  const column = (ul, items, n, pos) => {
    const y = -(((pos % n) + n) % n + n) * rowH
    ul.style.transform = `translateY(${y - rowH / 2}px)`
    items.forEach((el, i) => { const d = Math.abs(i * rowH + y) / rowH; if (d < 9) { el.style.fontWeight = d < 0.5 ? 900 : d < 1.5 ? 400 : 200; el.style.opacity = d < 0.5 ? 1 : d < 1.5 ? 0.8 : 0.5 } })
  }
  const points = (a) => {
    px.clearRect(0, 0, W, H); px.fillStyle = '#fff'
    const u = Math.max(W, H) / 19, ry = -0.7 + a * 0.9, rx = 0.95 - a * 0.25, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx)
    const nx = W < 700 ? 72 : 128, ny = W < 700 ? 34 : 40, flat = Math.min(1, a * 1.6)
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
      const x = (i / nx - 0.5) * 20, y = (j / ny - 0.5) * 14
      const f = Math.abs((((x / 4) % 1) + 1) % 1 * 2 - 1)               // a sheet folding along the brand's own slope
      const z = (f - 0.5) * 3 * flat
      const X = x * cy + z * sy, Z = -x * sy + z * cy, Y = y * cx - Z * sx, D = y * sx + Z * cx, m = 16 / (16 + D)
      const q = Math.max(1, 3.1 * m * (0.45 + f * 0.75)); px.globalAlpha = Math.min(1, 0.25 + f * 0.75)
      px.fillRect(W / 2 + X * u * m, H / 2 + Y * u * m, q, q)
    }
    px.globalAlpha = 1
  }
  const draw = () => {
    const i = Math.floor(t / HOLD) % SCENES.length, k = (t % HOLD) / HOLD; show(i)
    scs[i].style.setProperty('--k', k.toFixed(4)); scs[i].style.setProperty('--e', (1 - Math.pow(1 - k, 4)).toFixed(4))
    if (i === 2) { const e = 1 - Math.pow(1 - k, 3); column(L, li, LEFT.length, e * 4); column(R, ri, RIGHT.length, 8 - e * 4) }
    if (i === 4) points(k)
  }
  const tick = (_, dt) => { if (live && !held) { t += Math.min(dt, 60) / 1000; draw() } }
  gsap.ticker.add(tick)

  const lab = () => { btn.textContent = held ? 'Play' : 'Pause' }; lab()
  btn.addEventListener('click', () => { held = !held; lab() })
  mark.style.color = SCENES[0].mark
  if (reduced) { sec.classList.add('is-still'); p = 1; t = HOLD * 1.9 }
  measure(); document.fonts?.ready.then(measure)
  addEventListener('resize', measure)
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: (x) => { live = x.isActive } })
  ScrollTrigger.create({ trigger: sec, start: 'top 90px', end: 'bottom 90px', onToggle: (x) => html.classList.toggle('on-reel', x.isActive) })
  if (!reduced) ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.5,
    onUpdate: (x) => place(Math.min(1, Math.max(0, (x.progress - 0.34) / 0.5))),
  })
  return () => { gsap.ticker.remove(tick); removeEventListener('resize', measure); html.classList.remove('on-reel') }
}
