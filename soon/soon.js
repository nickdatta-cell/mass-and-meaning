// Coming soon: something big stands under a cloth. Pull it for a glimpse; let go and it falls back.
import './soon.css'
import { lockup } from '../src/ui/marks.js'
import { live } from '../src/ui/live.js'
import { reduced } from '../src/ui/fx.js'
document.documentElement.classList.toggle('reduce', matchMedia('(prefers-reduced-motion: reduce)').matches)
const $ = (q) => document.getElementById(q), cv = $('c'), red = reduced(); let sc = null
// only the name: the mark is what's under the cloth
$('logo').innerHTML = `<svg viewBox="136.68 0 937.4 117.01" aria-hidden="true">${lockup.match(/<path class="lg-ink"[^>]*>/)[0]}</svg>`
live(cv, async () => { const { Cloth } = await import('../src/three/cloth.js'); return (sc = await Cloth.make(cv, { phone: innerWidth / innerHeight < 0.9 })) }, { still: () => (innerWidth / innerHeight < 0.9 ? '/things/soon-p.webp' : '/things/soon-w.webp') })
let x = 0, y = 0, on = false, far = 0
cv.addEventListener('pointerdown', (e) => { if (red) return; on = true; far = 0; x = e.clientX; y = e.clientY; cv.setPointerCapture(e.pointerId); sc?.grab() })
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') sc?.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); if (!on) return; const s = Math.min(innerWidth, innerHeight) * 0.8; far += Math.hypot(e.clientX - x, e.clientY - y); sc?.drag((e.clientX - x) / s, (e.clientY - y) / s); x = e.clientX; y = e.clientY })
const drop = () => { if (!on) return; on = false; sc?.drop(); if (far < 8) sc?.lift() }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop)
if (red) $('lift').hidden = true; else $('lift').addEventListener('click', () => sc?.lift())
