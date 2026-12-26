// The quiet gray devices (python3 render/devices.py): soft shadow baked into every corner. node tools/3d/clay.mjs <folder with glb> <name ...>  ->  public/things/c-<name>.glb
import fs from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { weld, simplifyPrimitive, prune, dedup, meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'
import { BufferGeometry, BufferAttribute, Ray, Vector3, DoubleSide } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), [dir, ...names] = process.argv.slice(2).filter((a) => a !== '--light'), LIGHT = process.argv.includes('--light'), RAYS = 64 // --light: small copies for the pile on the homepage, public/things/l-<name>.glb
const dirs = Array.from({ length: RAYS }, (_, i) => { const u = (i + 0.5) / RAYS, a = i * 2.39996, r = Math.sqrt(u); return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)] })
for (const n of names) {
  const d = await io.read(`${dir}/d-${n}.glb`), prims = d.getRoot().listMeshes().flatMap((m) => m.listPrimitives()), buf = d.getRoot().listBuffers()[0]
  const CAP = LIGHT ? 9000 : n === 'line' ? 90000 : 42000; await d.transform(weld()); const all = prims.reduce((t, p) => t + p.getIndices().getCount() / 3, 0)
  for (const p of prims) if ((LIGHT || p.getMaterial()?.getName() !== 'glass') && all > CAP) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: CAP / all, error: LIGHT ? 0.006 : n === 'line' ? 0.0003 : 0.0008 }) // glass keeps every point, or its reflections break
  let lo = [9, 9, 9], hi = [-9, -9, -9]; const S = prims.map((p) => { const P = [...p.getAttribute('POSITION').getArray()], N = [...p.getAttribute('NORMAL').getArray()]; let I = [...p.getIndices().getArray()]; P.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v) }); return { p, P, N, I } })
  const size = Math.hypot(...hi.map((v, i) => v - lo[i])), L = size * (LIGHT ? 0.14 : ({ fries: 0.09, menu: 0.07, shop: 0.06, machine: 0.03, line: 0.011 })[n] ? ({ fries: 0.09, menu: 0.07, shop: 0.06, machine: 0.03, line: 0.011 })[n] : 0.04)
  // long edges are cut in half, so a shadow has somewhere to end
  for (const s of S) for (let pass = 0; pass < 6; pass++) {
    const mid = new Map(), out = [], cut = (a, b) => { const l = Math.hypot(s.P[a * 3] - s.P[b * 3], s.P[a * 3 + 1] - s.P[b * 3 + 1], s.P[a * 3 + 2] - s.P[b * 3 + 2]); if (l < L) return -1; const k = a < b ? `${a}_${b}` : `${b}_${a}`; if (!mid.has(k)) { const q = s.P.length / 3, m = [0, 1, 2].map((i) => s.N[a * 3 + i] + s.N[b * 3 + i]), h = Math.hypot(...m) || 1; for (let i = 0; i < 3; i++) { s.P.push((s.P[a * 3 + i] + s.P[b * 3 + i]) / 2); s.N.push(m[i] / h) } mid.set(k, q) } return mid.get(k) }
    for (let f = 0; f < s.I.length; f += 3) { const [a, b, c] = [s.I[f], s.I[f + 1], s.I[f + 2]], x = cut(a, b), y = cut(b, c), z = cut(c, a), k = (x >= 0) + (y >= 0) + (z >= 0)
      if (!k) out.push(a, b, c); else if (k === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z)
      else { let v = [a, b, c], e = [x, y, z]; const turn = () => { v = [v[1], v[2], v[0]]; e = [e[1], e[2], e[0]] }; if (k === 1) { while (e[0] < 0) turn(); out.push(v[0], e[0], v[2], e[0], v[1], v[2]) } else { while (e[2] >= 0) turn(); out.push(v[0], e[0], v[2], e[0], e[1], v[2], e[0], v[1], e[1]) } } }
    s.I = out; if (!mid.size) break
  }
  const pos = [], idx = []; for (const s of S) { const o = pos.length / 3; for (const v of s.P) pos.push(v); for (const i of s.I) idx.push(i + o) }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(new BufferAttribute(new Uint32Array(idx), 1)); const bvh = new MeshBVH(g), ray = new Ray(), o = new Vector3(), q = new Vector3(), far = size * (n === 'machine' ? 0.045 : n === 'line' ? 0.03 : 0.22), seen = new Map()
  let tris = 0; for (const s of S) {
    const C = new Uint8Array(s.P.length / 3 * 4)
    for (let i = 0; i < s.P.length / 3; i++) {
      const P = s.P.slice(i * 3, i * 3 + 3), N = s.N.slice(i * 3, i * 3 + 3), key = P.concat(N).map((v) => Math.round(v * 2000)).join(); let ao = seen.get(key)
      if (ao === undefined) { const [x, y, z] = N, t = Math.abs(y) < 0.9 ? [z, 0, -x] : [0, -z, y], h = Math.hypot(...t) || 1, T = t.map((v) => v / h), B = [y * T[2] - z * T[1], z * T[0] - x * T[2], x * T[1] - y * T[0]], e = size * 0.0012; let sum = 0; o.set(P[0] + x * e, P[1] + y * e, P[2] + z * e)
        for (const [a, b, c] of dirs) { q.set(T[0] * a + B[0] * b + x * c, T[1] * a + B[1] * b + y * c, T[2] * a + B[2] * b + z * c); ray.origin.copy(o); ray.direction.copy(q); const hit = bvh.raycastFirst(ray, DoubleSide); let dist = hit ? hit.distance : 1e9; if (q.y < -1e-3) dist = Math.min(dist, (o.y - lo[1]) / -q.y); sum += Math.min(1, dist / far) ** 0.6 } ao = sum / RAYS; seen.set(key, ao) }
      const v = Math.round(255 * Math.min(1, 0.24 + 0.82 * ao)); C.set([v, v, v, 255], i * 4) }
    s.p.setAttribute('POSITION', d.createAccessor().setType('VEC3').setArray(new Float32Array(s.P)).setBuffer(buf)); s.p.setAttribute('NORMAL', d.createAccessor().setType('VEC3').setArray(new Float32Array(s.N)).setBuffer(buf)); s.p.setAttribute('COLOR_0', d.createAccessor().setType('VEC4').setArray(C).setNormalized(true).setBuffer(buf)); s.p.setIndices(d.createAccessor().setType('SCALAR').setArray(new Uint32Array(s.I)).setBuffer(buf)); tris += s.I.length / 3
  }
  const f = `public/things/${LIGHT ? 'l' : 'c'}-${n}.glb`; await d.transform(dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: LIGHT ? 'high' : 'medium' })); await io.write(f, d); console.log(n, tris, (fs.statSync(f).size / 1024 | 0) + ' KB')
}
