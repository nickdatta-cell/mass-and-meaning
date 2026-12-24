// Everything is made in the browser: a crease is filtered noise, a landing is the ring of the material.
let ax = null, out = null, noise = null, crease = null, cg = null, cf = null
export function start() {
  if (ax) { ax.resume(); return } ax = new (window.AudioContext || window.webkitAudioContext)(); out = ax.createGain(); out.gain.value = 0.7; const l = ax.createDynamicsCompressor(); out.connect(l).connect(ax.destination)
  noise = ax.createBuffer(1, ax.sampleRate * 2, ax.sampleRate); const d = noise.getChannelData(0); let hold = 0; for (let i = 0; i < d.length; i++) { if (Math.random() < 0.012) hold = Math.random(); d[i] = (Math.random() * 2 - 1) * (0.25 + hold); hold *= 0.985 }
  crease = ax.createBufferSource(); crease.buffer = noise; crease.loop = true; cf = ax.createBiquadFilter(); cf.type = 'bandpass'; cg = ax.createGain(); cg.gain.value = 0; crease.connect(cf).connect(cg).connect(out); crease.start()
}
export const stop = () => ax?.suspend()
export function move(v, m) { if (!ax) return; const t = ax.currentTime; cf.frequency.setTargetAtTime(m.hiss + v * m.hiss * 0.5, t, 0.03); cf.Q.setTargetAtTime(m.q, t, 0.05); cg.gain.setTargetAtTime(Math.min(0.5, v * m.rub), t, 0.025) }
export function land(m, k) {
  if (!ax || ax.state !== 'running') return; const t = ax.currentTime
  m.ring.forEach(([f, a, d]) => { const o = ax.createOscillator(), g = ax.createGain(); o.frequency.value = f * (0.99 + Math.random() * 0.02); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * k, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d) })
  const s = ax.createBufferSource(), f = ax.createBiquadFilter(), g = ax.createGain(); s.buffer = noise; f.type = 'lowpass'; f.frequency.value = m.hiss; g.gain.setValueAtTime(0.5 * k, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + 0.1)
}
