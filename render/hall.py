# The things in the halls, drawn in the same hand as things.py but as big as buildings, so with seams, bolts and rounded edges.
# python3 render/hall.py [name ...]  ->  /home/claude/obj/<name>.glb   (then: node tools/3d/drawn.mjs)
import os, bpy, bmesh
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'things.py')).read().split('# ----------------------------------------------------------------')[0]
exec(SRC)
for n,c in dict(mist=(.42,.42,.41)).items(): m=bpy.data.materials.new(n); m.use_nodes=True; M[n]=m
def mesh(vs,fs,mat,**k):
    me=bpy.data.meshes.new('m'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o); return fin(o,mat,**k)
def smooth(p,n=6,cyc=True):
    out=[];L=len(p)
    for i in range(L if cyc else L-1):
        a,b,c,d=[p[(i+k)%L] if cyc else p[min(max(i+k,0),L-1)] for k in(-1,0,1,2)]
        for j in range(n):
            t=j/n; out.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in range(len(b))))
    return out if cyc else out+[p[-1]]
def ring(prof,mat,v=96,**k): # closed profile (r,z) turned round
    n=len(prof); vs=[(r*cos(2*pi*i/v),r*sin(2*pi*i/v),z) for i in range(v) for r,z in prof]
    return mesh(vs,[(i*n+j,((i+1)%v)*n+j,((i+1)%v)*n+(j+1)%n,i*n+(j+1)%n) for i in range(v) for j in range(n)],mat,**k)
def outline(w,h,r,m=10):
    r=min(r,w/2-1e-4,h/2-1e-4); c=rr(w,h,r,7); out=[]
    for i,a in enumerate(c):
        b=c[(i+1)%len(c)]; q=max(1,round(math.dist(a,b)/max(w,h)*m*2)); out+=[(a[0]+(b[0]-a[0])*j/q,a[1]+(b[1]-a[1])*j/q) for j in range(q)]
    return out
def slab(f,w,h,r,t,mat,b=.012,base=0): # a plate with soft edges, laid on any surface f(x,y,off)
    b=min(b,t*.9,h*.45); full=outline(w,h,r); n=len(full); rows=[]
    def row(d,s,o): rows.append([f(x*s*(w-2*d)/w,y*s*(h-2*d)/h,o) for x,y in full])
    for k in range(1,9): row(b,k/8,base+t)
    for k in range(1,5): a=pi/2*k/4; row(b*(1-sin(a)),1,base+t-b+b*cos(a))
    row(0,1,base)
    for k in range(7,0,-1): row(0,k/8,base)
    vs=[f(0,0,base+t)]+[p for q in rows for p in q]+[f(0,0,base)]; fs=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for k in range(len(rows)-1): fs+=[(1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+(i+1)%n,1+k*n+(i+1)%n) for i in range(n)]
    e=len(vs)-1; k=len(rows)-1; fs+=[(e,1+k*n+(i+1)%n,1+k*n+i) for i in range(n)]
    return mesh(vs,fs,mat)
flat=lambda ox,oy,oz:(lambda x,y,o:(ox+x,oy-o,oz+y)) # a wall that faces you
def bar(a,b,r,mat,v=20): a,b=Vector(a),Vector(b); d=b-a; return cyl(r,d.length,mat,tuple((a+b)/2),[math.degrees(q) for q in d.to_track_quat('Z','Y').to_euler()],min(.008,r*.4),v)

def helmet():
    A,B,C=.5,.6,.5
    def P(a,p):
        q=min(p,pi/2); e=max(0,p-pi/2); s=sin(q)**.94 if q>0 else 0; g=1+e*.1; return Vector((A*s*cos(a)*g,B*s*sin(a)*g,C*cos(q)-C*e))
    def S(a,p,o=0): d=.01; n=(P(a+d,p)-P(a-d,p)).cross(P(a,p+d)-P(a,p-d)); n=-n.normalized() if n.length>1e-9 else Vector((0,0,1)); return P(a,p)+n*o
    K=[(0,107),(42,107),(60,106),(80,82),(112,82),(134,109),(180,113)]
    def edge(a):
        x=abs((math.degrees(a)+90+180)%360-180)
        for (u,p),(w,q) in zip(K,K[1:]):
            if u<=x<=w: t=(x-u)/(w-u); t=t*t*(3-2*t); return R(p+(q-p)*t)
    N=160;Q=44; th=.032
    def shell(o,mat,cut=0):
        vs=[S(0,1e-4,o)];
        for j in range(1,Q+1):
            for i in range(N): a=2*pi*i/N; vs.append(S(a,(edge(a)-cut)*j/Q,o))
        fs=[(0,1+i,1+(i+1)%N) for i in range(N)]+[(1+(j-1)*N+i,1+j*N+i,1+j*N+(i+1)%N,1+(j-1)*N+(i+1)%N) for j in range(1,Q) for i in range(N)]
        return vs,fs
    v1,f1=shell(0,''); v2,f2=shell(-th,''); n=len(v1); e=1+(Q-1)*N
    mesh(v1+v2,f1+[tuple(n+i for i in f[::-1]) for f in f2]+[(e+i,n+e+i,n+e+(i+1)%N,e+(i+1)%N) for i in range(N)],'mist')
    v3,f3=shell(-.075,'',.06); mesh(v3+[v*.985 for v in v3],f3+[tuple(len(v3)+i for i in f[::-1]) for f in f3]+[(e+i,len(v3)+e+i,len(v3)+e+(i+1)%N,e+(i+1)%N) for i in range(N)],'ink')
    tr=[]; J=12 # rubber edge
    for i in range(N):
        a=2*pi*i/N; c=S(a,edge(a),-th/2); u=S(a,edge(a),1)-S(a,edge(a),0); w=(S(a,edge(a)+.02)-S(a,edge(a)-.02)).normalized()
        tr+=[c+u*(.026*cos(2*pi*j/J))+w*(.026*sin(2*pi*j/J)) for j in range(J)]
    mesh(tr,[(i*J+j,((i+1)%N)*J+j,((i+1)%N)*J+(j+1)%J,i*J+(j+1)%J) for i in range(N) for j in range(J)],'ink')
    def on(rel,p): return lambda x,y,o: S(R(rel-90)+x/.55,R(p)-y/.5,o)
    # goggles pushed up, their strap round the back
    h=.05; rs=[]
    for i in range(N):
        a=2*pi*i/N; rs+=[S(a,R(70)-y/.5,o) for y,o in((-h,-.004),(-h,.012),(-h+.01,.02),(h-.01,.02),(h,.012),(h,-.004))]
    mesh(rs,[(i*6+j,((i+1)%N)*6+j,((i+1)%N)*6+(j+1)%6,i*6+(j+1)%6) for i in range(N) for j in range(6)],'ink')
    def gog(x,y,o): return on(0,70)(x,y+(max(0,-y)*.62*math.exp(-(x/.13)**2)),o) # room for a nose
    slab(gog,.98,.35,.13,.075,'ink',.03); slab(gog,.84,.235,.09,.03,'ember',.022,.07)
    for s in(-1,1): slab(on(s*56,70),.07,.17,.02,.05,'steel',.012); slab(on(s*150,70),.05,.14,.015,.035,'steel',.01)
    # rails over the ears, pads, bolts, the dial at the back
    for s in(-1,1):
        slab(on(s*96,56),.40,.085,.03,.04,'ink',.012)
        for k in range(6): slab(on(s*96+(k-2.5)*6.6,56),.022,.06,.006,.014,'steel',.004,.038)
        for q,p in((58,97),(134,96),(76,40),(120,40)): slab(on(s*q,p),.034,.034,.017,.012,'steel',.005)
        slab(on(s*60,30),.2,.12,.03,.01,'ink',.005); slab(on(s*128,32),.2,.12,.03,.01,'ink',.005)
    slab(on(0,34),.13,.13,.03,.035,'steel',.01); slab(on(0,34),.07,.07,.02,.02,'ink',.008,.033)
    slab(on(180,98),.2,.1,.03,.03,'ink',.01); slab(on(180,98),.075,.075,.037,.05,'steel',.012,.02)

def radar():
    W=1.35; cz=1.72; Y=lambda x,z:-.40*(x/W)**2-.16*(z/.5)**2; H=lambda x:.5-.17*(x/W)**2
    for k in range(13): # the slats
        z=-.46+k*.92/12; w=W*min(1,math.sqrt(max(.05,(.5-abs(z))/.17)) if abs(z)>.33 else 1)
        slab(lambda x,y,o,z=z:(x,Y(x,z+y)-o,cz+z+y),2*w,.046,.012,.022,'ash',.006)
    for x in(-1.08,-.72,-.36,0,.36,.72,1.08): tube([(x,Y(x,z)+.03,cz+z) for z in[H(x)*q for q in(-1,-.5,0,.5,1)]],.024,'steel')
    fr=[(x,Y(x,H(x))-.01,cz+H(x)) for x in[W*q/6 for q in range(-6,7)]]; fr+=[(W,Y(W,z),cz+z) for z in(.15,0,-.15)]; fr+=[(x,Y(x,H(x))-.01,cz-H(x)) for x in[W*q/6 for q in range(6,-7,-1)]]; fr+=[(-W,Y(W,z),cz+z) for z in(-.15,0,.15)]
    tube(fr,.04,'mist',True)
    for z in(-.2,.2): tube([(x,Y(x,z)+.07,cz+z) for x in(-1.1,-.7,-.35,0,.35,.7,1.1)],.032,'ink')
    for s in(-1,1): bar((s*.8,Y(.8,-.2)+.07,cz-.2),(s*.17,.36,cz-.36),.024,'ink'); bar((s*.8,Y(.8,.2)+.07,cz+.2),(s*.17,.36,cz+.05),.024,'ink'); bar((s*.17,.06,cz+.2),(s*.17,.36,cz+.12),.024,'ink')
    box((.46,.4,.62),'mist',(0,.34,cz-.2),.04); box((.34,.02,.4),'ink',(0,.545,cz-.18),.008); [box((.28,.03,.018),'steel',(0,.555,cz-.32+k*.055),.005) for k in range(6)]
    # the horn that looks into it
    tube([(0,.2,cz-.52),(0,-.35,cz-.62),(0,-.86,cz-.42),(0,-.98,cz-.12)],.045,'ink'); 
    for s in(-1,1): bar((s*.62,Y(.62,-.42),cz-.42),(0,-.94,cz-.14),.014,'steel')
    ext([(-.2,-.0),(-.1,-.26),(.1,-.26),(.2,.0)],.24,'ember',(0,-.84,cz),None,.02); box((.22,.12,.26),'ember',(0,-1.13,cz),.025); box((.33,.012,.18),'ink',(0,-.838,cz),.004)
    # turntable, platform, tower
    cyl(.24,.24,'ink',(0,.12,cz-.6),bev=.03,v=72); cyl(.4,.09,'steel',(0,0,1.0),bev=.02,v=96); [cyl(.022,.03,'ink',(.34*cos(2*pi*i/16),.34*sin(2*pi*i/16),1.055),bev=.006,v=6) for i in range(16)]
    box((.3,.42,.12),'ink',(0,.12,1.07),.03)
    cyl(.66,.05,'mist',(0,0,.9),bev=.015,v=8*12); PZ=[2*pi*i/16 for i in range(16)]; [bar((.62*cos(a),.62*sin(a),.92),(.62*cos(a),.62*sin(a),1.12),.012,'steel',12) for a in PZ]; tor(.62,.016,'steel',(0,0,1.12),a=96); tor(.62,.011,'steel',(0,0,1.02),a=96)
    cyl(.46,.78,'ash',(0,0,.5),bev=.02,v=96,r2=.36); [cyl(r+.012,.028,'steel',(0,0,z),bev=.008,v=96) for r,z in((.448,.21),(.398,.6))]
    for i in range(8): a=pi/8+2*pi*i/8; ext([(0,0),(.2,0),(0,.22)],.03,'mist',(.4*cos(a),.4*sin(a),.12),(90,0,math.degrees(a)),.006)
    cyl(.72,.12,'ink',(0,0,.06),bev=.025,v=96); [cyl(.026,.04,'steel',(.63*cos(2*pi*i/24),.63*sin(2*pi*i/24),.13),bev=.008,v=6) for i in range(24)]
    f=flat(0,-.405,.36); slab(lambda x,y,o:f(x,y,o-y*.13),.26,.44,.03,.05,'ink',.012); slab(lambda x,y,o:f(x,y,o-y*.13),.21,.38,.02,.012,'mist',.006,.05); sph(.018,'steel',(.075,-.47,.36))
    for s in(-.1,.1): bar((.6,s,.1),(.6,s,1.12),.016,'steel')
    for k in range(9): bar((.6,-.1,.2+k*.085),(.6,.1,.2+k*.085),.011,'steel',12)

def engine():
    cz=1.3; T=dict(rot=(90,0,0),loc=(0,0,cz)); at=lambda r,a,z:(r*cos(a),-z,cz+r*sin(a))
    ring(smooth([(.79,-.35),(.79,.1),(.78,.45),(.765,.62),(.80,.74),(.93,.76),(1.0,.6),(1.045,.25),(1.03,-.1),(.95,-.42),(.90,-.46),(.86,-.45)],8),'ash',**T)
    ring(smooth([(.755,.60),(.775,.74),(.835,.835),(.905,.80),(.985,.645),(.99,.625),(.90,.70),(.83,.70)],8),'steel',v=128,**T)
    for z,r in((.18,1.048),(-.16,1.022)): ring([(r-.02,z-.006),(r+.002,z-.006),(r+.002,z+.006),(r-.02,z+.006)],'ink',v=128,**T)
    cyl(.79,.04,'ink',at(0,0,.12),(90,0,0),.005,96)
    # fan
    n=22
    for i in range(n):
        a=2*pi*i/n; vs=[];J=9
        for j in range(J+1):
            t=j/J; r=.2+t*.575; tw=R(28+34*t); c=.075+.055*sin(t*pi*.8)+.03*t; sw=.05*sin(t*pi)
            for u,w in((-1,0),(-.5,.012),(.3,.014),(1,.0),(.3,-.010),(-.5,-.008)):
                X=u*c*sin(tw)-w*cos(tw)*2+sw*t; Z=.38+u*c*cos(tw)+w*sin(tw)*2; vs.append((r*cos(a)-X*sin(a),-Z,cz+r*sin(a)+X*cos(a)))
        mesh(vs,[(j*6+k,j*6+(k+1)%6,(j+1)*6+(k+1)%6,(j+1)*6+k) for j in range(J) for k in range(6)]+[(5,4,3,2,1,0),tuple(J*6+k for k in range(6))],'steel',smooth=True)
    hp=smooth([(.255,.22),(.252,.42),(.21,.58),(.13,.71),(.04,.775),(.001,.782)],8,False); ring(hp+[(.001,.22)],'ember',v=96,**T)
    sp=[]
    for k in range(40):
        t=k/39; z=.50+t*.24; r=next(q[0]+(p[0]-q[0])*((z-q[1])/(p[1]-q[1]+1e-9)) for q,p in zip(hp,hp[1:]) if q[1]<=z<=p[1]); sp.append(at(r+.001,t*2*pi*1.15,z))
    tube(sp,.013,'ash')
    # core with its pipes
    cyl(.6,.75,'ink',at(0,0,-.72),(90,0,0),.02,96)
    for z,r in((-.5,.68),(-.74,.645),(-1.02,.66)):
        cyl(r,.045,'steel',at(0,0,z),(90,0,0),.008,96); [cyl(.016,.075,'ink',at(r-.03,2*pi*i/28,z),(90,0,0),.004,6) for i in range(28)]
    for i,(a,b,r) in enumerate(((20,34,.022),(28,42,.022),(62,50,.03),(105,128,.022),(140,124,.034),(170,184,.022),(205,216,.026),(238,224,.02),(300,288,.034),(330,342,.022),(338,350,.022))):
        a,b=R(a),R(b); m=(a+b)/2; tube([at(.6,a,-.5),at(.69,a,-.56),at(.70,a,-.66),at(.70,b,-.82),at(.695,b,-.95),at(.6,b,-1.03)],r,'steel' if i%3 else 'mist')
    for a,z,s in((255,-.63,(.3,.2,.12)),(278,-.86,(.24,.16,.14)),(8,-.88,(.2,.16,.1)),(190,-.62,(.2,.17,.1)),(84,-.88,(.26,.16,.1))): p=at(.655,R(a),z); box((s[0],s[1],s[2]),'mist',p,.02,(0,-(a-90),0))
    ring(smooth([(.60,-1.0),(.625,-1.08),(.60,-1.28),(.49,-1.56),(.47,-1.56),(.56,-1.28),(.57,-1.08)],8),'mist',**T)
    for z,r in((-1.2,.615),): ring([(r-.02,z-.008),(r+.006,z-.008),(r+.006,z+.008),(r-.02,z+.008)],'ink',**T)
    cyl(.55,.03,'ink',at(0,0,-1.16),(90,0,0),.005,96); ring(smooth([(.33,-1.16),(.32,-1.35),(.22,-1.62),(.07,-1.86),(.001,-1.89)],8,False)+[(.001,-1.16)],'steel',**T)
    # mount on top
    box((.2,.62,.16),'mist',(0,.12,cz+1.07),.03); [box((.3,.1,.07),'ink',(0,y,cz+1.165),.015) for y in(-.08,.3)]
    # stand
    def saddle(y,r,w): ext([(r*cos(R(a)),r*sin(R(a))) for a in range(200,341,5)]+[((r+w)*cos(R(a)),(r+w)*sin(R(a))) for a in range(340,199,-5)],.13,'ink',(0,y,cz),(90,0,0),.015)
    saddle(-.12,1.05,.09); saddle(.92,.665,.09)
    for s in(-1,1):
        box((.13,2.1,.13),'ink',(s*.82,.35,.2),.025)
        bar((s*.82,-.12,.24),(s*1.01,-.12,cz-.38),.045,'ink'); bar((s*.82,.92,.24),(s*.66,.92,cz-.28),.04,'ink'); bar((s*.82,.3,.24),(s*.97,-.08,cz-.52),.028,'steel'); bar((s*.82,.5,.24),(s*.7,.88,cz-.4),.028,'steel')
        for y in(-.55,1.25): cyl(.115,.09,'ink',(s*.82,y,.115),(0,90,0),.025,48); cyl(.05,.1,'steel',(s*.82,y,.115),(0,90,0),.012,32); box((.13,.16,.05),'steel',(s*.82,y,.25),.01)
    for y in(-.55,.35,1.25): box((1.6,.11,.1),'ink',(0,y,.2),.02)
    bar((0,-.12,.24),(0,-.12,cz-1.1),.05,'ink'); bar((0,.92,.24),(0,.92,cz-.72),.045,'ink')

def radio():
    box((1.24,.54,.86),'mist',(0,0,.53),.06,seg=5)
    for s in(-1,1):
        for z in(.17,.89): box((.17,.6,.17),'ink',(s*.56,0,z),.05,seg=4)
        for y in(-.18,.18): cyl(.06,.09,'ink',(s*.45,y,.045),None,.02,48)
        tube([(s*.63,-.0,.36),(s*.73,0,.38),(s*.745,0,.53),(s*.73,0,.68),(s*.63,0,.70)],.026,'steel'); [cyl(.045,.03,'ink',(s*.625,0,z),(0,90,0),.008,32) for z in(.36,.70)]
    # battery at the back
    box((.86,.12,.6),'ink',(0,.31,.53),.03); [box((.7,.03,.026),'mist',(0,.375,.35+k*.06),.008) for k in range(7)]; [box((.09,.05,.13),'steel',(s*.33,.37,.8),.012) for s in(-1,1)]
    f=lambda x,z:flat(x,-.265,z)
    slab(f(0,.53),.98,.68,.05,.03,'ink',.012)
    for x in(-.46,.46):
        for z in(.23,.83): cyl(.016,.014,'steel',(x,-.298,z),(90,0,0),.004,24)
    slab(f(-.2,.7),.44,.22,.03,.02,'steel',.01,.028); slab(f(-.2,.7),.38,.165,.015,.012,'glass',.005,.043)
    [slab(f(-.33+i*.022,.665),.013,.02+.011*i,.003,.003,'ash',.001,.054) for i in range(6)]; slab(f(-.12,.735),.15,.014,.004,.003,'ash',.001,.054); slab(f(-.12,.7),.15,.014,.004,.003,'ash',.001,.054); slab(f(-.15,.665),.09,.014,.004,.003,'ash',.001,.054)
    for i in range(4):
        for j in range(3): slab(f(-.365+i*.11,.47-j*.082),.088,.06,.016,.026,'ash',.009,.028)
    def knob(x,z,r,mat='steel'):
        cyl(r+.018,.012,'mist',(x,-.302,z),(90,0,0),.004,64); n=24; ext([(q*cos(a),q*sin(a)) for i in range(n) for a,q in((2*pi*i/n,r),(2*pi*(i+.28)/n,r),(2*pi*(i+.5)/n,r*.93),(2*pi*(i+.78)/n,r*.93))],.08,mat,(x,-.345,z),(90,0,0),.004,2); cyl(r*.8,.012,'ink',(x,-.388,z),(90,0,0),.004,48); box((r*.14,.014,r*.6),'ash',(x+r*.0,-.394,z+r*.42),.003)
    knob(.17,.72,.085); knob(.37,.72,.062); knob(.37,.545,.045)
    for k in range(7): slab(f(.17,.51-k*.038),.2,.017,.0085,.006,'steel',.003,.028)
    for x,z in((.33,.36),(.43,.36)): cyl(.038,.04,'steel',(x,-.31,z),(90,0,0),.008,48); cyl(.027,.05,'ink',(x,-.312,z),(90,0,0),.006,48)
    for k in range(3): cyl(.012,.02,'ash',(.27+k*.05,-.3,.455),(90,0,0),.005,24) if k else None
    # aerial
    cyl(.05,.06,'ink',(.46,.14,.99),bev=.015,v=48); cyl(.034,.1,'steel',(.46,.14,1.06),bev=.01,v=48); cyl(.022,.34,'ink',(.46,.14,1.26),bev=.006,v=32,r2=.017); cyl(.026,.03,'steel',(.46,.14,1.43),bev=.006,v=32); cyl(.013,.42,'ink',(.46,.14,1.65),bev=.004,v=24,r2=.01); sph(.022,'steel',(.46,.14,1.87))
    # handset on its rest
    for x in(-.33,.17): ext([(-.17,0),(.17,0),(.17,.13),(.11,.13),(.08,.075),(-.08,.075),(-.11,.13),(-.17,.13)],.09,'ink',(x-.05,-.02,.955),(90,0,90),.015)
    g=[(-.4,.0),(-.3,.045),(-.1,.075),(.1,.075),(.3,.045),(.4,.0),(.42,.055),(.36,.115),(.2,.155),(0,.165),(-.2,.155),(-.36,.115),(-.42,.055)]
    ext(smooth(g,6),.155,'ember',(-.13,-.02,1.075),(90,0,0),.035,5)
    for s in(-1,1): x=-.13+s*.365; cyl(.118,.12,'ember',(x,-.02,1.075),(0,s*9,0),.03,72); cyl(.1,.03,'ink',(x-s*.012,-.02,1.008),(0,s*9,0),.01,64)
    slab(lambda x,y,o:(-.13+x,-.0975-o,1.19+y),.2,.05,.02,.012,'ink',.005)
    # its cord
    p=smooth([(-.56,-.04,1.07),(-.70,-.10,1.0),(-.84,-.2,.72),(-.82,-.34,.36),(-.62,-.46,.17),(-.36,-.47,.16),(-.16,-.42,.2)],40,False); q=[];L=len(p); tn=34
    for i in range(0,L):
        t=(Vector(p[min(i+1,L-1)])-Vector(p[max(i-1,0)])).normalized(); u=t.cross(Vector((.2,1,.1))).normalized(); w=t.cross(u)
        q.append((Vector(p[i]),u,w))
    pts=[];m=tn*10
    for k in range(m+1):
        x=k/m*(L-1); i=min(int(x),L-2); d=x-i; c=q[i][0].lerp(q[i+1][0],d); e=min(1,k/14,(m-k)/14); a=2*pi*tn*k/m; pts.append(c+(q[i][1]*cos(a)+q[i][2]*sin(a))*.042*e)
    J=8;vs=[]
    for k,c in enumerate(pts):
        t=(pts[min(k+1,m)]-pts[max(k-1,0)]).normalized(); u=t.cross(q[min(int(k/m*(L-1)),L-1)][1]+Vector((.01,.02,.03))).normalized(); w=t.cross(u); vs+=[c+(u*cos(2*pi*j/J)+w*sin(2*pi*j/J))*.0125 for j in range(J)]
    mesh(vs,[(k*J+j,k*J+(j+1)%J,(k+1)*J+(j+1)%J,(k+1)*J+j) for k in range(m) for j in range(J)]+[tuple(range(J))[::-1],tuple(m*J+j for j in range(J))],'ink'); bar((-.16,-.42,.2),(-.16,-.27,.25),.03,'steel',32); cyl(.045,.03,'steel',(-.16,-.31,.24),(90,0,0),.008,32)

if __name__=='__main__':
    for n in sys.argv[1:] or ['helmet','radar','engine','radio']:
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        parts.clear(); globals()[n]()
        for o in parts:
            b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()
        bpy.ops.object.select_all(action='DESELECT')
        for o in parts: o.select_set(True)
        bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=n; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        print(n,len(o.data.polygons),[round(x,2) for x in o.dimensions],flush=True)
        bpy.ops.export_scene.gltf(filepath=f'/home/claude/obj/{n}.glb',export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_texcoords=False)
