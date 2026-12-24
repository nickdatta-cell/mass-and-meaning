import bpy, math, sys
from math import pi, sin, cos, radians as R
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
M={}
for n,c in dict(ember=(1,.082,.013),ink=(.006,.006,.0055),ash=(.81,.82,.78),steel=(.5,.51,.52),glass=(.01,.01,.012)).items():
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*c,1); M[n]=m
parts=[]
def fin(o,mat,bev=0,seg=3,smooth=True,rot=None,loc=None,sc=None):
    bpy.context.view_layer.objects.active=o
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True)
    if sc: o.scale=sc
    if rot: o.rotation_euler=[R(a) for a in rot]
    if loc: o.location=loc
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=R(35)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    o.data.materials.clear(); o.data.materials.append(M[mat])
    if smooth: bpy.ops.object.shade_smooth_by_angle(angle=R(38))
    parts.append(o); return o
def box(s,mat,loc=(0,0,0),bev=.03,rot=None,seg=3): bpy.ops.mesh.primitive_cube_add(size=1); return fin(bpy.context.object,mat,bev,seg,rot=rot,loc=loc,sc=s)
def cyl(r,h,mat,loc=(0,0,0),rot=None,bev=.02,v=40,r2=None,seg=3):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=v)
    return fin(bpy.context.object,mat,bev,seg,rot=rot,loc=loc)
def sph(r,mat,loc=(0,0,0),sc=(1,1,1),rot=None,u=36,v=20): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=u,ring_count=v); return fin(bpy.context.object,mat,0,rot=rot,loc=loc,sc=sc)
def tor(R1,r,mat,loc=(0,0,0),rot=None,sc=None,a=44,b=12): bpy.ops.mesh.primitive_torus_add(major_radius=R1,minor_radius=r,major_segments=a,minor_segments=b); return fin(bpy.context.object,mat,0,rot=rot,loc=loc,sc=sc)
def ext(pts,h,mat,loc=(0,0,0),rot=None,bev=.03,seg=3):
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(pts,pts[1:]+pts[:1]))<0: pts=pts[::-1]
    me=bpy.data.meshes.new('e'); n=len(pts); me.from_pydata([(x,y,-h/2) for x,y in pts]+[(x,y,h/2) for x,y in pts],[],[list(range(n))[::-1],list(range(n,2*n))]+[[i,(i+1)%n,(i+1)%n+n,i+n] for i in range(n)]); o=bpy.data.objects.new('e',me); bpy.context.collection.objects.link(o); return fin(o,mat,bev,seg,rot=rot,loc=loc)
def tube(pts,r,mat,cyc=False,res=5):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=cyc; s.resolution_u=8
    for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o)
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return fin(bpy.context.object,mat)
def lathe(prof,mat,v=44,loc=(0,0,0),rot=None):
    vs=[];fs=[];n=len(prof)
    for i in range(v):
        a=2*pi*i/v
        for r,z in prof: vs.append((r*cos(a),r*sin(a),z))
    for i in range(v):
        for j in range(n-1): a=i*n+j;b=((i+1)%v)*n+j; fs.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o; o.select_set(True); w=o.modifiers.new('w','WELD'); w.merge_threshold=.0005; return fin(o,mat,rot=rot,loc=loc)
def cut(o,mk):
    k=len(parts); c=mk(); del parts[k:]
    bpy.context.view_layer.objects.active=o
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True); m=o.modifiers.new('c','BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'; bpy.ops.object.modifier_apply(modifier='c'); bpy.data.objects.remove(c); bpy.ops.object.shade_smooth_by_angle(angle=R(38)); return o
def rr(w,h,r,n=6): return [(sx*(w/2-r)+r*cos(a0+pi/2*i/n), sy*(h/2-r)+r*sin(a0+pi/2*i/n)) for sx,sy,a0 in((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,3*pi/2)) for i in range(n+1)]
# ---------------------------------------------------------------- sixteen things, each about one unit
def defense():
    pts=[(0,.62),(.1,.42),(.74,-.2),(.74,-.32),(.46,-.24),(.3,-.38),(.14,-.26),(0,-.4),(-.14,-.26),(-.3,-.38),(-.46,-.24),(-.74,-.32),(-.74,-.2),(-.1,.42)]
    ext(pts,.09,'ink',bev=.035); sph(.16,'ink',(0,.1,.05),(.85,2.3,.75)); sph(.09,'ember',(0,.3,.13),(.75,1.7,.6)); box((.1,.2,.05),'steel',(.2,-.12,.07),.02); box((.1,.2,.05),'steel',(-.2,-.12,.07),.02)
def automotive():
    ext([(-.72,-.16),(-.74,.03),(-.66,.12),(-.4,.15),(-.24,.36),(.2,.37),(.42,.15),(.68,.08),(.74,-.02),(.72,-.16)],.6,'ember',rot=(90,0,0),bev=.07,seg=5)
    ext([(-.32,.17),(-.2,.31),(-.03,.315),(-.03,.17)],.63,'glass',rot=(90,0,0),bev=.02); ext([(.03,.17),(.03,.315),(.16,.31),(.31,.17)],.63,'glass',rot=(90,0,0),bev=.02)
    for x in(-.42,.42):
        for y in(-.27,.27): cyl(.18,.16,'ink',(x,y,-.16),(90,0,0),.04); cyl(.095,.175,'steel',(x,y,-.16),(90,0,0),.02)
    for y in(-.2,.2): cyl(.055,.06,'ash',(.72,y,.0),(0,90,0),.015); box((.04,.13,.05),'ink',(-.735,y,.02),.01)
def technology():
    box((.36,.36,.42),'steel',bev=.05); box((.38,.2,.2),'ember',bev=.03)
    for s in(-1,1):
        cyl(.03,.16,'steel',(s*.24,0,0),(0,90,0),.005)
        for k in(0,1): box((.25,.4,.035),'ink',(s*(.43+k*.265),0,0),.012); [box((.23,.008,.04),'steel',(s*(.43+k*.265),y,0),.002) for y in(-.1,0,.1)]
    lathe([(0,.0),(.1,.02),(.2,.09),(.25,.17),(.235,.175),(.18,.1),(.09,.035),(0,.02)],'ash',loc=(0,0,.24)); cyl(.012,.18,'steel',(0,0,.35)); sph(.03,'ember',(0,0,.44))
def finance():
    box((.86,.74,.82),'steel',bev=.07,seg=4); box((.68,.08,.64),'ink',(0,-.36,0),.04); cyl(.17,.09,'steel',(0,-.43,0),(90,0,0),.02); cyl(.05,.16,'ember',(0,-.46,0),(90,0,0),.015)
    for i in range(5): a=2*pi*i/5; tube([(0,-.49,0),(.25*cos(a),-.49,.25*sin(a))],.022,'steel'); sph(.045,'ember',(.26*cos(a),-.49,.26*sin(a)),u=18,v=12)
    for z in(-.2,.2): cyl(.035,.18,'ink',(-.37,-.37,z),None,.01)
    for x in(-.3,.3):
        for y in(-.25,.25): cyl(.07,.08,'ink',(x,y,-.43),None,.015)
def manufacturing():
    n=12; pts=[]
    for i in range(n):
        for d,r in((-.34,.43),(-.2,.59),(.2,.59),(.34,.43)): a=2*pi*(i+d)/n; pts.append((r*cos(a),r*sin(a)))
    g=ext(pts,.26,'steel',bev=0); cut(g,lambda:cyl(.16,1,'ink',bev=0)); [cut(g,lambda a=2*pi*i/6:cyl(.068,1,'ink',(.29*cos(a),.29*sin(a),0),bev=0)) for i in range(6)]
    parts.remove(g); fin(g,'steel',.018,2); t=lathe([(.16,-.17),(.225,-.17),(.225,.17),(.16,.17),(.16,-.17)],'ember')
def energy():
    cyl(.32,.94,'ink',bev=.05); cyl(.325,.36,'ember',(0,0,.27),bev=.03); cyl(.14,.12,'steel',(0,0,.5),bev=.025); cyl(.3,.03,'steel',(0,0,-.475),bev=.01)
    ext([(.03,.24),(-.13,-.03),(-.015,-.03),(-.04,-.25),(.14,.05),(.02,.05)],.05,'ash',(0,-.315,-.14),(90,0,0),.012)
def healthcare():
    lathe([(0,0),(.27,0),(.27,.3)]+[(.27*cos(a*pi/20),.3+.27*sin(a*pi/20)) for a in range(1,11)],'ember',rot=(0,90,0)); lathe([(.255*sin(a*pi/20),-.32-.255*cos(a*pi/20)) for a in range(0,11)]+[(.255,0.01),(0,.01)],'ash',rot=(0,90,0))
def food():
    sph(.46,'ember',sc=(1,1,.93)); cyl(.045,.1,'ink',(0,0,.44),(8,0,0),.015); ext([(0,0),(.1,.09),(.24,.12),(.4,.04),(.27,-.07),(.11,-.07)],.03,'ink',(.03,0,.47),(0,-18,25),.012)
    for i in range(5): a=2*pi*i/5; ext([(0,-.035),(.12,0),(0,.035)],.02,'ink',(0.02*cos(a),.02*sin(a),.435),(0,12,math.degrees(a)),.006)
def cpg():
    lathe([(0,-.5),(.2,-.5),(.23,-.48),(.29,-.4),(.3,-.36),(.3,.33),(.29,.38),(.235,.46),(.235,.49),(.215,.49),(.205,.455),(0,.455)],'steel'); lathe([(.3,-.33),(.305,-.33),(.305,.31),(.3,.31)],'ember')
    tor(.06,.014,'steel',(0,-.04,.475),sc=(1,1.3,1),a=24,b=8); cyl(.03,.03,'steel',(0,.05,.47),bev=.005)
def retail():
    ext([(-.38,-.5),(.38,-.5),(.4,.36),(-.4,.36)],.34,'ash',rot=(90,0,0),bev=.018); box((.74,.28,.02),'ink',(0,0,.355),.005)
    for y in(-.15,.15): tube([(-.17,y,.3),(-.16,y,.5),(0,y*1.05,.64),(.16,y,.5),(.17,y,.3)],.022,'ember')
    p=[(-.2,.05),(-.1,.125),(0,.05),(.1,.125),(.2,.05),(.2,-.025),(.1,.05),(0,-.025),(-.1,.05),(-.2,-.025)]
    for k in range(3): ext(p,.014,'ink',(0,-.176,.06-k*.1),(90,0,0),.002)
def fashion():
    for s in(-1,1):
        f=ext([(s*.31+x,z) for x,z in rr(.5,.38,.15)],.1,'ink',rot=(90,0,0),bev=0); cut(f,lambda s=s:ext([(s*.31+x,z) for x,z in rr(.37,.25,.09)],.4,'ink',rot=(90,0,0),bev=0)); parts.remove(f); fin(f,'ink',.022,3)
        ext([(s*.31+x,z) for x,z in rr(.38,.26,.095)],.035,'ember',rot=(90,0,0),bev=.01); tube([(s*.54,.02,.09),(s*.57,.3,.09),(s*.56,.62,.06),(s*.54,.8,-.1)],.04,'ink')
    tube([(-.09,0,.04),(0,-.02,.1),(.09,0,.04)],.035,'ink')
def travel():
    box((.7,.36,.88),'ember',bev=.1,seg=5)
    for x in(-.24,-.12,0,.12,.24): box((.035,.385,.7),'ember',(x,0,0),.016)
    box((.72,.025,.9),'ink',bev=.1,seg=5)
    for x in(-.14,.14): cyl(.018,.3,'steel',(x,.08,.55),None,.004)
    box((.34,.06,.055),'ink',(0,.08,.71),.022)
    for x in(-.26,.26):
        for y in(-.1,.1): cyl(.055,.045,'ink',(x,y,-.48),(0,90,0),.012)
def arts():
    box((.96,.09,.62),'ink',(0,0,-.1),.02)
    def bar(loc,rot):
        b0=len(parts); box((.96,.095,.14),'ash',(0,0,0),.012)
        for i in range(5): x=-.4+i*.2; ext([(x-.05,-.071),(x+.05,-.071),(x+.1,.071),(x,.071)],.1,'ink',rot=(90,0,0),bev=.002)
        for o in parts[b0:]: o.matrix_world=Matrix.Translation(loc)@Matrix.Rotation(R(rot),4,'Y')@Matrix.Translation((.48,0,0))@o.matrix_world
    bar((-.48,0,.29),0); bar((-.48,0,.37),-24); cyl(.045,.12,'steel',(-.44,0,.33),(90,0,0),.01); box((.86,.1,.02),'ash',(0,0,.06),.003); box((.86,.1,.015),'ash',(0,0,-.13),.003); box((.02,.1,.18),'ash',(-.1,0,-.03),.003); box((.18,.1,.1),'ember',(.28,0,-.28),.01)
def family():
    b=sph(.36,'ember',(0,0,-.12),(1.28,1,.82)); t=sph(.16,'ember',(-.42,0,.06),(1.1,.9,.8),(0,40,0)); h=sph(.25,'ember',(.22,0,.3)); n=cyl(.2,.3,'ember',(.18,0,.1),bev=0)
    for o in(t,h,n): m=b.modifiers.new('u','BOOLEAN'); m.object=o; m.operation='UNION'; m.solver='EXACT'
    bpy.context.view_layer.objects.active=b
    for q in bpy.context.selected_objects: q.select_set(False)
    b.select_set(True); [bpy.ops.object.modifier_apply(modifier=m.name) for m in list(b.modifiers)]
    for o in(t,h,n): parts.remove(o); bpy.data.objects.remove(o)
    m=b.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.026; s=b.modifiers.new('s','SMOOTH'); s.iterations=14; s.factor=.6; [bpy.ops.object.modifier_apply(modifier=m.name) for m in list(b.modifiers)]; bpy.ops.object.shade_smooth()
    sph(.1,'ink',(.46,0,.27),(1.25,1.25,.42)); [sph(.036,'ink',(.36,s*.17,.38),u=18,v=12) for s in(-1,1)]; [sph(.17,'ember',(-.06,s*.33,-.06),(1.35,.35,.75),(0,14,0)) for s in(-1,1)]
def public():
    lathe([(.075,-.42),(.1,-.42),(.12,-.1),(.2,.14),(.4,.42),(.43,.44),(.41,.46),(.37,.43),(.17,.16),(.09,-.1),(0,-.12)],'ash',rot=(0,90,0)); tor(.415,.03,'ember',(.44,0,0),(0,90,0)); cyl(.13,.2,'ember',(-.4,0,0),(0,90,0),.03); tube([(-.3,0,-.1),(-.26,0,-.3),(-.1,0,-.36),(.02,0,-.26),(.04,0,-.14)],.035,'ink'); cyl(.05,.05,'ink',(-.51,0,0),(0,90,0),.01)
def impact():
    f=lambda x,y,z:(x*x+2.25*y*y+z*z-1)**3-x*x*z**3-.1125*y*y*z**3
    vs=[];fs=[];U=64;V=40
    for j in range(V+1):
        p=pi*j/V
        for i in range(U):
            a=2*pi*i/U; d=(sin(p)*cos(a),sin(p)*sin(a),cos(p)); lo,hi=.2,1.6
            for k in range(60): t=1.6-k*.024; 
            r=1.6
            while r>.05 and f(*[c*r for c in d])>0: r-=.01
            lo,hi=r,r+.01
            for k in range(18): m=(lo+hi)/2; lo,hi=(m,hi) if f(*[c*m for c in d])<0 else (lo,m)
            vs.append([c*lo for c in d])
    for j in range(V):
        for i in range(U): a=j*U+i;b=j*U+(i+1)%U; fs.append((a,a+U,b+U,b))
    me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('h',me); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.05; s=o.modifiers.new('s','SMOOTH'); s.iterations=6; s.factor=.5; fin(o,'steel')
order=['defense','automotive','technology','finance','manufacturing','energy','healthcare','food','cpg','retail','fashion','travel','arts','family','public','impact']
objs=[]
for n in order:
    parts=[]; globals()[n]()
    for q in bpy.context.selected_objects: q.select_set(False)
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=n; o.data.name=n
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    bb=[Vector(v) for v in o.bound_box]; c=sum(bb,Vector())/8; o.data.transform(Matrix.Translation(-c)); d=max((v-c).length for v in bb)*2; o.data.transform(Matrix.Scale(1.32/d,4)); objs.append(o); print(n,len(o.data.polygons),flush=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath='/home/claude/obj/things.glb',export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_texcoords=False)
