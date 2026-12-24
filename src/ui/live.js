// Starts a live 3D scene when it comes near, runs it only while it is on screen, and cleans it up.
import gsap from 'gsap'
import { reduced } from './fx.js'
export function live(canvas, make, { onReady, margin = '120% 0px' } = {}) {
  let sc = null, seen = false, dead = false, started = false; const red = reduced()
  const start = async () => { if (started) return; started = true; try { sc = await make(); if (dead) return sc.destroy(); onReady?.(sc); sc.tick(0.016, true); canvas.classList.add('is-live') } catch (e) { sc = null; console.warn('3D scene:', e); canvas.classList.add('is-off') } }
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); start() } }, { rootMargin: margin }); near.observe(canvas)
  const vis = new IntersectionObserver(([e]) => { seen = e.isIntersecting }); vis.observe(canvas)
  const tick = (t, ms) => { if (sc && seen) sc.tick(ms / 1000, red) }; gsap.ticker.add(tick)
  return { get scene() { return sc }, destroy() { dead = true; near.disconnect(); vis.disconnect(); gsap.ticker.remove(tick); sc?.destroy() } }
}
