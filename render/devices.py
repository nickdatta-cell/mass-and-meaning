# The things in the halls as quiet gray devices: one family, one designer. Satin shell, hair lines, black screens, spun metal, one orange idea each.
# python3 render/devices.py [name ...]  ->  /home/claude/obj/d-<name>.glb   (then: node tools/3d/clay.mjs /home/claude/obj <name ...>)
import os,sys
NAMES=[a for a in sys.argv[1:]]; sys.argv=[sys.argv[0],'--device']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hall.py')).read().split("if __name__=='__main__':")[0])
X9=(90,0,0); YR=(0,90,0) # lie along y, lie along x
def block(w,d,h,r,mat,loc,bev=.045,seg=5,rot=None): return ext(rr(w,d,r,10),h,mat,loc,rot,bev,seg) # rounded in plan
def wave(f,cx,cy,w,n,H,seed=1.9): # sound, drawn
    p=w/n
    for i in range(n):
        u=(i+.5)/n; h=H*(.07+.55*abs(sin(i*seed)*cos(i*.55))*math.exp(-((u-.33)/.16)**2)+.75*abs(cos(i*1.3))*math.exp(-((u-.66)/.1)**2)+.08*abs(sin(i*2.3)))
        slab(lambda x,y,o:f(cx-w/2+(i+.5)*p+x,cy+y,o),p*.5,max(h,p*.5),p*.22,.0014,'ember',.0005)
def glass(F,x,y,w,h,r=.034): slab(lambda a,b,o:F(x+a,y+b,o),w,h,r,.006,'glass',.004); return lambda a,b,o:F(x+a,y+b,o+.006)
def dial(F,x,y,r,t=.05,tick=True):
    seam(F,circ(x,y,r+.008),.009,cyc=True); cyl(r,t,'alu',tuple(F(x,y,t/2-.005)),FR,.01,120); spun(r-.008,lambda a,b,o:F(x+a,y+b,o),o0=t-.0045)
    if tick: slab(lambda a,b,o:F(x+a,y+r*.76+b,o+t-.004),max(.007,r*.035),r*.24,.003,.003,'dark',.001)
FR=X9
def key(F,x,y,w=.112,h=.108,mat='shell',t=.022,d=.009): dish(lambda a,b,o:F(x+a,y+b,o),w,h,min(w,h)*.24,t,mat,d); seam(F,[(a+x,b+y) for a,b in outline(w+.012,h+.012,min(w,h)*.24+.006)],.005,cyc=True)
def grid(F,x,y,w,h,p=.0305,r=.0088): nx=int(w/p);ny=int(h/p); dots(F,[(x+(i-(nx-1)/2)*p,y+(j-(ny-1)/2)*p) for i in range(nx) for j in range(ny)],r,v=14)
def knurled(c,r,h,mat,rot=None,n=48): ext([(q*cos(a),q*sin(a)) for i in range(n) for a,q in((2*pi*i/n,r),(2*pi*(i+.4)/n,r),(2*pi*(i+.5)/n,r*.95),(2*pi*(i+.9)/n,r*.95))],h,mat,c,rot,.003,1)
def sweep(pts,rad,mat,J=20): # a tube whose thickness may change: rad(k 0..1, length so far)
    pts=[Vector(p) for p in pts]; n=len(pts); vs=[]; L=0; u=None
    for i,p in enumerate(pts):
        t=(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized(); u=(u-t*u.dot(t)).normalized() if u else t.orthogonal().normalized(); w=t.cross(u); L+=(p-pts[i-1]).length if i else 0; r=rad(i/(n-1),L); vs+=[p+(u*cos(2*pi*j/J)+w*sin(2*pi*j/J))*r for j in range(J)]
    return mesh(vs,[(k*J+j,k*J+(j+1)%J,(k+1)*J+(j+1)%J,(k+1)*J+j) for k in range(n-1) for j in range(J)]+[tuple(range(J))[::-1],tuple((n-1)*J+j for j in range(J))],mat)
def proj(o,ax,sg): # draw on whatever shape is there: straight onto it from outside
    from mathutils.bvhtree import BVHTree
    bpy.context.view_layer.update(); W=o.matrix_world; T=BVHTree.FromPolygons([W@v.co for v in o.data.vertices],[tuple(q.vertices) for q in o.data.polygons]); last=[Vector((0,0,0)),Vector((0,0,1))]
    def f(a,b,off):
        O=Vector((sg*5,a,b)) if ax=='x' else Vector((a,sg*5,b)); d=Vector((-sg,0,0)) if ax=='x' else Vector((0,-sg,0)); h=T.ray_cast(O,d)
        if h[0] is None: return last[0]+last[1]*off
        n=h[1] if h[1].dot(d)<0 else -h[1]; last[0],last[1]=h[0],n; return h[0]-d*off
    return f
def back(y,z,w,h,n=7): # a ribbed panel at the back
    B=lambda a,b,o:(-a,y+o,z+b); slab(B,w,h,min(w,h)*.1,.03,'slate',.012); [slab(lambda a,b,o,k=k:B(a,(k-(n-1)/2)*h*.8/n+b,o+.03),w*.82,h*.32/n,h*.15/n,.01,'slate',.004) for k in range(n)]
def hose(path,r,mat,p=.036): return sweep(smooth(path,50,False),lambda k,L:r*(1+.13*cos(2*pi*L/p)),mat)
def pipe(path,r,mat): return sweep(smooth(path,16,False),lambda k,L:r,mat)
def wheel(c,r,w,s=1,hub='alu',tread=0): # stands along y, s = the side that shows
    x,y,z=c; e=w*.32; ring(smooth([(r*.62,-w/2),(r-e,-w/2),(r-e*.12,-w/2+e*.5),(r,0),(r-e*.12,w/2-e*.5),(r-e,w/2),(r*.62,w/2)],6),'dark',loc=c,rot=X9)
    if tread:
        for i in range(tread): a=2*pi*i/tread; box((r*.05,w*1.0,r*.14),'dark',(x+(r-.004)*cos(a),y,z+(r-.004)*sin(a)),r*.012,(0,90-math.degrees(a)+90,0),1)
    cyl(r*.66,w*.8,'shell',c,X9,.012,72); f=lambda a,b,o:(x+a,y-s*(w*.4+o),z+b); seam(f,circ(0,0,r*.52),.006,cyc=True); cyl(r*.3,w*.1,hub,(x,y-s*w*.42,z),X9,.008,72); spun(r*.27,f,o0=w*.08)
def ecg(f,x0,x1,y,H,n=3,w=.01):
    P=[]; W=(x1-x0)/n
    for k in range(n): P+=[(x0+W*(k+a),y+H*b) for a,b in((0,0),(.28,0),(.34,.12),(.40,0),(.46,-.14),(.54,1),(.62,-.42),(.68,0),(.78,.18),(.88,0))]
    P.append((x1,y)); seam(f,P,w,'ember',.0016)

# ---------------------------------------------------------------- defense
def helmet():
    A,B,C,Z=.5,.58,.53,1.06
    P=lambda a,p:Vector((A*sin(p)*cos(a),B*sin(p)*sin(a),Z+C*cos(p)))
    def S(a,p,o=0): n=Vector((sin(p)*cos(a)/A,sin(p)*sin(a)/B,cos(p)/C)).normalized(); return P(a,p)+n*o
    K=[(0,92),(40,92),(66,142),(110,142),(180,132)]
    def edge(a):
        x=abs((math.degrees(a)+90+180)%360-180)
        for (u,p),(w,q) in zip(K,K[1:]):
            if u<=x<=w: t=(x-u)/(w-u); t=t*t*(3-2*t); return R(p+(q-p)*t)
    N=160;Q=46;th=.035; g=lambda o:[S(0,1e-4,o)]+[S(2*pi*i/N,edge(2*pi*i/N)*j/Q,o) for j in range(1,Q+1) for i in range(N)]; fs=[(0,1+i,1+(i+1)%N) for i in range(N)]+[(1+(j-1)*N+i,1+j*N+i,1+j*N+(i+1)%N,1+(j-1)*N+(i+1)%N) for j in range(1,Q) for i in range(N)]
    v1,v2=g(0),g(-th); n=len(v1); e=1+(Q-1)*N; mesh(v1+v2,fs+[tuple(n+i for i in f[::-1]) for f in fs]+[(e+i,n+e+i,n+e+(i+1)%N,e+(i+1)%N) for i in range(N)],'shell')
    sweep([S(2*pi*i/N,edge(2*pi*i/N),-th/2) for i in range(N+1)],lambda k,L:.024,'slate',12); sph(.44,'dark',(0,.01,Z-.01),(1,1.16,1.05),u=64,v=40)
    on=lambda rel,p:(lambda x,y,o:S(R(rel-90)+x/.55,R(p)-y/.53,o))
    slab(on(0,66),1.32,.52,.2,.03,'slate',.014); slab(on(0,66),1.24,.45,.17,.045,'glass',.03,.02); G=lambda x,y,o:on(0,66)(x,y,o+.0655); wave(G,-.16,.03,.5,26,.16); dots(G,[(.16+i*.02,.03) for i in range(16)],.0036,'ember',.0015,10); [slab(lambda x,y,o,i=i:G(.38+i*.032+x,.10+y,o),.02,.012,.002,.0012,'ember',.0005) for i in range(3)]
    seam(on(180,0),[]) if False else None
    for s in(-1,1):
        f=on(s*92,86); cyl(.125,.05,'shell',tuple(f(0,0,.012)),YR,.012,96); cyl(.128,.012,'ember',tuple(f(0,0,.028)),YR,.003,96); spun(.108,f,o0=.04); cyl(.112,.02,'alu',tuple(f(0,0,.03)),YR,.004,96)
        seam(on(s*128,60),line((0,-.5),(0,.3)),.006); grid(on(s*150,92),0,0,.22,.2,.026,.0075)
    seam(lambda x,y,o:S(x,R(30),o),[(2*pi*i/N,0) for i in range(N)],.012,cyc=True)
    # mask, valve, hose
    sph(.2,'shell',(0,-.5,Z-.2),(.95,1.0,1.02),u=72,v=44); cyl(.105,.1,'slate',(0,-.7,Z-.2),X9,.02,96); F=flat(0,-.75,Z-.2); spun(.085,F,o0=.004); seam(F,circ(0,0,.092),.008,'ember',.003,cyc=True)
    for s in(-1,1): pipe([(s*.17,-.52,Z-.16),(s*.33,-.44,Z-.12),(s*.43,-.26,Z-.09)],.022,'slate'); cyl(.05,.05,'alu',(s*.19,-.58,Z-.25),(0,s*62,0),.01,48)
    hose([(0,-.62,Z-.35),(.02,-.70,Z-.50),(.08,-.74,Z-.68),(.17,-.66,Z-.83),(.2,-.52,Z-.9)],.052,'ember')
    # what it stands on
    cyl(.17,.62,'slate',(0,.02,.48),None,.02,72); block(.98,.98,.17,.3,'shell',(0,-.05,.125)); [cyl(.07,.05,'dark',(x,y,.025),None,.01,36) for x in(-.33,.33) for y in(-.38,.28)]; cyl(.075,.05,'alu',(.2,-.5,Z-.86),None,.012,48); H=flat(0,-.54,.125); wave(glass(H,-.2,0,.3,.085,.02),0,0,.24,18,.06); cyl(.02,.012,'ember',tuple(H(.03,0,.004)),X9,.003,40)

def radar():
    block(1.3,.86,.86,.12,'shell',(0,0,.53),.05); F=flat(0,-.43,.53); [box((.17,.09,.08),'dark',(x,y,.05),.012) for x in(-.44,.44) for y in(-.28,.28)]
    c=(-.24,.05); r=.31; seam(F,circ(*c,r+.02),.009,cyc=True); cyl(r+.012,.02,'slate',tuple(F(*c,.004)),X9,.006,120); cyl(r,.02,'glass',tuple(F(*c,.008)),X9,.006,120); G=lambda x,y,o:F(c[0]+x,c[1]+y,o+.018)
    for q in(.33,.62,.9): seam(G,circ(0,0,r*q),.0045,'ember',.001,cyc=True)
    seam(G,line((0,0),(r*.9*cos(.9),r*.9*sin(.9))),.012,'ember',.0016); dots(G,[(-.12,.09),(.07,-.14),(-.17,-.07)],.012,'ember',.0016,20); dots(G,[(r*.96*cos(R(a)),r*.96*sin(R(a))) for a in range(0,360,15)],.003,'ember',.0012,8)
    dial(F,.41,.21,.13); [key(F,.31+i*.10,-.03,.082,.08) for i in range(3)]; grid(F,.41,-.24,.34,.24,.028,.008); cyl(.022,.012,'ember',tuple(F(.17,.33,.004)),X9,.003,48)
    for s in(-1,1): seam(lambda x,y,o,s=s:(s*(.65+o),.12+x,.53+y),line((0,-.38),(0,.38)))
    slab(lambda x,y,o:(-x,.43+o,.53+y),1.0,.62,.05,.03,'slate',.012); [slab(lambda x,y,o,k=k:(-x,.46+o,.33+k*.05+y),.84,.02,.01,.01,'slate',.004) for k in range(9)]
    cyl(.31,.07,'slate',(0,0,.985),None,.015,120); cyl(.27,.05,'alu',(0,0,1.03),None,.012,120); knurled((0,0,1.075),.2,.08,'slate',n=72); cyl(.09,.24,'alu',(0,.02,1.2),None,.012,64)
    cz=1.62; Y=lambda x,z:.06-.34*(x/1.15)**2-.10*(z/.4)**2; A=lambda x,y,o:(x,Y(x,y)-o,cz+y)
    slab(A,2.3,.82,.2,.055,'shell',.024); T=lambda x,y,o:A(x,y,o+.055); grid(T,0,0,1.96,.56,.046,.0125); seam(T,outline(2.12,.68,.15,30),.006,cyc=True)
    Bk=lambda x,y,o:(-x,Y(x,y)+.002+o,cz+y); [slab(lambda x,y,o,q=q:Bk(q+x,y,o),.035,.66,.015,.03,'slate',.008) for q in(-.8,-.4,.4,.8)]; box((.4,.2,.4),'slate',(0,.16,cz-.12),.04,seg=5)
    pipe([(0,.05,1.18),(0,-.35,1.12),(0,-.72,1.2),(0,-.86,1.42),(0,-.86,1.55)],.03,'slate'); block(.24,.2,.2,.05,'ember',(0,-.86,1.64),.03); 

# ---------------------------------------------------------------- automotive
def car():
    W=.92; side=smooth([(-1.06,.24),(-1.13,.42),(-1.08,.58),(-.78,.67),(-.3,.715),(.3,.72),(.8,.70),(1.06,.62),(1.12,.45),(1.05,.24),(.6,.20),(-.6,.20)],8); ext(side,W,'shell',(0,0,0),X9,.11,8)
    body=parts[-1]; cab=smooth([(-.70,.64),(-.42,.96),(-.12,1.08),(.28,1.09),(.62,.98),(.88,.66),(.1,.60)],8); ext(cab,W-.14,'glass',(0,0,0),X9,.12,8)
    cabin=parts[-1]
    Zr=lambda x:1.105-.30*(x-.1)**2; slab(lambda x,y,o:(x+.1,y,Zr(x+.1)+o-.012),.86,.62,.16,.03,'shell',.02)
    for s in(-1,1):
        f=lambda x,z,o,s=s:(x,-s*(W/2+o),z)
        for x in(-.68,.68): cyl(.262,.03,'dark',(x,-s*(W/2-.012),.262),X9,.004,96); wheel((x,-s*(W/2-.05),.235),.235,.17,s)
        seam(f,[(-.36,.28),(-.40,.45),(-.38,.60)],.006); seam(f,[(.36,.28),(.38,.45),(.38,.60)],.006); seam(f,line((-.36,.28),(.36,.28)),.006); slab(lambda x,y,o:f(.24+x,.53+y,o),.12,.022,.011,.01,'alu',.004)
    N,T=proj(body,'x',-1),proj(body,'x',1); slab(lambda x,y,o:N(x,.50+y,o),.70,.10,.05,.012,'glass',.005); [slab(lambda x,y,o,s=s:N(s*.24+x,.50+y,o+.012),.13,.03,.014,.004,'alu',.0015) for s in(-1,1)]; grid(lambda x,y,o:N(x,.335+y,o),0,0,.5,.08,.028,.008)
    slab(lambda x,y,o:T(x,.53+y,o),.68,.045,.022,.014,'ember',.006); slab(lambda x,y,o:T(x,.36+y,o),.3,.09,.02,.008,'slate',.003)
    for s in(-1,1): G=proj(cabin,'y',-s); slab(lambda x,y,o:G(.10+x,.88+y,o),.05,.40,.012,.012,'shell',.004); seam(proj(body,'y',-s),line((-.98,.40),(-.98,.40)),.0001) if False else None
    sph(.012,'ember',(.42,0,1.12)); bar((.42,0,1.07),(.42,0,1.12),.006,'alu')

def steering():
    c=1.12; pts=rr(1.36,1.12,.46,14); tl=lambda x,z,o=0:(x,-.42-o+.18*(z/.56),c+z) # leans back a little
    p=[tl(*q) for q in pts]; sweep(p+[p[0]],lambda k,L:.07,'slate',24)
    for s in(-1,1): sweep([tl(*q,.0) for q in sorted([q for q in pts if s*q[0]>.3 and abs(q[1])<.33],key=lambda q:q[1])],lambda k,L:.0765,'shell',24)
    slab(tl,.74,.46,.13,.06,'shell',.028); slab(lambda x,y,o:tl(x,y,-.10+o),.70,.42,.12,.11,'slate',.03)
    for a,b in(((-.3,.03),(-.64,.03)),((.3,.03),(.64,.03)),((0,-.15),(0,-.55))): slab(lambda x,y,o,a=a,b=b:tl((a[0]+b[0])/2+x,(a[1]+b[1])/2+y,o-.045),abs(a[0]-b[0])+.07 or .1,abs(a[1]-b[1])+.12,.03,.06,'alu',.014)
    T=lambda x,y,o:tl(x,y,o+.06); wave(glass(T,0,.095,.46,.17,.03),0,0,.38,30,.12); key(T,-.27,-.10,.1,.1); key(T,.27,-.10,.1,.1); dial(T,0,-.10,.085,.035); [key(T,s*.145,-.10,.075,.075) for s in(-1,1)]
    for s in(-1,1): knurled(tuple(tl(s*.315,.095,.065)),.045,.03,'ember',YR,32); pipe([tl(s*.2,.08,-.12),tl(s*.42,.2,-.16),tl(s*.6,.24,-.16)],.018,'slate'); sph(.03,'shell',tl(s*.62,.245,-.16),(1.6,1,1))
    FRc=[(0,-.33,c),(0,-.1,c-.06),(0,.16,c-.22),(0,.22,.5),(0,.22,.2)]; pipe(FRc,.085,'slate'); cyl(.12,.05,'alu',(0,.22,.28),None,.01,72)
    block(1.0,.86,.2,.24,'shell',(0,.0,.16)); [cyl(.065,.06,'dark',(x,y,.03),None,.01,36) for x in(-.34,.34) for y in(-.28,.28)]; H=flat(0,-.43,.16); grid(H,-.13,0,.4,.1); cyl(.022,.012,'ember',tuple(H(.2,0,.004)),X9,.003,40)

def seat():
    block(.98,.98,.12,.16,'slate',(0,.02,.2),.03); [box((.09,1.05,.07),'alu',(x,.02,.1),.015) for x in(-.33,.33)]; [box((.16,.12,.07),'dark',(x,y,.035),.015) for x in(-.33,.33) for y in(-.4,.44)]
    block(.62,.86,.2,.12,'shell',(0,-.03,.38),.075,6); [block(.2,.92,.32,.09,'shell',(s*.40,-.02,.42),.085,6) for s in(-1,1)]; U=lambda x,y,o:(x,-.05+y,.48+o); [seam(U,line((-.27,y),(.27,y)),.006,'dark',.003) for y in(-.28,-.1,.08,.26)]
    a=R(12); bk=lambda x,y,o:(x,.36+y*sin(a)-o*cos(a),.5+y*cos(a)+o*sin(a)) # the back, leaning
    slab(lambda x,y,o:bk(x,.52+y,o-.09),.66,1.06,.16,.2,'shell',.08); [slab(lambda x,y,o,s=s:bk(s*.40+x,.44+y,o-.09),.22,.92,.1,.29,'shell',.1) for s in(-1,1)]; slab(lambda x,y,o:bk(x,.5+y,o-.17),.86,.98,.18,.1,'slate',.04)
    [seam(lambda x,y,o:bk(x,y,o+.11),line((-.24,y),(.24,y)),.006,'dark',.004) for y in(.22,.4,.58,.76)]; [bar(bk(s*.1,1.0,0),bk(s*.1,1.18,0),.018,'alu') for s in(-1,1)]; slab(lambda x,y,o:bk(x,1.27+y,o-.08),.46,.26,.1,.17,'shell',.07); seam(lambda x,y,o:bk(x,1.27+y,o+.09),outline(.34,.15,.05,20),.005,cyc=True)
    st=smooth([bk(.34,1.0,.13),bk(.2,.72,.145),bk(-.02,.42,.13),bk(-.22,.17,.17),(-.36,.18,.60)],14,False); n=len(st); vs=[]
    for i,p in enumerate(st):
        p=Vector(p); t=(Vector(st[min(i+1,n-1)])-Vector(st[max(i-1,0)])).normalized(); w=t.cross(Vector((0,-1,.2))).normalized()*.036; nn=w.cross(t).normalized()*.007; vs+=[p-w-nn,p+w-nn,p+w+nn,p-w+nn]
    mesh(vs,[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(n-1) for j in range(4)]+[(3,2,1,0),tuple((n-1)*4+j for j in range(4))],'ember'); box((.06,.1,.13),'dark',(-.40,.15,.58),.02)
    P=lambda x,y,o:(.5+o,x,.42+y); slab(lambda x,y,o:P(x-.05,y,o-.01),.5,.17,.06,.03,'slate',.01); global FR; FR=YR; dial(lambda x,y,o:P(x-.2,y,o+.02),0,0,.058,.03); FR=X9; [key(lambda x,y,o:P(x,y,o+.02),-.04+i*.1,0,.08,.08) for i in range(2)]

def carkey():
    block(.92,.62,.2,.2,'shell',(0,0,.17)); [cyl(.055,.06,'dark',(x,y,.03),None,.01,36) for x in(-.3,.3) for y in(-.18,.18)]; H=flat(0,-.31,.17); wave(glass(H,-.1,0,.34,.09,.02),0,0,.28,20,.06); cyl(.02,.012,'ember',tuple(H(.18,0,.004)),X9,.003,40); block(.6,.32,.06,.12,'slate',(0,0,.28),.02)
    ext(smooth([(-.27,.3),(-.34,.62),(-.37,.95),(-.30,1.25),(-.12,1.38),(.12,1.38),(.30,1.25),(.37,.95),(.34,.62),(.27,.3)],8),.24,'shell',(0,0,0),X9,.075,7); F=flat(0,-.12,0)
    seam(lambda x,y,o:(x,-.0,y),[]) if False else None; ecg(glass(F,0,1.06,.42,.24,.06),-.16,.16,-.02,.07,2,.008); key(F,-.115,.79,.19,.17,'shell'); key(F,.115,.79,.19,.17,'shell'); key(F,0,.585,.25,.16,'ember',.026,.012)
    [dots(F,q,.006) for q in([(-.115+.03*cos(R(a)),.79+.03*sin(R(a))) for a in range(0,360,45)],[(.115+(i-1)*.03,.79) for i in range(3)])]; grid(F,0,.42,.2,.09,.028,.008)
    back(.12,.84,.36,.52,8)
    tor(.17,.024,'alu',(0,0,1.52),X9,a=80,b=20); cyl(.05,.1,'slate',(0,0,1.385),None,.012,48)
    box((.09,.045,.62),'alu',(.62,-.02,.62),.012,(0,0,0)) if False else None

# ---------------------------------------------------------------- technology
def headphones():
    z=.52; R1=.62; arc=lambda r,a0,a1,n=60:[(r*cos(R(a0+(a1-a0)*i/n)),r*sin(R(a0+(a1-a0)*i/n))) for i in range(n+1)]
    ext(arc(R1+.045,-6,186)+arc(R1,186,-6),.2,'shell',(0,0,z+.24),X9,.02,4); ext(arc(R1-.004,35,145)+arc(R1-.06,145,35),.17,'slate',(0,0,z+.24),X9,.026,5); T=lambda x,y,o:((R1+.045+o)*sin(x/R1),y,z+.24+(R1+.045+o)*cos(x/R1)); seam(T,line((-.8,0),(.8,0),40),.006); [dots(T,[(s*.95,(i-1)*.03) for i in range(3)],.008) for s in(-1,1)]
    for s in(-1,1):
        x=s*R1; box((.05,.12,.34),'alu',(x+s*.022,0,z+.12),.015); cyl(.36,.17,'shell',(x,0,z-.12),YR,.05,120,seg=6); tor(.255,.085,'slate',(x-s*.12,0,z-.12),YR,a=96,b=24); cyl(.22,.02,'dark',(x-s*.1,0,z-.12),YR,.004,72)
        f=lambda a,b,o,s=s:(s*(R1+.085+o),a,z-.12+b); cyl(.268,.02,'ember',tuple(f(0,0,.0)),YR,.006,120); cyl(.25,.04,'alu',tuple(f(0,0,.005)),YR,.01,120); spun(.24,f,o0=.026); dots(f,[(.31*cos(R(a)),.31*sin(R(a))) for a in range(-150,-20,10)],.0085)
        cyl(.03,.03,'dark',(x,-.1,z-.47),None,.006,32)
    pipe([(-R1-.02,-.24,z-.3),(-R1+.02,-.5,z-.28),(-R1+.2,-.68,z-.24)],.016,'alu'); sph(.045,'dark',(-R1+.22,-.70,z-.24),(1.5,1,1)); block(.0001,.0001,.0001,.00001,'dark',(0,0,0)) if False else None
    block(1.62,.62,.09,.24,'shell',(0,0,-.035),.03); H=flat(0,-.31,-.035); [box((.16,.1,.05),'dark',(x,y,-.1),.01) for x in(-.55,.55) for y in(-.18,.18)]

def robot():
    [block(.27,.4,.13,.1,'dark',(s*.24,-.04,.065),.03) for s in(-1,1)]; [hose([(s*.22,0,.12),(s*.21,0,.24),(s*.2,0,.36)],.066,'slate',.04) for s in(-1,1)]
    block(.94,.62,.72,.16,'shell',(0,0,.70),.06,6); F=flat(0,-.31,.70); dial(F,.2,.09,.15); wave(glass(F,-.2,.17,.34,.16,.028),0,0,.28,20,.11); [key(F,-.31+i*.11,-.0,.085,.08) for i in range(3)]; grid(F,0,-.2,.72,.16)
    cyl(.17,.07,'slate',(0,0,1.09),None,.015,96); knurled((0,0,1.14),.14,.06,'alu',n=60)
    block(1.02,.70,.66,.2,'shell',(0,0,1.50),.09,8); f=flat(0,-.35,1.50); g=glass(f,0,.0,.76,.42,.13); [slab(lambda x,y,o,s=s:g(s*.17+x,.035+y,o),.085,.15,.042,.004,'ember',.0015) for s in(-1,1)]; dots(g,[((i-3)*.028,-.115+.012*abs(i-3)**1.4*.5) for i in range(7)],.0065,'ember',.0015,12)
    for s in(-1,1):
        cyl(.15,.09,'slate',(s*.54,0,1.5),YR,.015,96); global FR; FR=YR; spun(.12,lambda a,b,o,s=s:(s*(.592+o),a,1.5+b),o0=.004); cyl(.132,.012,'ember',(s*.582,0,1.5),YR,.003,96); FR=X9
        cyl(.11,.1,'alu',(s*.51,0,.92),YR,.015,72); hose([(s*.54,0,.92),(s*.70,-.02,.86),(s*.76,-.08,.70),(s*.74,-.2,.56)],.056,'slate',.036); cyl(.085,.09,'shell',(s*.735,-.235,.515),(60,0,0),.02,64); [box((.035,.05,.16),'slate',(s*.735+q*.055,-.30,.43),.014,(35,0,0)) for q in(-1,1)]
    back(.31,.70,.62,.46); back(.35,1.5,.5,.3,5)
    cyl(.05,.05,'slate',(.24,.05,1.85),None,.01,48); cyl(.013,.26,'alu',(.24,.05,1.99),None,.003,24); sph(.045,'ember',(.24,.05,2.13))

def computer():
    block(1.3,1.02,1.06,.13,'shell',(0,.12,.68),.075,6); block(1.06,.8,.1,.12,'slate',(0,.12,.11),.03); [box((.17,.1,.07),'dark',(x,y,.035),.012) for x in(-.4,.4) for y in(-.2,.44)]
    F=flat(0,-.39,.68); slab(lambda x,y,o:F(x,.10+y,o-.004),1.10,.76,.11,.014,'slate',.006); sc=lambda x,y,o:F(x,.10+y,o+.008+.03*max(0,1-(x/.5)**4)*max(0,1-(y/.335)**4)); slab(sc,1.0,.67,.09,.012,'glass',.008); g=lambda x,y,o:sc(x,y,o+.012)
    for j,(q,L) in enumerate(((0,(.20,.09,.26)),(0,(.12,.30)),(.06,(.24,.10,.16)),(.06,(.09,.2)),(0,(.16,)))):
        x=-.41+q
        for l in L: slab(lambda a,b,o,x=x,l=l:g(x+l/2+a,.23-j*.075+b,o),l,.022,.004,.0016,'ember',.0005); x+=l+.03
    slab(lambda a,b,o:g(-.39+a,-.17+b,o),.032,.05,.004,.0016,'ember',.0005); wave(g,.23,-.16,.34,22,.16)
    dial(F,.44,-.40,.075,.04); [key(F,.18+i*.1,-.40,.075,.07) for i in range(2)]; slab(lambda x,y,o:F(-.32+x,-.40+y,o),.46,.03,.014,.003,'dark',.001); cyl(.018,.012,'ember',tuple(F(-.01,-.40,.004)),X9,.003,40)
    for s in(-1,1): grid(lambda x,y,o,s=s:(s*(.65+o),.2+x,.85+y),0,0,.4,.3,.034,.0095)
    back(.63,.72,.9,.66,9)
    a=R(7); kb=lambda x,y,o:(x,-.86+y*cos(a)-o*sin(a),.115+y*sin(a)+o*cos(a)); slab(lambda x,y,o:kb(x,y,o-.07),1.3,.52,.07,.09,'shell',.03); [box((.12,.05,.04),'dark',(x,-.7,.035),.01) for x in(-.5,.5)]; box((1.1,.05,.04),'dark',(0,-1.06,.02),.01); KT=lambda x,y,o:kb(x,y,o+.02)
    for j in range(4):
        for i in range(11 if j<3 else 0): dish(lambda x,y,o:KT(-.545+i*.109+x,.17-j*.105+y,o),.094,.092,.02,.028,'ember' if (i,j)==(10,0) else 'slate' if i in(0,10) else 'shell',.008)
    dish(lambda x,y,o:KT(x,-.155+y,o),.62,.085,.02,.028,'shell',.006); [dish(lambda x,y,o,s=s:KT(s*.46+x,-.155+y,o),.24,.085,.02,.028,'slate',.006) for s in(-1,1)]

def camera(): # looks left; the reels face you
    z=1.32; [bar((0,0,z-.28),(p[0],p[1],.03),.03,'slate') for p in((-.62,-.30,0),(.62,-.30,0),(0,.62,0))]; [sph(.05,'dark',(p[0]*1.01,p[1]*1.01,.04)) for p in((-.62,-.30),(.62,-.30),(0,.62))]; cyl(.12,.1,'alu',(0,0,z-.31),None,.015,72); knurled((0,0,z-.25),.15,.05,'slate')
    block(1.0,.44,.5,.07,'shell',(0,0,z+.02),.045,6); F=flat(0,-.22,z+.02); wave(glass(F,-.19,.09,.42,.2,.03),0,0,.35,26,.14); dial(F,.27,.07,.14); [key(F,-.33+i*.13,-.13,.1,.09,'ember' if i==0 else 'shell') for i in range(3)]; grid(F,.27,-.165,.28,.09,.028,.008)
    for x,r in((-.27,.27),(.30,.31)):
        c=(x,0,z+.30+r); cyl(r,.15,'shell',c,X9,.03,120,seg=5); f=flat(x,-.075,c[2]); seam(f,circ(0,0,r*.86),.006,cyc=True); cyl(r*.36,.03,'alu',(x,-.08,c[2]),X9,.008,96); spun(r*.33,f,o0=.0215); [cyl(r*.17,.02,'dark',tuple(f(r*.6*cos(R(a)),r*.6*sin(R(a)),-.006)),X9,.004,48) for a in range(90,450,72)]
    ring(smooth([(.30*1,-.02),(.305,.02),(.30,.022),(.295,-.02)],3),'ember',loc=(.30,-.07,z+.61),rot=X9) if False else None
    back(.22,z+.02,.72,.32,5); [(cyl(r*.36,.03,'alu',(x,.08,z+.30+r),X9,.008,96),seam(lambda a,b,o,x=x,r=r:(x+a,.075+o,z+.30+r+b),circ(0,0,r*.86),.006,cyc=True)) for x,r in((-.27,.27),(.30,.31))]
    L=lambda x:(-.5-x,0,z+.04); cyl(.19,.1,'slate',L(.04),YR,.015,96); knurled(L(.15),.18,.14,'alu',YR,64); cyl(.187,.022,'ember',L(.235),YR,.004,96); cyl(.2,.16,'slate',L(.32),YR,.02,96); cyl(.165,.02,'glass',L(.402),YR,.004,96); sph(.15,'glass',L(.375),(.35,1,1)); ext([(-.02,-.2),(-.02,.2),(.16,.27),(.18,.27),(.02,.18)],.42,'dark',L(.36),(90,0,180),.01) if False else None
    cyl(.07,.22,'slate',(.60,-.02,z+.14),YR,.015,64); cyl(.1,.06,'dark',(.72,-.02,z+.14),YR,.02,64)

# ---------------------------------------------------------------- healthcare
def stethoscope():
    c=(0,-.06,.60); cyl(.42,.17,'shell',c,X9,.05,128,seg=6); f=flat(c[0],c[1]-.085,c[2]); cyl(.372,.02,'ember',tuple(f(0,0,.0)),X9,.006,128); cyl(.35,.04,'alu',tuple(f(0,0,.005)),X9,.01,128); g=lambda x,y,o:f(x,y,o+.025); cyl(.275,.012,'glass',tuple(g(0,0,.002)),X9,.004,128); h=lambda x,y,o:g(x,y,o+.008); ecg(h,-.21,.21,-.01,.11,2,.012); dots(h,[(.24*cos(R(a)),.24*sin(R(a))) for a in range(0,360,12)],.0045,'ember',.0015,8)
    cyl(.28,.1,'slate',(0,.055,.60),X9,.02,96); cyl(.24,.03,'alu',(0,.11,.60),X9,.008,96); cyl(.09,.14,'alu',(0,0,1.06),None,.012,64); knurled((0,0,1.14),.088,.06,'slate')
    pipe([(0,0,1.14),(.03,0,1.26),(.17,0,1.38),(.16,0,1.54),(.0,0,1.62),(-.06,0,1.72),(0,0,1.84)],.062,'shell'); block(.26,.16,.14,.06,'slate',(0,0,1.88),.03)
    for s in(-1,1): pipe([(s*.06,0,1.90),(s*.18,0,2.00),(s*.32,0,2.08)],.046,'shell'); pipe([(s*.18,0,2.00),(s*.38,0,2.13),(s*.47,0,2.34),(s*.40,0,2.56),(s*.26,0,2.64)],.032,'alu'); sph(.068,'dark',(s*.23,0,2.645),(1.2,1,1))
    pipe([(-.26,.03,2.05),(0,.05,2.10),(.26,.03,2.05)],.015,'alu')
    block(1.06,.72,.15,.24,'shell',(0,0,.115),.045); [cyl(.055,.05,'dark',(x,y,.025),None,.008,32) for x in(-.35,.35) for y in(-.2,.2)]; B=flat(0,-.36,.115); grid(B,-.1,0,.46,.07); cyl(.02,.012,'ember',tuple(B(.27,0,.004)),X9,.003,40)

def monitor():
    for i in range(5): a=pi/2+.3+2*pi*i/5; e=(.55*cos(a),.55*sin(a)); bar((0,0,.15),(*e,.12),.035,'slate'); wheel((e[0],e[1],.065),.065,.06,1); sph(.045,'slate',(*e,.125))
    cyl(.12,.1,'slate',(0,0,.18),None,.02,72); cyl(.035,.95,'alu',(0,0,.66),None,.004,48); knurled((0,0,.84),.055,.09,'slate')
    z=1.60; block(1.42,.42,.98,.09,'shell',(0,0,z),.06,6); F=flat(0,-.21,z); g=glass(F,-.13,.07,1.02,.68,.05); ecg(g,-.46,.2,.17,.12,3,.011); wave(g,-.13,-.02,.62,40,.13); seam(g,[(-.46+.66*i/80,-.2+.045*sin(i*.47)) for i in range(81)],.009,'ember',.0016)
    for j,y in enumerate((.19,-.0,-.2)):
        for k in range(2):
            u=.30+k*.085; D7=[[[1,0,1,0,0,1,0],[1,0,1,1,1,0,1]],[[1,1,1,1,0,1,1],[1,1,1,1,1,1,1]],[[0,0,1,0,0,1,0],[1,1,0,1,1,1,1]]][j][k]
            for on_,(sx,sy,w,h) in zip(D7,((0,.05,.045,.01),(-.026,.026,.01,.04),(.026,.026,.01,.04),(0,0,.045,.01),(-.026,-.026,.01,.04),(.026,-.026,.01,.04),(0,-.05,.045,.01))):
                if on_: slab(lambda x,y_,o:g(u+sx+x,y+sy+y_,o),w,h,.003,.0014,'ember',.0005)
    dial(F,.545,.28,.095); [key(F,.545,.09-i*.12,.12,.09) for i in range(3)]; key(F,.545,-.32,.12,.1,'ember'); grid(F,-.13,-.385,1.0,.1,.0305,.0088)
    pipe([(-.38,.05,z+.47),(-.36,.05,z+.60),(-.2,.05,z+.64),(.2,.05,z+.64),(.36,.05,z+.60),(.38,.05,z+.47)],.03,'slate'); back(.21,z+.05,1.1,.62,9); box((.3,.16,.3),'slate',(0,.29,z-.26),.03); cyl(.05,.36,'alu',(0,.1,z-.55),None,.01,48)
    cord('ember',[(-.70,-.03,z-.22),(-.84,-.04,z-.26),(-.93,-.05,z-.46),(-.80,-.06,z-.78),(-.5,-.07,z-.88),(-.22,-.06,z-.86),(-.06,-.05,z-.74)]); cyl(.04,.05,'slate',(-.715,-.03,z-.22),YR,.008,48)

def pillbottle():
    r=.44; f=lambda x,y,o:((r+o)*sin(x/r),-(r+o)*cos(x/r),.62+y); ring(smooth([(.001,.05),(r-.06,.05),(r-.012,.075),(r,.13),(r,.4),(r,.9),(r,1.10),(r-.02,1.17),(.34,1.24),(.30,1.27),(.001,1.27)],6),'shell',v=144)
    cyl(r-.05,.05,'dark',(0,0,.03),None,.01,96); cyl(.34,.06,'slate',(0,0,1.28),None,.01,120); knurled((0,0,1.43),.43,.26,'ember',n=64); cyl(.40,.03,'ember',(0,0,1.565),None,.012,120); spun(.30,lambda x,y,o:(x,y,1.581+o),o0=.004,k=.006); seam(lambda x,y,o:(x,y,1.582+o),circ(0,0,.31),.008,cyc=True)
    seam(f,[(2*pi*r*i/120,.44) for i in range(120)],.005,cyc=True); seam(f,[(2*pi*r*i/120,-.40) for i in range(120)],.005,cyc=True)
    g=glass(f,0,.19,.86,.30,.045); wave(g,-.17,.05,.42,28,.13); dots(g,[(-.34+i*.03,-.09) for i in range(15)],.0045,'ember',.0015,10); [slab(lambda x,y,o,i=i,j=j:g(.21+i*.055+x,.06-j*.06+y,o),.036,.036,.006,.0014,'ember',.0005) for i in range(3) for j in range(3) if (i,j)!=(2,2)]
    for i in range(7): key(f,(i-3)*.118,-.09,.095,.13,'shell')
    grid(f,0,-.28,.8,.14)
    def cap(c,rz,L=.30,q=.085): d=Vector((cos(rz),sin(rz),0)); c=Vector(c); [sweep([c+d*s*(L/2)*t for t in[i/16 for i in range(17)]],lambda k,_:q*(math.sqrt(max(0,1-((k-.62)/.38)**2)) if k>.62 else 1)*(1 if s>0 else .985)+1e-4,m,32) for s,m in((1,'ember'),(-1,'shell'))]
    cap((.52,-.48,.085),.5); cap((-.60,-.40,.085),-.7); cyl(.1,.06,'shell',(.16,-.72,.03),None,.02,64); seam(lambda x,y,o:(.16+x,-.72+y,.06+o),line((-.07,0),(.07,0)),.006)

def heart():
    H=[]; n=140
    for i in range(n): t=2*pi*i/n; H.append((.056*16*sin(t)**3*.62,.056*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*.62))
    cz=1.12; T=.33; m=26; q=lambda x,y:(x,y); rows=[]
    for s_ in(-1,1):
        for k in range(m+1): u=sin(pi/2*k/m); o=T*(1-u**2.6)**.5 if u<1 else 0; rows.append((s_,u,o))
    F=lambda x,y,o:(x,-o,cz+y); vs=[];fs=[]
    fr=[r for r in rows if r[0]==1]; seq=fr[1:]+[r for r in rows if r[0]==-1][::-1][1:-1]
    vs=[F(0,.02,T)]+[F(x*u,.02+(y-.02)*u,s_*o) for s_,u,o in seq for x,y in H]+[F(0,.02,-T)]; fs=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for k in range(len(seq)-1): fs+=[(1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+(i+1)%n,1+k*n+(i+1)%n) for i in range(n)]
    e=len(vs)-1; k=len(seq)-1; fs+=[(e,1+k*n+(i+1)%n,1+k*n+i) for i in range(n)]; mesh(vs,fs,'shell')
    sweep([(x*1.004,0,cz+y*1.004) for x,y in H+H[:1]],lambda k,L:.012,'dark',10)
    f=lambda x,y,o:(x,-(T*.985)-o+.0,cz+.05+y); r=.235; cyl(r+.03,.12,'slate',(0,-T+.03,cz+.05),X9,.015,128); cyl(r+.008,.13,'ember',(0,-T+.022,cz+.05),X9,.006,128); cyl(r-.01,.14,'glass',(0,-T+.014,cz+.05),X9,.006,128); g=lambda x,y,o:(x,-T-.056-o,cz+.05+y); ecg(g,-.19,.19,-.02,.12,2,.011); dots(g,[(.2*cos(R(a)),.2*sin(R(a))) for a in range(0,360,12)],.0038,'ember',.0015,8)
    # vessels
    def vessel(p,r,mat): pipe(p,r,mat); a,b=Vector(p[-1]),Vector(p[-2]); d=(a-b).normalized(); bar(a-d*.03,a+d*.045,r*1.16,'alu',48); bar(a+d*.03,a+d*.05,r*.8,'dark',40)
    vessel([(.02,.03,cz+.25),(.04,.04,cz+.52),(.0,.05,cz+.70),(-.16,.05,cz+.78),(-.32,.05,cz+.70),(-.36,.05,cz+.56)],.085,'slate'); vessel([(-.04,.05,cz+.72),(-.05,.05,cz+.94)],.045,'slate'); vessel([(.06,.06,cz+.66),(.09,.06,cz+.90)],.045,'slate')
    vessel([(.22,-.02,cz+.3),(.30,-.02,cz+.56),(.46,-.02,cz+.66)],.07,'shell'); hose([(-.30,-.02,cz+.02),(-.56,-.05,cz-.02),(-.62,-.08,cz-.35),(-.44,-.1,cz-.75),(-.30,-.08,cz-.88)],.045,'ember'); cyl(.065,.05,'alu',(-.36,-.03,cz+.02),YR,.01,48)
    cyl(.055,.42,'alu',(0,0,.40),None,.01,64); knurled((0,0,.27),.1,.06,'slate'); block(1.02,.72,.18,.24,'shell',(0,0,.15),.045); [cyl(.06,.06,'dark',(x,y,.03),None,.01,36) for x in(-.34,.34) for y in(-.22,.22)]; B=flat(0,-.36,.15); grid(B,-.1,0,.46,.09); cyl(.02,.012,'ember',tuple(B(.25,0,.004)),X9,.003,40); cyl(.06,.04,'alu',(-.30,-.08,.25),None,.01,48)

# ---------------------------------------------------------------- food
def fries():
    n=0; O=lambda s:rr(.70+.34*s,.36+.16*s,.075,10); m=len(O(0)); Q=16; h=lambda x,y,s:.06+s*(.98-(.24*max(0,1-(x/.42)**2) if y<0 else -.12*max(0,1-(x/.5)**2)))
    A=[(x,y,h(x,y,k/Q)) for k in range(Q+1) for x,y in O(k/Q)]; I=[(x*.955,y*.91,h(x,y,k/Q)) for k in range(Q+1) for x,y in O(k/Q)]; N=len(A); G=[(k*m+i,k*m+(i+1)%m,(k+1)*m+(i+1)%m,(k+1)*m+i) for k in range(Q) for i in range(m)]
    mesh(A+I,G+[tuple(N+i for i in f[::-1]) for f in G]+[(Q*m+i,Q*m+(i+1)%m,N+Q*m+(i+1)%m,N+Q*m+i) for i in range(m)]+[tuple(range(m))[::-1]],'ember'); block(.66,.33,.05,.07,'dark',(0,0,.035),.012);
    import random; rd=random.Random(5)
    for j,y in enumerate((-.13,-.03,.07,.16)):
        for i in range(9 if j%2 else 8): x=(i-(4 if j%2 else 3.5))*.098; L=rd.uniform(.62,.86)+.16*j*.5-.25*abs(x); box((.074,.074,L),'shell',(x*1.05,y,.66+L/2-.05),.012,(rd.uniform(-5,5)-y*25,x*26+rd.uniform(-4,4),rd.uniform(0,20)))
    f=lambda x,y,o:(x,-(.18+.08*(y+.42)/.98)-o-.0,.48+y); g=glass(f,0,.02,.44,.17,.035); wave(g,0,0,.36,26,.11); grid(f,0,-.2,.44,.12)

def cup():
    r=lambda z:.33+.12*(z/1.3); f=lambda x,y,o:((r(.65+y)+o)*sin(x/.39),-(r(.65+y)+o)*cos(x/.39),.65+y); ring(smooth([(.001,.03),(.31,.03),(r(.03)-.003,.05),(r(.1),.1),(r(.5),.5),(r(.9),.9),(r(1.28),1.28),(.001,1.28)],6)[:-6] ,'shell',v=144); cyl(.29,.04,'dark',(0,0,.02),None,.008,96)
    ring(smooth([(.001,1.30),(.47,1.27),(.492,1.285),(.492,1.33),(.47,1.35),(.44,1.36),(.42,1.42),(.39,1.435),(.001,1.435)],5),'shell',v=144); cyl(.463,.03,'slate',(0,0,1.258),None,.008,144); seam(lambda x,y,o:(x,y,1.436+o),circ(0,0,.33),.007,cyc=True); [cyl(.05,.02,'shell',(.2*cos(a),.2*sin(a),1.44),None,.008,48) for a in(.4,2.2,5.2)]
    sweep([(.02,.02,1.38),(.03,.02,1.80),(.035,.02,1.96),(.05,.02,2.02),(.12,.02,2.08),(.34,.02,2.18)],lambda k,L:.038,'ember',28); hose([(.031,.02,1.88),(.036,.02,1.97),(.052,.02,2.022),(.10,.02,2.068)],.043,'ember',.022); knurled((.02,.02,1.45),.06,.03,'slate')
    g=glass(f,0,.22,.50,.30,.05); wave(g,0,.03,.40,28,.15); dots(g,[(-.19+i*.0205,-.09) for i in range(19)],.0042,'ember',.0015,10); [key(f,(i-1)*.15,-.06,.12,.1,'shell') for i in range(3)]; grid(f,0,-.31,.52,.26); seam(f,[(2*pi*.39*i/120,.46) for i in range(120)],.005,cyc=True); seam(f,[(2*pi*.39*i/120,-.52) for i in range(120)],.005,cyc=True)

def burger():
    r=.78; ring(smooth([(.001,.10),(r-.12,.10),(r-.02,.14),(r,.23),(r-.01,.32),(r-.06,.37),(.001,.37)],6),'shell',v=160); cyl(r-.14,.1,'dark',(0,0,.06),None,.02,120)
    cyl(r+.0,.17,'dark',(0,0,.475),None,.055,160,seg=6); N=240; vs=[]
    for i in range(N): a=2*pi*i/N; w=.03*sin(a*17)+.012*sin(a*29+1); q=.83+.03*sin(a*11); vs+=[(.6*cos(a),.6*sin(a),.60),(q*cos(a),q*sin(a),.60+w),((q+.012)*cos(a),(q+.012)*sin(a),.612+w),(q*cos(a),q*sin(a),.625+w),(.6*cos(a),.6*sin(a),.625)]
    mesh(vs,[(i*5+j,((i+1)%N)*5+j,((i+1)%N)*5+(j+1)%5,i*5+(j+1)%5) for i in range(N) for j in range(5)],'slate')
    def drape(x,y,o): d=math.hypot(x,y); k=max(0,d-(r+.0)); return (x*(1-.0) if k<=0 else x*(r+.03+k*.14)/d,y if k<=0 else y*(r+.03+k*.14)/d,.585+o-k*1.05)
    slab(lambda x,y,o:drape((x+y)*.7071,(x-y)*.7071,o),1.44,1.44,.07,.03,'ember',.012)
    cyl(r-.03,.06,'alu',(0,0,.665),None,.025,160,seg=5)
    B=smooth([(.001,.70),(r-.06,.70),(r,.735),(r+.005,.82),(r-.05,.97),(r-.2,1.12),(.36,1.22),(.18,1.25),(.001,1.255)],8,False); ring(B,'shell',v=160)
    def top(x,y,o): d=math.hypot(x,y); z=next((p[1]+(q[1]-p[1])*(p[0]-d)/(p[0]-q[0]+1e-9) for p,q in zip(B[26:],B[27:]) if q[0]<=d<=p[0]),1.25); return Vector((x,y,z+o))
    cyl(.225,.05,'slate',(0,0,1.245),None,.012,120); cyl(.205,.05,'alu',(0,0,1.262),None,.01,120); spun(.195,lambda x,y,o:(x,y,1.288+o),o0=.003,k=.007); slab(lambda x,y,o:(x,-.15+y,1.294+o),.009,.05,.003,.003,'dark',.001)
    for k,(d,c) in enumerate(((.36,12),(.50,17),(.63,22))):
        for i in range(c): a=2*pi*(i+.5*(k%2))/c; p=top(d*cos(a),d*sin(a),-.001); sph(.022,'alu',tuple(p),(1.5,.85,.5),(0,0,math.degrees(a)),18,10)
    f=lambda x,y,o:((r+.0+o)*sin(x/r),-(r+.0+o)*cos(x/r),.235+y); [key(f,(i-1)*.15-.36,0,.12,.1,'shell') for i in range(3)]; grid(f,.22,0,.56,.13)

def tractor():
    for s in(-1,1): wheel((.52,-s*.47,.50),.50,.30,s,tread=26); wheel((-.80,-s*.40,.29),.29,.20,s,tread=22)
    [bar((x,-.42,z),(x,.42,z),.06,'slate') for x,z in((.52,.5),(-.80,.29))]; box((1.5,.36,.2),'slate',(-.15,0,.44),.04)
    ext(smooth([(-1.12,.50),(-1.14,.72),(-1.08,.90),(-.92,.965),(-.4,1.0),(.02,1.02),(.06,.8),(.04,.50),(-.5,.46)],7),.52,'shell',(0,0,0),X9,.075,7); hood=parts[-1]
    for s in(-1,1): f=lambda x,z,o,s=s:(x,-s*(.26+o),z); grid(f,-.72,.74,.46,.2,.036,.0105); seam(f,[(a-.52,b+.73) for a,b in outline(1.0,.36,.06,24)],.006,cyc=True); [slab(lambda x,y,o,i=i:f(-.32+i*.1+x,.80+y,o),.066,.12,.02,.012,'slate',.005) for i in range(3)]
    N=proj(hood,'x',-1); grid(lambda x,y,o:N(x,.655+y,o),0,0,.36,.2,.034,.0095); [(slab(lambda x,y,o,s=s:N(s*.13+x,.845+y,o),.15,.09,.03,.014,'glass',.005),slab(lambda x,y,o,s=s:N(s*.13+x,.845+y,o+.014),.09,.035,.015,.004,'alu',.0015)) for s in(-1,1)]
    # cab
    ext(smooth([(.0,.86),(.06,1.30),(.14,1.62),(.30,1.655),(.72,1.65),(.86,1.60),(.90,1.2),(.88,.86)],7),.74,'glass',(0,0,0),X9,.06,6); block(1.02,.90,.09,.16,'shell',(.48,0,1.70),.035); [bar((x0,s*.36,.86),(x1,s*.365,1.66),.028,'shell') for s in(-1,1) for x0,x1 in((.0,.13),(.90,.86),(.48,.48))]
    box((.92,.66,.42),'shell',(.46,0,.76),.06,seg=5)
    for s in(-1,1): ext([( .62*cos(R(a))*.98,.62*sin(R(a))*.98) for a in range(8,169,8)]+[(.555*cos(R(a)),.555*sin(R(a))) for a in range(168,7,-8)],.34,'shell',(.52,-s*.48,.5),X9,.02,4)
    cyl(.05,.12,'slate',(-.42,-.14,1.04),None,.01,48); cyl(.032,.46,'alu',(-.42,-.14,1.30),None,.006,40); cyl(.045,.12,'ember',(-.42,-.14,1.53),None,.01,48); sph(.05,'ember',(.72,0,1.77),(1,1,.9)); cyl(.06,.03,'slate',(.72,0,1.75),None,.008,40)

ALL=['helmet','radar','car','steering','seat','carkey','headphones','robot','computer','camera','stethoscope','monitor','pillbottle','heart','fries','tractor','cup','burger','engine','radio']
if __name__=='__main__':
    import traceback
    for n in NAMES or ALL:
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        parts.clear()
        try: globals()[n]()
        except Exception: print('FAIL',n,traceback.format_exc()[-500:]); continue
        for o in parts:
            k=o.data.materials[0].name; o.data.materials[0]=M['shell' if k=='ash' and n in('car','tractor') else DEV.get(k,k)]
            b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()
        bpy.ops.object.select_all(action='DESELECT')
        for o in parts: o.select_set(True)
        bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=n; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        print('OK',n,len(o.data.polygons),[round(x,2) for x in o.dimensions],flush=True)
        bpy.ops.export_scene.gltf(filepath=f'/home/claude/obj/d-{n}.glb',export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_texcoords=False)
