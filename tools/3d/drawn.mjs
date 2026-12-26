// The objects from render/hall.py, made small for the web: node tools/3d/drawn.mjs <folder with glb> <name ...>
import fs from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { weld, simplify, prune, dedup, meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer'
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), [dir, ...names] = process.argv.slice(2)
for (const n of names) { const d = await io.read(`${dir}/${n}.glb`), f = `public/things/h-${n}.glb`; let t = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3
  await d.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 60000 / t, error: 0.0008 }), dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' })); await io.write(f, d); let k = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) k += p.getIndices().getCount() / 3; console.log(n, t, '->', k, (fs.statSync(f).size / 1024 | 0) + ' KB') }
