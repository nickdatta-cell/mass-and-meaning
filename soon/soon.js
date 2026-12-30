// Coming soon. The logo machine builds itself, and the word "weight" gets heavier with every part that lands.
import './soon.css'
import { lockup } from '../src/ui/marks.js'
import { live } from '../src/ui/live.js'
import { reduced } from '../src/ui/fx.js'
document.documentElement.classList.toggle('reduce', matchMedia('(prefers-reduced-motion: reduce)').matches)
const $ = (q) => document.getElementById(q), cv = $('c'), w = $('w'), inp = $('i'), red = reduced(), phone = innerWidth <= 820
$('logo').innerHTML = lockup
const HI = ['Hello', 'Hallo', 'Sawasdee'], LOADS = [0, 1, 2, 3, 4, 6, 7] // the same word in the three countries we work from
let step = red ? 7 : -1, typed = '', timers = [], sc = null
const later = (f, ms) => timers.push(setTimeout(f, ms))
const say = (t) => { const n = t.trim().length, L = t.toLowerCase(); sc?.set({ step, name: t.trim() || 'Hello', text: t.repeat(5).slice(0, 46), out: 'x'.repeat(n * 7), aud: 'x'.repeat(n * 2), need: Array.from({ length: 8 }, (_, i) => [...L].some((c) => c.charCodeAt(0) % 8 === i)), have: Array.from({ length: 6 }, (_, i) => n > i), budget: n ? Math.min(4, n >> 1) : -1, timing: n > 7 ? 0 : n > 5 ? 1 : n > 3 ? 2 : n > 1 ? 3 : -1 }) }
const heavy = () => { const n = ['b0', 'b1', 'm0', 'm1', 't0', 't1', 'pole'].filter((k) => sc.parts[k].st === 2).length; w.style.fontWeight = 200 + n * 100 }
const land = (k) => { heavy(); if (!red) w.animate([{ transform: 'none' }, { transform: `scale(${1 + 0.03 * k},${1 - 0.13 * k})`, offset: 0.22 }, { transform: `scale(${1 - 0.01 * k},${1 + 0.035 * k})`, offset: 0.55 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }) }
// until someone types, it says hello by itself
let hi = 0; const greet = () => { if (typed || document.activeElement === inp) return later(greet, 4000); const t = HI[hi++ % HI.length]; [...t].forEach((_, i) => later(() => { if (!typed) say(t.slice(0, i + 1)) }, i * 130)); later(greet, 5200) }
const build = () => { timers.forEach(clearTimeout); timers = []; if (red) { step = 7; say(typed || 'Hello'); heavy(); return } step = -1; say(typed); LOADS.forEach((s, i) => later(() => { step = s; say(typed) }, 350 + i * 820)); later(() => { if (!typed) greet() }, 7200) }
live(cv, async () => {
  const { Machine } = await import('../src/three/machine.js')
  await Promise.all([200, 300, 400, 500, 600, 700, 800, 900].map((k) => document.fonts.load(`${k} 40px "Söhne"`))).catch(() => {})
  sc = await Machine.make(cv, { phone, onLand: land, right: !phone, cap: phone ? 12 : 24, spread: phone ? 0.8 : 0.74, shift: (W, H) => W <= 820 ? [0, -0.235, Math.min(0.92, H / W * 0.4)] : [Math.min(0.225, 0.12 + W / H * 0.06), -0.005, 0.8] }); return sc
}, { still: () => '/things/st-ct-7.webp', onReady: () => { if (red) sc.set({ step: 7 }); build(); setTimeout(heavy, 60) } })
setTimeout(() => { if (!sc) w.style.fontWeight = 900 }, 6000) // no 3D: the line still reads as it should
inp.addEventListener('input', () => { typed = inp.value; say(typed || 'Hello') })
$('f').addEventListener('submit', (e) => { e.preventDefault(); if (!inp.value.trim()) return inp.focus(); typed = inp.value; say(typed); sc?.thud(0.8); sc?.cheer(); if (phone) inp.blur() })
$('again').addEventListener('click', () => { if (!sc) return; w.style.fontWeight = 200; build() })
// drag to turn it, tap it to make everyone jump
let hold = null, far = 0
cv.addEventListener('pointerdown', (e) => { hold = e.clientX; far = 0 })
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') sc?.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); if (hold !== null) { far += Math.abs(e.clientX - hold); sc?.turn((e.clientX - hold) / innerWidth); hold = e.clientX } })
addEventListener('pointerup', () => { if (hold !== null && far < 6) sc?.thud(0.8); hold = null }); addEventListener('pointercancel', () => { hold = null })
