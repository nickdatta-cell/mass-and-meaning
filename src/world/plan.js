// The mark, read as a plan. Three folded walls stand one behind the other on open ground.
// From 35 degrees above they are exactly the logo; the two cuts between them are canyons you can walk through.
export const EL = 0.6109, H = 0.75 / Math.cos(EL), D = 1 / Math.sin(EL), A = 0.75 / Math.sin(EL), L = Math.hypot(1, A)
export const tri = (x) => { const u = ((x + 2) % 2 + 2) % 2; return u < 1 ? u : 2 - u }
export const wallZ = (b, x) => (b - 1) * D - A * tri(x)
export const panel = (b, p, back) => { const x0 = -2 + p, a = [x0, wallZ(b, x0)], c = [x0 + 1, wallZ(b, x0 + 1)], d = [(c[0] - a[0]) / L, (c[1] - a[1]) / L], s = back ? -1 : 1; let n = [-d[1] * s, d[0] * s]; if (Math.sign(n[1]) !== s) n = [-n[0], -n[1]]; return { a, c, m: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], n } }
const segs = []; for (let b = 0; b < 3; b++) for (let p = 0; p < 4; p++) { const q = panel(b, p); segs.push([q.a, q.c]) }
const hit = (o, d) => { let best = 99; for (const [a, c] of segs) { const ex = c[0] - a[0], ez = c[1] - a[1], k = d[0] * ez - d[1] * ex; if (Math.abs(k) < 1e-6) continue; const t = ((a[0] - o[0]) * ez - (a[1] - o[1]) * ex) / k, u = ((a[0] - o[0]) * d[1] - (a[1] - o[1]) * d[0]) / k; if (t > 0.03 && u >= -0.02 && u <= 1.02) best = Math.min(best, t) } return best }
/** The furthest good place to stand and look at a wall. */
export function stand(q, want) { let best = null; for (let i = -9; i <= 9; i++) { const t = i * 0.06, c = Math.cos(t), s = Math.sin(t), d = [q.n[0] * c - q.n[1] * s, q.n[0] * s + q.n[1] * c], r = Math.min(want, hit([q.m[0] + q.n[0] * 0.02, q.m[1] + q.n[1] * 0.02], d) - 0.2), v = r * c * c; if (!best || v > best.v) best = { v, p: [q.m[0] + d[0] * r, q.m[1] + d[1] * r] } } return best.p }
export const lane = (k, x) => (k - 0.5) * D - A * tri(x)      // middle of canyon 0 or 1
/** Where a point in the world sits on the mark (128 x 112). */
export const onMark = (x, y, z) => [64 + 32 * x, 80 + 32 * (z * Math.sin(EL) - y * Math.cos(EL))]
