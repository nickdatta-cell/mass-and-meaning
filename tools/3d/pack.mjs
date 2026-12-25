import { NodeIO, Document } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mergeDocuments, unpartition, weld, simplify, textureCompress, meshopt, prune, dedup, flatten } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'; import { getBounds } from '@gltf-transform/core'; import sharp from 'sharp'; import fs from 'fs'
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder })
// smooth where the surface is smooth, sharp where it folds: corners average with neighbours under 48 degrees
function normals(d) { const C = Math.cos(44 * Math.PI / 180), b = d.getRoot().listBuffers()[0]
  for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    const P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices(), n = I ? I.getCount() : P.getCount(), pos = new Float32Array(n * 3), uv = U && new Float32Array(n * 2), v = [0, 0, 0], u = [0, 0]
    for (let i = 0; i < n; i++) { const k = I ? I.getScalar(i) : i; P.getElement(k, v); pos.set(v, i * 3); if (U) { U.getElement(k, u); uv.set(u, i * 2) } }
    const F = new Float32Array(n), map = new Map(), key = (i) => `${Math.round(pos[i * 3] * 2e4)},${Math.round(pos[i * 3 + 1] * 2e4)},${Math.round(pos[i * 3 + 2] * 2e4)}`, ks = []
    for (let f = 0; f < n; f += 3) { const a = f * 3, e1 = [pos[a + 3] - pos[a], pos[a + 4] - pos[a + 1], pos[a + 5] - pos[a + 2]], e2 = [pos[a + 6] - pos[a], pos[a + 7] - pos[a + 1], pos[a + 8] - pos[a + 2]]; F[f] = e1[1] * e2[2] - e1[2] * e2[1]; F[f + 1] = e1[2] * e2[0] - e1[0] * e2[2]; F[f + 2] = e1[0] * e2[1] - e1[1] * e2[0]; for (let c = 0; c < 3; c++) { const k = key(f + c); ks.push(k); map.has(k) ? map.get(k).push(f) : map.set(k, [f]) } }
    const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = i - i % 3, l = Math.hypot(F[f], F[f + 1], F[f + 2]) || 1; let x = 0, y = 0, z = 0; for (const g of map.get(ks[i])) { const q = Math.hypot(F[g], F[g + 1], F[g + 2]) || 1; if ((F[f] * F[g] + F[f + 1] * F[g + 1] + F[f + 2] * F[g + 2]) / l / q >= C) { x += F[g]; y += F[g + 1]; z += F[g + 2] } } const r = Math.hypot(x, y, z) || 1; N.set([x / r, y / r, z / r], i * 3) }
    p.setAttribute('TANGENT', null); p.setIndices(null); p.setAttribute('POSITION', d.createAccessor().setType('VEC3').setArray(pos).setBuffer(b)); p.setAttribute('NORMAL', d.createAccessor().setType('VEC3').setArray(N).setBuffer(b)); if (U) p.setAttribute('TEXCOORD_0', d.createAccessor().setType('VEC2').setArray(uv).setBuffer(b))
  } }
// one orange, the brand's own (#FF501E), and everything else truly gray
async function ember(d) { for (const t of new Set(d.getRoot().listMaterials().map((m) => m.getBaseColorTexture()).filter(Boolean))) { const { data, info } = await sharp(t.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i += 3) { const r = data[i], g = data[i + 1], b = data[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn, s = mx ? c / mx : 0; let h = 0; if (c) h = mx === r ? ((g - b) / c) * 60 : mx === g ? 120 + (b - r) / c * 60 : 240 + (r - g) / c * 60; if (h > 180) h -= 360
    const hot = h > -25 && h < 58 && mx > 40 ? Math.min(1, Math.max(0, (s - 0.5) / 0.16)) : 0, l = 0.3 * r + 0.59 * g + 0.11 * b, v = Math.min(1, mx / 255 * 1.06), w = Math.max(0, Math.min(1, (0.8 - s) / 0.5)) * 0.35
    const o = [238 * v, (76 + 90 * w) * v, (20 + 90 * w) * v]; for (let k = 0; k < 3; k++) data[i + k] = o[k] * hot + (l * [1.005, 1, 0.985][k]) * (1 - hot) }
  t.setImage(await sharp(data, { raw: info }).png().toBuffer()).setMimeType('image/png') } }

// one file per object: node hq.mjs name…  High models from ../gh keep their own normals and surface maps, the older ones come from ../g
fs.mkdirSync('t', { recursive: true })
for (const n of process.argv.slice(2)) {
  const hq = fs.existsSync(`../gh/${n}.glb`), f = hq ? `../gh/${n}.glb` : `../g/${n}.glb`; if (!fs.existsSync(f)) { console.log('MISSING', n); continue }
  const d = await io.read(f), multi = n === 'menu'; let t = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += (p.getIndices()?.getCount() || p.getAttribute('POSITION').getCount()) / 3
  const goal = multi ? 90000 : 50000; await d.transform(weld()); if (t > goal * 1.1) await d.transform(simplify({ simplifier: MeshoptSimplifier, ratio: goal / t, error: hq ? 0.002 : 0.004 }))
  await ember(d); normals(d); await d.transform(weld())
  const S = hq ? 1536 : 1024; await d.transform(prune(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [S, S], quality: 82, slots: /baseColor/ }), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 84, slots: /^(?!baseColor)/ }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
  await io.write(`t/t-${n}.glb`, d); let k = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) k += p.getIndices().getCount() / 3
  console.log(n, hq ? 'HQ' : 'old', t | 0, '->', k | 0, (fs.statSync(`t/t-${n}.glb`).size / 1024 | 0) + 'K')
}
