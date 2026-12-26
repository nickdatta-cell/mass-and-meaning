// The six finishes every object is made in, and the studio light they sit in.
import { MeshPhysicalMaterial, Scene, Mesh, BoxGeometry, MeshBasicMaterial, PMREMGenerator, BackSide, FrontSide } from 'three'
export const finishes = () => ({
  ember: new MeshPhysicalMaterial({ color: '#ff4a16', roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.22 }),
  ink: new MeshPhysicalMaterial({ color: '#171716', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  ash: new MeshPhysicalMaterial({ color: '#efeee9', roughness: 0.62 }),
  steel: new MeshPhysicalMaterial({ color: '#c9cacb', roughness: 0.2, metalness: 1 }),
  mist: new MeshPhysicalMaterial({ color: '#aeadaa', roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
  glass: new MeshPhysicalMaterial({ color: '#0a0b0d', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
})
export function studio(r) {
  const room = new Scene(), b = new BoxGeometry(1, 1, 1), add = (c, k, s, p, side = FrontSide) => { const m = new Mesh(b, new MeshBasicMaterial({ color: c, side })); m.material.color.multiplyScalar(k); m.scale.set(...s); m.position.set(...p); room.add(m) }
  add('#b5b3ae', 0.85, [22, 14, 22], [0, 0, 0], BackSide); add('#fff', 7, [8, 0.2, 5], [-1, 6.6, 1]); add('#fff', 4, [0.2, 7, 2.4], [-10.6, 1, 3]); add('#fff', 3, [0.2, 7, 1.4], [10.6, 1, 1]); add('#fff', 2, [5, 5, 0.2], [2, 3, 10.6]); add('#a09e99', 0.7, [22, 0.2, 22], [0, -6.9, 0]); add('#141413', 1, [2.4, 14, 0.3], [-5, 0, 10.6]); add('#141413', 1, [0.3, 14, 3], [-10.5, 0, -3])
  const p = new PMREMGenerator(r), t = p.fromScene(room, 0.025).texture; p.dispose(); return t
}
