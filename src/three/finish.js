// The six finishes every object is made in, and the studio light they sit in.
import { MeshPhysicalMaterial, Scene, Mesh, BoxGeometry, MeshBasicMaterial, PMREMGenerator, BackSide, FrontSide, DoubleSide } from 'three'
export const finishes = () => ({
  ember: new MeshPhysicalMaterial({ color: '#ff4a16', roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.22 }),
  ink: new MeshPhysicalMaterial({ color: '#171716', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  ash: new MeshPhysicalMaterial({ color: '#efeee9', roughness: 0.62 }),
  steel: new MeshPhysicalMaterial({ color: '#c9cacb', roughness: 0.2, metalness: 1 }),
  mist: new MeshPhysicalMaterial({ color: '#aeadaa', roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5 }),
  glass: new MeshPhysicalMaterial({ color: '#0a0b0d', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 }),
})
// The quiet gray devices: a satin shell with a fine grain, spun metal, black glass, and orange only on small parts. Corners are shaded by the model itself.
const grain = (m, k) => { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;vec3 hG(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nvec3 gq=vG*G_S;normal=normalize(normal+(hG(floor(gq)+100.)-.5)*${k.toFixed(3)}*(1.-smoothstep(.5,1.6,length(fwidth(gq)))));`).replace('G_S', '170.') }; return m }
export const quiet = () => {
  const P = (o) => new MeshPhysicalMaterial({ vertexColors: true, side: DoubleSide, ...o })
  return { shell: grain(P({ color: '#c9c7c1', roughness: 0.52 }), 0.05), slate: grain(P({ color: '#6d6c68', roughness: 0.5, metalness: 0.15 }), 0.07), paper: P({ color: '#f1f0ec', roughness: 0.8 }), dark: P({ color: '#1b1b1a', roughness: 0.55 }), glass: P({ color: '#0b0b0c', roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 }), alu: P({ color: '#dddcd9', roughness: 0.36, metalness: 0.82 }), ember: P({ color: '#ff501e', roughness: 0.4, toneMapped: false, envMapIntensity: 0.8 }) }
}
export function studio(r) {
  const room = new Scene(), b = new BoxGeometry(1, 1, 1), add = (c, k, s, p, side = FrontSide) => { const m = new Mesh(b, new MeshBasicMaterial({ color: c, side })); m.material.color.multiplyScalar(k); m.scale.set(...s); m.position.set(...p); room.add(m) }
  add('#b5b3ae', 0.85, [22, 14, 22], [0, 0, 0], BackSide); add('#fff', 7, [8, 0.2, 5], [-1, 6.6, 1]); add('#fff', 4, [0.2, 7, 2.4], [-10.6, 1, 3]); add('#fff', 3, [0.2, 7, 1.4], [10.6, 1, 1]); add('#fff', 2, [5, 5, 0.2], [2, 3, 10.6]); add('#a09e99', 0.7, [22, 0.2, 22], [0, -6.9, 0]); add('#141413', 1, [2.4, 14, 0.3], [-5, 0, 10.6]); add('#141413', 1, [0.3, 14, 3], [-10.5, 0, -3])
  const p = new PMREMGenerator(r), t = p.fromScene(room, 0.025).texture; p.dispose(); return t
}
