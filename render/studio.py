import bpy, math, sys, time
import numpy as np
from mathutils import Vector
EMBER=(1.0,0.0802,0.0130); INK=(0.006,0.006,0.0056); ASH=(0.812,0.823,0.791); OXIDE=(0.0467,0.0052,0.0024); ALLOY=(0.509,0.515,0.479); WHITE=(0.9,0.9,0.88)
def lerp(a,b,t): return a+(b-a)*t
def ss(a,b,x):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def scene(w,h,spp=20,transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; r=s.render; r.engine='CYCLES'; c=s.cycles
    c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    r.resolution_x=w; r.resolution_y=h; r.film_transparent=transparent; r.use_persistent_data=True
    r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA' if transparent else 'RGB'
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    return s
def mat(name,color,rough=.4,metal=0,coat=0,emit=0,spec=.5,trans=0,ior=1.45,bump=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; i=b.inputs
    i['Base Color'].default_value=(*color,1); i['Roughness'].default_value=rough; i['Metallic'].default_value=metal
    i['Coat Weight'].default_value=coat; i['Coat Roughness'].default_value=.12; i['Specular IOR Level'].default_value=spec
    if emit: i['Emission Color'].default_value=(*color,1); i['Emission Strength'].default_value=emit
    if trans: i['Transmission Weight'].default_value=trans; i['IOR'].default_value=ior
    if bump:
        nt=m.node_tree; n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bump[0]; n.inputs['Detail'].default_value=6
        co=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'],n.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump[1]; nt.links.new(n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],i['Normal'])
    return m
def world(color,strength):
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*color,1); b.inputs[1].default_value=strength; return w
def area(loc,target,size,power,color=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=color; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def camera():
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); s=bpy.context.scene; s.collection.objects.link(o); s.camera=o; c.sensor_width=36; c.clip_end=2000; return o
def aim(cam,target,az,el,dist,lens,roll=0):
    a,e=math.radians(az),math.radians(el); t=Vector(target)
    p=t+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*dist
    cam.location=p; q=(t-p).to_track_quat('-Z','Y'); cam.rotation_euler=q.to_euler(); cam.data.lens=lens
    if roll: cam.rotation_euler.rotate_axis('Z',math.radians(roll))
def floor(z=0,catch=True,color=None,size=60):
    bpy.ops.mesh.primitive_plane_add(size=size,location=(0,0,z)); o=bpy.context.object; o.is_shadow_catcher=catch
    if color: o.data.materials.append(mat('floor',color,.6))
    return o
def out(path):
    s=bpy.context.scene; s.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',path,round(time.time()-t,1),flush=True)
