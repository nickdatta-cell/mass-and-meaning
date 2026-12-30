import bpy,bmesh,math,random,sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; S=4/128
def mat(n,c,r=.6,e=0,sheen=0,metal=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=metal; b.inputs['Sheen Weight'].default_value=sheen
    if e: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e
    return m
def add(me,name,m=None):
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def prism(pts,d,name,m,bev=0):
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new(((x-64)*S,-d/2,(112-y)*S+.02)) for x,y in pts]); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,d,0),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]) if not bev else None
    me=bpy.data.meshes.new(name); bm.to_mesh(me); o=add(me,name,m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    return o
ember=mat('ember',(1,.082,.013),.45,.30); black=mat('black',(.006,.006,.006),.75)
BANDS=[[(0,24+k),(32,k),(64,24+k),(96,k),(128,24+k),(128,48+k),(96,24+k),(64,48+k),(32,24+k),(0,48+k)] for k in(0,32,64)]
for i,b in enumerate(BANDS): prism(b,1.25,f'band{i}',ember,.03)
col=prism([(-1,24),(32,-1.5),(64,22.5),(96,-1.5),(129,24),(129,111),(-1,111)],1.35,'col',None); col.hide_render=True; c=col.modifiers.new('c','COLLISION'); col.collision.thickness_outer=.035; col.collision.cloth_friction=9
bpy.ops.mesh.primitive_plane_add(size=80); fl=bpy.context.object; fl.modifiers.new('c','COLLISION'); fl.collision.thickness_outer=.02; fl.collision.cloth_friction=12
# cloth
NX,NY,W,H=112,88,9.7,7.4; bm=bmesh.new(); g=[[bm.verts.new((W*(i/NX-.5)+.15*math.sin(j*.13),H*(j/NY-.5),3.72+.02*math.sin(i*.7+j*.31))) for i in range(NX+1)] for j in range(NY+1)]
for j in range(NY):
    for i in range(NX): bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
me=bpy.data.meshes.new('cloth'); bm.to_mesh(me); cl=mat('cloth',(.62,.62,.60),.72,0,.5); cloth=add(me,'cloth',cl)
for p in me.polygons: p.use_smooth=True

P0=Vector((3.15,-H/2+.06,3.72)); vg=cloth.vertex_groups.new(name='pin')
pins=[v.index for v in me.vertices if (v.co-P0).length<.16]; mid=[v.index for v in me.vertices if abs(v.co.x)<.05 and abs(v.co.y)<.62]; vg.add(pins,1,'ADD'); vg.add(mid,.96,'ADD')
cloth.shape_key_add(name='b'); base=[v.co.copy() for v in me.vertices]
# the corner: hangs, is pulled out by the crew, is lifted right up
STOPS=[(4,None),(70,(2.75,-1.55,.42)),(112,(2.75,-1.55,.42)),(180,(3.62,-2.95,1.86)),(262,(3.05,-2.75,4.15))]
keys=[]
for n,(f,T) in enumerate(STOPS[1:]):
    k=cloth.shape_key_add(name=f'k{n}'); keys.append(k)
    for i in mid: k.data[i].co=Vector((0,base[i].y,2.84))
    for i in pins: k.data[i].co=Vector(T)+(base[i]-P0)*.4
F=[s[0] for s in STOPS]
for n,k in enumerate(keys):
    for m,f in enumerate(F): k.value=1 if m==n+1 else 0; k.keyframe_insert('value',frame=f)
m=cloth.modifiers.new('cl','CLOTH'); s=m.settings; s.quality=8; s.mass=.45; s.tension_stiffness=s.compression_stiffness=22; s.shear_stiffness=8; s.bending_stiffness=.10; s.air_damping=1.8; s.vertex_group_mass='pin'; m.collision_settings.collision_quality=3; m.collision_settings.distance_min=.012; m.collision_settings.use_self_collision=False; m.point_cache.frame_end=270; sc.frame_end=270
import numpy as np,time; t=time.time(); out=[]; dg=None
for f in range(1,271):
    sc.frame_set(f)
    if f>=112 and (f-112)%6==0:
        e=cloth.evaluated_get(bpy.context.evaluated_depsgraph_get()); a=np.empty(len(e.data.vertices)*3,np.float32); e.data.vertices.foreach_get('co',a); out.append(a.copy())
print(len(out),round(time.time()-t)); A=np.stack(out); np.save('/home/claude/kit/soon/bake.npy',A); print(A.shape,A.min(),A.max(),pins[:3],NX,NY)
