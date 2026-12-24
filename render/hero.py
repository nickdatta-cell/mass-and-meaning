import sys; sys.path.insert(0,'.')
from studio import *
TH=math.radians(35); U=1.0
L=math.hypot(1,.75/math.sin(TH)); PHI=math.atan((.75/math.sin(TH)))
H=.75/math.cos(TH); PITCH=1.0/math.cos(TH)
W,Hh,SPP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); N=int(sys.argv[4]); frames=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 and sys.argv[5]!='all' else range(N); OUT=sys.argv[6] if len(sys.argv)>6 else './hero'
s=scene(W,Hh,SPP)
m=mat('sheet',WHITE,.6); b=m.node_tree.nodes['Principled BSDF'].inputs
NX,NZ=20,10
def make(k):
    nx=NX*4; me=bpy.data.meshes.new(f's{k}'); vs=[(0,0,0)]*((nx+1)*(NZ+1)); fs=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(NZ) for i in range(nx)]
    me.from_pydata(vs,[],fs); me.polygons.foreach_set('use_smooth',[True]*len(fs))
    sh=[ (e.vertices[0]%(nx+1))==(e.vertices[1]%(nx+1)) and (e.vertices[0]%(nx+1))%NX==0 for e in me.edges]
    at=me.attributes.new('sharp_edge','BOOLEAN','EDGE'); at.data.foreach_set('value',sh)
    o=bpy.data.objects.new(f's{k}',me); s.collection.objects.link(o); me.materials.append(m)
    md=o.modifiers.new('sol','SOLIDIFY'); md.offset=0; md.use_even_offset=True
    bv=o.modifiers.new('bev','BEVEL'); bv.width=.006; bv.segments=2; bv.limit_method='ANGLE'; bv.angle_limit=math.radians(60)
    return o
sheets=[make(k) for k in range(3)]
def shape(k,phi,wave,gap,t,crease):
    nx=NX*4; me=sheets[k].data; co=np.zeros(((nx+1)*(NZ+1),3)); HT=H; tot=3*HT+2*gap
    for j in range(NZ+1):
        z=k*(HT+gap)+HT*j/NZ
        for i in range(nx+1):
            a=i/NX; p=min(3,int(a)); f=a-p; u=(a-2)*L
            x=(a-2)*L*math.cos(phi)
            d=(f if p%2==0 else 1-f)*L*math.sin(phi)-L*math.sin(phi)/2
            zz=z-tot/2
            w=wave*(.62*math.sin(u*.85+t*3.1+zz*.5)+.26*math.sin(u*1.8-t*2.2+zz*1.1)+.2*zz*math.sin(u*.6+t*2)+.08*zz*zz)
            co[j*(nx+1)+i]=(x,d+w,zz)
    me.vertices.foreach_set('co',co.ravel()); me.update(); return tot
fl=floor(0); fl.data.materials.append(mat('fl',EMBER,.55))
cam=camera(); w=world(EMBER,.5)
key=area((-8,-1.5,7),(0,0,1.8),2.6,760); fill=area((8,-5,3),(0,0,1.5),4,150,(1,.9,.84)); area((1,7,5),(0,0,2),6,420,(1,.6,.42),2)
strip=area((-7.5,-5.5,3.2),(0,0,1.7),1.2,0,sy=7); strip2=area((9,-7,6),(0,0,1.7),.7,0,sy=8)
root=bpy.data.objects.new('root',None); s.collection.objects.link(root)
for o in sheets: o.parent=root
def frame(n):
    u=n/(N-1)
    wave=1-ss(.18,.5,u); cut=ss(.22,.4,u); fold=ss(.36,.68,u); steel=ss(.42,.7,u); view=ss(.62,.97,u)
    phi=PHI*(fold+.10*math.sin(math.pi*ss(.55,.78,u))*(fold))
    gap=-.004*(1-cut)+(PITCH-H)*(cut+.9*math.sin(math.pi*ss(.24,.62,u)))
    tot=0
    for k in range(3): tot=shape(k,phi,wave,gap,u*2.1,fold)
    th=lerp(.012,.05,steel)
    for k,o in enumerate(sheets): o.modifiers['sol'].thickness=th; o.modifiers['bev'].width=lerp(.0004,.009,steel)
    # drop, small bounce, rest
    d=(u-.62)/.16; hgt=lerp(1.5,1.25,ss(0,.6,u)) if d<0 else (1.25*(1-min(1,d)**2) if d<1 else .1*abs(math.sin((u-.78)/.05*math.pi))*max(0,1-(u-.78)/.1))
    root.location=(0,0,tot/2+hgt+.002)
    lean=(1-ss(.2,.62,u)); root.rotation_euler=(math.radians(-16*lean),math.radians(13*lean),math.radians(-28*(1-ss(.1,.66,u))))
    c=[lerp((.8,.8,.775)[i],INK[i]*.7,steel) for i in range(3)]; b['Base Color'].default_value=(*c,1); b['Roughness'].default_value=lerp(.7,.27,steel); b['Coat Weight'].default_value=lerp(0,1,steel); b['Metallic'].default_value=0
    key.data.energy=lerp(760,900,steel); fill.data.energy=lerp(150,260,steel); strip.data.energy=520*steel; strip2.data.energy=420*steel; bg=w.node_tree.nodes['Background'].inputs; bg[0].default_value=(1,lerp(.86,EMBER[1],steel),lerp(.78,EMBER[2],steel),1); bg[1].default_value=lerp(.42,.3,steel)
    az=lerp(-26,0,view)+10*math.sin(u*3)*(1-view); el=lerp(6,35,view); lens=lerp(50,400,view**1.6)
    tz=root.location.z
    span=lerp(7.9,7.2,ss(.5,.97,u))+1.5*math.sin(math.pi*ss(.16,.92,u))          # width of the frame in world units, held steady while the lens gets longer
    aim(cam,(0,0,lerp(tz,tot/2,view)),az,el,span*lens/36,lens)
for n in frames:
    frame(n); out(f'{OUT}/{n:03d}.png')
