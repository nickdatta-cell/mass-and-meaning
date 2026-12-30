// A crowd in one draw call. Walking, running and climbing happen on the graphics card.
import { InstancedMesh, InstancedBufferAttribute, LatheGeometry, CylinderGeometry, SphereGeometry, Vector2, Object3D, MeshStandardMaterial, MeshDepthMaterial, RGBADepthPacking, DynamicDrawUsage, BufferAttribute, Color } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const V2 = (l) => l.map(([x, y]) => new Vector2(x, y))
function figure() {
  const tag = (g, k) => { g.deleteAttribute('uv'); const n = g.attributes.position.count; g.setAttribute('part', new BufferAttribute(new Float32Array(n).fill(k), 1)); return g.index ? g.toNonIndexed() : g }
  const limb = (a, b, h, x, y, k) => tag(new CylinderGeometry(a, b, h, 7).translate(x, y, 0), k), torso = new LatheGeometry(V2([[0.001, 0.42], [0.085, 0.43], [0.098, 0.48], [0.088, 0.56], [0.1, 0.64], [0.116, 0.75], [0.11, 0.8], [0.07, 0.828], [0.03, 0.84], [0.028, 0.87]]), 12).scale(1, 1, 0.62)
  return mergeGeometries([tag(torso, 0), tag(new SphereGeometry(0.06, 12, 9).scale(0.92, 1.12, 1).translate(0, 0.925, 0.008), 0), limb(0.046, 0.034, 0.26, -0.05, 0.33, 1), limb(0.034, 0.026, 0.23, -0.05, 0.115, 2), limb(0.046, 0.034, 0.26, 0.05, 0.33, 3), limb(0.034, 0.026, 0.23, 0.05, 0.115, 4), limb(0.028, 0.022, 0.2, -0.132, 0.69, 5), limb(0.022, 0.017, 0.19, -0.132, 0.5, 6), limb(0.028, 0.022, 0.2, 0.132, 0.69, 7), limb(0.022, 0.017, 0.19, 0.132, 0.5, 8)])
}
// act: x = where in the stride, y = how hard they move, z = 0 on foot, 1 on a rope, 2 arm raised, 3 pulling
const HEAD = `attribute float part;attribute vec3 act;
vec3 bend(vec3 p,float y,float a){float c=cos(a),s=sin(a);p.y-=y;p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);p.y+=y;return p;}
void pose(inout vec3 p,inout vec3 n){float sd=(part>2.5&&part<4.5)||part>6.5?-1.:1.,ph=act.x*6.2832,sw=sin(ph)*sd,k=act.y;bool leg=part>.5&&part<4.5,arm=part>4.5,low=mod(part,2.)<.5&&part>.5;
 if(arm)low=part==6.||part==8.;
 if(leg){float hip=sw*.75*k,kn=max(0.,sin(ph*1.+(sd>0.?-1.9:1.24)))*1.25*k;if(act.z>.5&&act.z<1.5){hip=-1.15+sw*.35*k;kn=.75+.3*sin(ph)*sd*k;}if(low){p=bend(p,.215,kn);n=bend(n,0.,kn);}p=bend(p,.44,-hip);n=bend(n,0.,-hip);}
 if(arm){float sh=-sw*.72*k,el=-.25*k-.12;if(act.z>.5&&act.z<1.5){sh=sd>0.?-2.55:-2.1;el=-.5;}if(act.z>1.5&&sd>0.){sh=-2.45;el=-.15;}if(act.z>2.5){sh=-1.3;el=-.3;}if(low){p=bend(p,.595,el);n=bend(n,0.,el);}p=bend(p,.78,sh);n=bend(n,0.,sh);}
 float lean=k*k*.16;p.z+=p.y*lean;p.y+=abs(sin(ph))*.035*k;}`
const inject = (m, normal) => { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD); s.vertexShader = normal ? s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 pp=position;pose(pp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=pp;') : s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position;vec3 nn=vec3(0.,1.,0.);pose(transformed,nn);') }; return m }
export class People {
  constructor(n, color = '#0e0e0d') {
    this.n = n; const g = figure(); this.act = new InstancedBufferAttribute(new Float32Array(n * 3), 3); this.act.setUsage(DynamicDrawUsage); g.setAttribute('act', this.act)
    this.mesh = new InstancedMesh(g, inject(new MeshStandardMaterial({ color: '#fff', roughness: 0.9 }), true), n); this.mesh.customDepthMaterial = inject(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), false); this.mesh.instanceMatrix.setUsage(DynamicDrawUsage); this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.o = new Object3D(); this.o.rotation.order = 'YXZ'; const c = new Color(color); for (let i = 0; i < n; i++) this.mesh.setColorAt(i, c)
  }
  color(i, c) { this.mesh.setColorAt(i, c); this.mesh.instanceColor.needsUpdate = true }
  set(i, x, y, z, turn, size, phase, effort, mode = 0, tip = 0) { const o = this.o; o.position.set(x, y, z); o.rotation.set(tip, turn, 0); o.scale.setScalar(size); o.updateMatrix(); o.matrix.toArray(this.mesh.instanceMatrix.array, i * 16); const a = this.act.array; a[i * 3] = phase; a[i * 3 + 1] = effort; a[i * 3 + 2] = mode }
  flush() { this.mesh.instanceMatrix.needsUpdate = this.act.needsUpdate = true }
}
