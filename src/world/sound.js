// Wind that rises with your speed, and a low thud when you arrive somewhere. Made in the browser, off until asked for.
let ax, out, wg, wf, buf
export function on() {
  if (ax) return ax.resume(); ax = new (window.AudioContext || window.webkitAudioContext)(); out = ax.createGain(); out.gain.value = 0.8; out.connect(ax.destination)
  buf = ax.createBuffer(1, ax.sampleRate * 4, ax.sampleRate); const d = buf.getChannelData(0); let a = 0; for (let i = 0; i < d.length; i++) { a = a * 0.985 + (Math.random() * 2 - 1) * 0.12; d[i] = a }
  const s = ax.createBufferSource(); s.buffer = buf; s.loop = true; wf = ax.createBiquadFilter(); wf.type = 'bandpass'; wf.Q.value = 1.4; wg = ax.createGain(); wg.gain.value = 0; s.connect(wf).connect(wg).connect(out); s.start()
  ;[41.2, 61.8, 82.6].forEach((f, i) => { const o = ax.createOscillator(), g = ax.createGain(), l = ax.createOscillator(), lg = ax.createGain(); o.frequency.value = f; g.gain.value = 0.05 / (i + 1); l.frequency.value = 0.05 + i * 0.03; lg.gain.value = 0.02; l.connect(lg).connect(g.gain); o.connect(g).connect(out); o.start(); l.start() })
}
export const off = () => ax?.suspend()
export const wind = (v) => { if (!ax) return; const t = ax.currentTime; wg.gain.setTargetAtTime(0.25 + Math.min(1.3, v * 1.6), t, 0.15); wf.frequency.setTargetAtTime(180 + Math.min(1, v) * 900, t, 0.2) }
export function thud(k = 1) { if (!ax || ax.state !== 'running') return; const t = ax.currentTime, o = ax.createOscillator(), g = ax.createGain(); o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7 * k, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1); o.connect(g).connect(out); o.start(t); o.stop(t + 1.2) }
