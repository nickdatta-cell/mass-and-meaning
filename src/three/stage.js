import { WebGLRenderer, Scene, PMREMGenerator, SRGBColorSpace, NoToneMapping, Mesh, BoxGeometry, MeshBasicMaterial, BackSide } from 'three'
/** Renderer and studio lighting shared by the live 3D scenes. */
export function stage(canvas, { shadows = false } = {}) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = shadows
  const scene = new Scene(), room = new Scene(), box = new BoxGeometry(1, 1, 1)
  const add = (c, k, s, p, side) => { const m = new Mesh(box, new MeshBasicMaterial({ color: c, side })); m.material.color.multiplyScalar(k); m.scale.set(...s); m.position.set(...p); room.add(m) }
  add('#8f8d88', 0.32, [20, 14, 20], [0, 0, 0], BackSide)
  add('#ffffff', 16, [7, 0.2, 4], [-3, 6.4, 2]); add('#ffffff', 9, [0.2, 6, 5], [-9, 1, 3]); add('#ffd9c8', 5, [0.2, 4, 7], [9, 0, -2]); add('#ffffff', 5, [5, 3, 0.2], [3, 2, 9])
  const pm = new PMREMGenerator(r); scene.environment = pm.fromScene(room, 0.03).texture; pm.dispose()
  let W = 0, H = 0
  const size = (cam, fit) => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || (w === W && h === H)) return false
    W = w; H = h; r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.75)); r.setSize(w, h, false); fit(w, h); cam.updateProjectionMatrix(); return true
  }
  return { r, scene, size, destroy() { scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() }); scene.environment?.dispose(); box.dispose(); r.dispose(); r.forceContextLoss() } }
}
