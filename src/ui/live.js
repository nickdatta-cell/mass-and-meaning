// Starts a live 3D scene when it comes near, runs it only while it is on screen, and cleans it up.
import gsap from 'gsap'
import { reduced } from './fx.js'
import { need3d } from './gl.js'
/** `still(i)` gives the picture to show when 3D can't run; pose(i) says which one is wanted now. */
export function live(canvas, make, { onReady, still, margin = '120% 0px' } = {}) {
  let n = 0, off = false; const paint = () => { if (off && still) canvas.style.backgroundImage = `url(${still(n)})` }
  let sc = null, seen = false, dead = false, started = false; const red = reduced()
  const start = async () => { if (started) return; started = true; try { need3d(); sc = await make(); if (dead) return sc.destroy(); if (/[?&]dbg/.test(location.search)) (window.__live ||= []).push({ canvas, sc }); onReady?.(sc); sc.tick(0.016, true); canvas.classList.add('is-live') } catch (e) { sc = null; console.warn('3D scene:', e); off = true; canvas.classList.add('is-off'); paint() } }
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); start() } }, { rootMargin: margin }); near.observe(canvas)
  const vis = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); vis.observe(canvas)
  const tick = (t, ms) => { if (sc && seen) sc.tick(ms / 1000, red) }; gsap.ticker.add(tick)
  return { pose(i) { if (i !== n) { n = i; paint() } }, get scene() { return sc }, destroy() { dead = true; near.disconnect(); vis.disconnect(); gsap.ticker.remove(tick); sc?.destroy() } }
}
