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

# ---------------------------------------------------------------- helpers for the rest of the family
SEG={'A':'1111110','E':'1101101','F':'1101100','H':'0111110','0':'1110111','1':'0010010','2':'1011101','3':'1011011','4':'0111010','5':'1101011','6':'1101111','7':'1010010','8':'1111111','9':'1111011','-':'0001000',' ':'0000000'}
def digits(g,x,y,t,h=.1,gap=.85,mat='ember'): # a seven-segment read-out, x = left edge
    w=h*.5; k=h*.1; q=x+w/2
    for ch in t:
        if ch in '.:': [slab(lambda a,b,o,e=e:g(q-w*.32+a,y+e+b,o),k*1.2,k*1.2,k*.3,.0014,mat,.0005) for e in((-h*.5,) if ch=='.' else (-h*.2,h*.2))]; q+=w*.42; continue
        for on_,(sx,sy,a_,b_) in zip(SEG[ch],((0,h/2,w*.78,k),(-w/2,h/4,k,h*.4),(w/2,h/4,k,h*.4),(0,0,w*.78,k),(-w/2,-h/4,k,h*.4),(w/2,-h/4,k,h*.4),(0,-h/2,w*.78,k))):
            if on_=='1': slab(lambda a,b,o:g(q+sx+a,y+sy+b,o),a_,b_,k*.3,.0014,mat,.0005)
        q+=w/gap+k
def led(F,x,y,r=.02): cyl(r,.012,'ember',tuple(F(x,y,.004)),X9,.003,40)
def plinth(w,d,h=.16,r=.2,scr=True,y=0): # what things stand on; returns the height of its top
    z=.05+h/2; block(w,d,h,r,'shell',(0,y,z),.04); [cyl(.055,.05,'dark',(sx*w*.35,y+sy*d*.32,.025),None,.01,36) for sx in(-1,1) for sy in(-1,1)]; B=flat(0,y-d/2,z)
    if scr: grid(B,-w*.12,0,w*.42,h*.55); led(B,w*.22,0)
    return .05+h
def gear(c,r,n,t,mat,hub='alu',a0=0,rot=X9): # toothed, stands along y
    P=[]; h=r*1.9/n*1.35
    for i in range(n):
        a=a0+2*pi*i/n; s=2*pi/n
        P+=[((r-h/2)*cos(a-s*.30),(r-h/2)*sin(a-s*.30)),((r+h/2)*cos(a-s*.15),(r+h/2)*sin(a-s*.15)),((r+h/2)*cos(a+s*.15),(r+h/2)*sin(a+s*.15)),((r-h/2)*cos(a+s*.30),(r-h/2)*sin(a+s*.30))]
    ext(P,t,mat,c,rot,min(.012,h*.12),2); f=lambda x,y,o:(c[0]+x,c[1]-t/2-o,c[2]+y); m=5 if r>.3 else 0
    seam(f,circ(0,0,r*.78),.006,cyc=True); dots(f,[(r*.54*cos(2*pi*i/m+.3),r*.54*sin(2*pi*i/m+.3)) for i in range(m)],r*.13,'dark',.002,40) if m else None
    cyl(r*.27,.05,hub,(c[0],c[1]-t/2-.012,c[2]),X9,.01,96); spun(r*.245,f,o0=.0385); cyl(r*.27,.05,hub,(c[0],c[1]+t/2+.012,c[2]),X9,.01,96)
def paper(P,w,lines=(),t=.008): # a sheet that follows a path (y,z); lines = (from,to,left,right) along it
    P=smooth(P,10,False); n=len(P); vs=[]
    for i,(y,z) in enumerate(P):
        a,b=P[max(i-1,0)],P[min(i+1,n-1)]; dy,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dy,dz) or 1; ny,nz=-dz/l*t/2,dy/l*t/2; vs+=[(-w/2,y-ny,z-nz),(w/2,y-ny,z-nz),(w/2,y+ny,z+nz),(-w/2,y+ny,z+nz)]
    mesh(vs,[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(n-1) for j in range(4)]+[(3,2,1,0),tuple((n-1)*4+j for j in range(4))],'ash')
    L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+math.dist(a,b))
    def at(u,o):
        i=next((i for i in range(n-1) if L[i+1]>=u),n-2); k=(u-L[i])/(L[i+1]-L[i]+1e-9); a,b=P[i],P[i+1]; dy,dz=b[0]-a[0],b[1]-a[1]; l=math.hypot(dy,dz) or 1; return (a[0]+dy*k-dz/l*o,a[1]+dz*k+dy/l*o)
    return lambda x,u,o:(x,*at(u,t/2+o)),L[-1]

ROT=dict(car=-38,bus=-34,train=52,plane=46,bee=50,megaphone=40,drill=14,cart=-18,register=0)
def car(): # one friendly box on wheels, face to the right
    W=.98; body=ext([(x,y+.47) for x,y in rr(2.16,.62,.17,12)],W,'shell',(0,0,0),X9,.09,8)
    cab=ext(smooth([(-1.0,.70),(-.97,1.02),(-.88,1.20),(-.72,1.26),(.42,1.26),(.60,1.20),(.80,1.0),(.95,.72),(0,.62)],8),W-.08,'glass',(0,0,0),X9,.11,8); block(1.36,W-.12,.07,.16,'shell',(-.16,0,1.265),.03)
    seam(lambda x,y,o:(-.16+x,y,1.30+o),outline(1.16,.68,.12,24),.006,cyc=True)
    for s in(-1,1):
        f=proj(body,'y',-s); G=proj(cab,'y',-s)
        for x in(-.62,.66):
            cyl(.285,.02,'slate',(x,-s*(W/2-.012),.27),X9,.006,96); cyl(.262,.03,'dark',(x,-s*(W/2-.012),.27),X9,.004,96); wheel((x,-s*(W/2-.045),.24),.24,.17,s)
        for x,w in((-.46,.05),(.16,.05)): slab(lambda x_,y,o,x=x,w=w:G(x+x_,.98+y,o),w,.44,.012,.014,'shell',.005)
        seam(f,[(-.30,.26),(-.34,.45),(-.34,.70)],.006); seam(f,[(.32,.26),(.34,.45),(.34,.70)],.006); seam(f,line((-.30,.26),(.32,.26)),.006); slab(lambda x,y,o:f(-.20+x,.62+y,o),.14,.026,.013,.012,'alu',.005); grid(f,-.86,.62,.12,.14,.026,.0075)
    N=proj(body,'x',1); g=lambda a,b,o:N(a,.53+b,o+.012); slab(lambda a,b,o:N(a,.53+b,o),.78,.2,.1,.012,'glass',.005)
    for s in(-1,1): seam(g,circ(s*.27,0,.066,64),.014,'ash',.002,True); dots(g,[(s*.27,0)],.03,'ash',.002,32)
    wave(g,0,0,.26,17,.1); slab(lambda a,b,o:N(a,.33+b,o),.42,.09,.02,.01,'slate',.004); grid(lambda a,b,o:N(a,.33+b,o+.01),0,0,.36,.06,.024,.007)
    T=proj(body,'x',-1); slab(lambda a,b,o:T(a,.58+b,o),.66,.05,.025,.016,'ember',.006); slab(lambda a,b,o:T(a,.38+b,o),.3,.1,.02,.01,'slate',.004)
    for x in(-.58,.16): bar((x,-.40,1.36),(x,.40,1.36),.02,'alu'); [cyl(.026,.08,'slate',(x,s*.36,1.325),None,.006,24) for s in(-1,1)]
    block(.66,.46,.22,.07,'ember',(-.24,-.04,1.49),.035,5); [box((.035,.475,.235),'slate',(x,-.04,1.49),.008) for x in(-.42,-.06)]; pipe([(-.34,-.28,1.49),(-.32,-.32,1.49),(-.16,-.32,1.49),(-.14,-.28,1.49)],.014,'dark')

# ---------------------------------------------------------------- finance
def terminal(): # pay here
    top=plinth(.86,.78,.14,.2,y=.05); a=R(24); f=lambda x,y,o:(x,-.12+y*sin(a)-o*cos(a),.40+y*cos(a)+o*sin(a)); pipe([(0,.12,top-.02),(0,.2,.42),(0,.2,.66)],.085,'slate')
    slab(lambda x,y,o:f(x,.60+y,o-.22),.80,1.24,.12,.22,'shell',.07); g=glass(f,0,.92,.64,.42,.05); digits(g,-.24,.07,'24.50',.13); wave(g,-.10,-.11,.34,22,.09); dots(g,[(.2+.045*cos(R(q)),-.11+.045*sin(R(q))) for q in range(0,360,30)],.006,'ember',.0015,10)
    for j in range(3):
        for i in range(3): key(f,-.2+i*.2,.60-j*.125,.165,.1)
    key(f,-.2,.215,.165,.105,'slate'); key(f,.1,.215,.365,.105,'ember',.026); [dots(lambda x,y,o:f(x,y,o+.013),[(-.2+i*.2,.60-j*.125)],.009) for i in range(3) for j in range(3)]
    slab(lambda x,y,o:f(x,.015+y,o-.13),.62,.05,.02,.06,'dark',.01); slab(lambda x,y,o:f(x,-.10+y,o-.112),.54,.30,.035,.016,'ember',.005); slab(lambda x,y,o:f(-.13+x,-.12+y,o-.096),.09,.07,.014,.004,'alu',.0015); [slab(lambda x,y,o,i=i:f(.05+i*.05+x,-.2+y,o-.096),.034,.012,.004,.002,'dark',.0008) for i in range(4)]
    p=lambda y,o:f(0,y,o)[1:]; G,L=paper([p(1.12,-.10),p(1.24,-.10),p(1.40,-.06),p(1.54,.04),p(1.62,.18),p(1.60,.30)],.46); [slab(lambda x,y,o,u=u,w=w:G(-.18+w/2+x,u+y,o),w,.014,.004,.002,'dark',.0008) for u,w in((.20,.2),(.26,.34),(.32,.28),(.38,.34),(.44,.16),(.52,.36))]; slab(lambda x,y,o:f(x,1.19+y,o-.17),.60,.07,.03,.14,'slate',.02)

def safe():
    [box((.17,.13,.08),'dark',(x,y,.05),.015) for x in(-.5,.5) for y in(-.32,.32)]; block(1.36,1.0,1.36,.1,'shell',(0,.02,.76),.07,6); F=flat(0,-.48,.76); seam(F,outline(1.2,1.2,.09,24),.008,cyc=True)
    slab(F,1.12,1.12,.07,.045,'shell',.018); G=lambda x,y,o:F(x,y,o+.045); [cyl(.045,.24,'alu',tuple(F(-.62,y,.035)),None,.012,48) for y in(-.34,.34)]
    c=(-.08,-.08); cyl(.39,.05,'slate',tuple(G(*c,.015)),X9,.015,128); cyl(.35,.07,'alu',tuple(G(*c,.03)),X9,.012,128); f=lambda x,y,o:G(c[0]+x,c[1]+y,o+.065); dots(f,[(.31*cos(R(a)),.31*sin(R(a))) for a in range(0,360,10)],.0065); spun(.27,f,o0=.004)
    cyl(.085,.16,'slate',tuple(f(0,0,.08)),X9,.015,72)
    for i in range(5): a=R(90+72*i); e=f(.33*cos(a),.33*sin(a),.13); bar(f(.04*cos(a),.04*sin(a),.13),e,.024,'alu'); sph(.052,'ember',e)
    cyl(.062,.05,'ember',tuple(f(0,0,.16)),X9,.012,64)
    g=glass(G,.10,.43,.50,.15,.03); digits(g,-.2,0,'07-26',.085); [key(G,-.42+i*.115,.43,.09,.085) for i in range(2)]; led(G,.46,.43,.022); grid(G,.42,-.44,.18,.12,.028,.008); back(.52,.76,.9,.7,9)

def piggy():
    z=.80; [cyl(.115,.42,'shell',(x,y,.25),None,.04,64,.10) for x in(-.36,.34) for y in(-.24,.24)]; [cyl(.118,.09,'slate',(x,y,.045),None,.02,64) for x in(-.36,.34) for y in(-.24,.24)]
    bd=sph(.6,'shell',(0,0,z),(1.18,.90,.88),u=128,v=80); f=proj(bd,'y',-1); q=lambda s:(lambda x,y,o:Vector((x,-s*(.9*math.sqrt(max(0,.36-(x/1.18)**2-(y/.88)**2))+o),z+y)))
    for s in(-1,1): seam(q(s),circ(.10,-.02,.34),.006,cyc=True)
    g=q(1); slab(lambda x,y,o:g(.10+x,.09+y,o),.40,.17,.035,.012,'glass',.005); G=lambda x,y,o:g(.10+x,.09+y,o+.012); digits(G,-.165,0,'8888',.09,.72) if False else wave(G,0,0,.33,24,.11); [key(g,.10+(i-1)*.13,-.09,.105,.09) for i in range(3)]; grid(g,.10,-.21,.26,.07,.028,.008); grid(q(-1),.10,-.02,.42,.36,.04,.011)
    # head end
    cyl(.215,.2,'shell',(-.74,0,z-.02),YR,.05,96,seg=6); cyl(.19,.03,'slate',(-.835,0,z-.02),YR,.01,96); n=lambda a,b,o:(-.85-o,a,z-.02+b); [cyl(.045,.02,'dark',tuple(n(s*.075,0,0)),YR,.004,48) for s in(-1,1)]
    for s in(-1,1): e=Vector((-.52,-s*.30,z+.20)); sph(.05,'dark',tuple(e)); sph(.013,'ash',(e.x-.028,e.y-s*.028,e.z+.028)); ext(smooth([(-.13,0),(0,.24),(.13,0),(0,-.05)],8),.06,'shell',(-.40,-s*.29,z+.45),(80,0,-22 if s>0 else -158),.022,5)
    pipe([(.66,0,z+.06),(.76,.02,z+.10),(.83,.08,z+.16),(.79,.12,z+.24),(.72,.07,z+.22),(.75,.0,z+.17),(.85,-.03,z+.20),(.92,.0,z+.27)],.026,'slate')
    block(.46,.15,.05,.07,'slate',(.02,0,z+.515),.015); box((.34,.035,.03),'dark',(.02,0,z+.535),.004); cyl(.21,.04,'ember',(.02,0,z+.66),X9,.01,120); C=lambda x,y,o:(.02+x,-.02-o,z+.66+y); seam(C,circ(0,0,.17),.007,cyc=True); slab(lambda x,y,o:C(x,y,o),.035,.17,.012,.008,'alu',.003)

def letter(): # you've got mail
    top=plinth(1.0,.8,.15,.22); cyl(.075,.62,'slate',(0,0,top+.29),None,.01,64); cyl(.13,.05,'alu',(0,0,top+.03),None,.012,72); z=1.10; box((.34,.5,.07),'slate',(0,0,z-.32),.02)
    U=[(.36,-.28),(.36,.10)]+[(.36*cos(R(a)),.10+.36*sin(R(a))) for a in range(6,175,6)]+[(-.36,.10),(-.36,-.28)]; ext(U,1.12,'shell',(0,0,z),X9,.035,5)
    F=flat(0,-.56,z); ext([(x*.94,y*.94+.004) for x,y in U],.05,'shell',tuple(F(0,0,.02)),X9,.015,4); G=lambda x,y,o:F(x,y,o+.045); slab(lambda x,y,o:G(x,.20+y,o),.46,.09,.03,.008,'dark',.002)
    slab(lambda x,y,o:(x,-.74+y*.62-o*.75,z+.10+y*.75+o*.62),.42,.5,.012,.016,'ash',.004); E=lambda x,y,o:(x,-.752+y*.62-o*.75,z+.11+y*.75+o*.62); seam(E,[(-.205,.24),(0,.02),(.205,.24)],.007); slab(lambda x,y,o:E(.12+x,-.16+y,o),.09,.1,.008,.003,'ember',.001); [slab(lambda x,y,o,j=j:E(-.09+x,-.08-j*.045+y,o),.17-.05*(j==2),.012,.004,.002,'dark',.0008) for j in range(3)]
    g=glass(G,0,-.04,.40,.15,.03); wave(g,0,0,.32,24,.1); [key(G,(i-1)*.13,-.19,.105,.08) for i in range(3)]; led(G,.26,.13,.02)
    S=lambda x,y,o:(.36+o,x,z+y); seam(S,[(q-.0,r) for q,r in outline(.96,.30,.05,24)],.006,cyc=True); grid(S,-.25,-.09,.3,.18,.034,.0095); cyl(.045,.05,'alu',tuple(S(.12,-.04,.02)),YR,.01,48); slab(lambda x,y,o:S(.12+x,.24+y,o+.035),.05,.56,.02,.025,'ember',.006); slab(lambda x,y,o:S(.02+x,.45+y,o+.045),.25,.16,.03,.025,'ember',.006)
    back(.56,z-.07,.5,.3,5)

# ---------------------------------------------------------------- manufacturing
def robotarm():
    top=plinth(1.06,1.0,.2,.26); cyl(.36,.16,'shell',(0,0,top+.08),None,.03,120,seg=5); knurled((0,0,top+.18),.33,.05,'slate',n=80); cyl(.30,.16,'shell',(0,0,top+.27),None,.03,120,seg=5); z0=top+.52
    [box((.10,.34,.42),'shell',(s*.19,0,z0-.02),.05,seg=5) for s in(-1,1)] if False else None
    def joint(c,r,w,cap='alu'): cyl(r,w,'slate',c,X9,.02,120); cyl(r*.86,w+.05,'shell',c,X9,.018,120); f=lambda x,y,o:(c[0]+x,c[1]-w/2-.025-o,c[2]+y); cyl(r*.6,w+.075,cap,c,X9,.01,96); spun(r*.52,f,o0=.017) if cap=='alu' else None; seam(f,circ(0,0,r*.73),.005,cyc=True)
    def limb(a,b,w,d,mat='shell'): a,b=Vector(a),Vector(b); L=(b-a).length; an=math.degrees(math.atan2(b.x-a.x,b.z-a.z)); block(w,d,L,w*.42,mat,tuple((a+b)/2),.04,5,(0,an,0))
    A=(0,0,z0+.06);B=(-.40,0,1.62);C=(.34,0,1.98);D_=(.74,0,1.60); limb((0,0,top+.3),A,.34,.36); joint(A,.23,.46); limb(A,B,.24,.26); joint(B,.18,.38); limb(B,C,.20,.24); joint(C,.145,.32); limb(C,D_,.15,.2); joint(D_,.10,.26)
    m=Vector(A).lerp(Vector(B),.5); an=math.atan2(B[0]-A[0],B[2]-A[2]); f=lambda x,y,o:(m.x+x*cos(an)+y*sin(an),-.13-o,m.z-x*sin(an)+y*cos(an)); slab(f,.12,.40,.03,.008,'glass',.003); g=lambda x,y,o:f(-y,x,o+.008); wave(g,0,0,.32,24,.08)
    hose([(-.18,.2,.95),(-.50,.22,1.2),(-.62,.2,1.62),(-.40,.18,1.90),(.0,.17,2.02),(.26,.17,2.06)],.034,'slate',.03)
    cyl(.05,.16,'alu',(.74,0,1.46),None,.008,48); block(.34,.16,.09,.04,'slate',(.74,0,1.36),.02); [box((.05,.12,.26),'alu',(.74+s*.145,0,1.21),.014) for s in(-1,1)]; box((.235,.235,.235),'ember',(.74,0,1.14),.02); T=lambda x,y,o:(.74+x,-.1175-o,1.14+y); seam(T,outline(.17,.17,.02),.005,cyc=True); F=flat(0,-.5,top-.1)

def gearbox():
    top=plinth(1.5,.7,.24,.16,scr=False); F=flat(0,-.35,top-.12); wave(glass(F,-.38,0,.44,.13,.028),0,0,.36,26,.09); dial(F,.42,0,.085,.04); [key(F,-.04+i*.11,0,.085,.085) for i in range(3)]
    slab(lambda x,y,o:(x,.10-o,top+.66+y),1.44,1.36,.12,.07,'shell',.025); slab(lambda x,y,o:(-x,.10+o,top+.66+y),1.3,1.2,.1,.03,'slate',.012); [slab(lambda x,y,o,k=k:(-x,.13+o,top+.26+k*.1+y),1.1,.04,.02,.012,'slate',.004) for k in range(9)]; W=lambda x,y,o:(x,.03-o,top+.66+y); [screw(W,sx*.64,sy*.60,.03) for sx in(-1,1) for sy in(-1,1)]
    y=-.10; z=top+.66; gear((-.24,y,z-.17),.38,24,.13,'shell'); gear((.33,y,z+.16),.262,16,.13,'ember',a0=.13); gear((-.18,y,z+.36),.135,9,.13,'slate',a0=.2); gear((.36,y,z-.30),.19,12,.13,'slate',a0=.02); [cyl(.05,.16,'alu',(x,0,zz),X9,.006,48) for x,zz in((-.24,z-.17),(.33,z+.16),(-.18,z+.36),(.36,z-.30))]

def drill():
    z=1.18; cyl(.25,.86,'shell',(.20,0,z),YR,.06,120,seg=6); cyl(.252,.05,'slate',(.02,0,z),YR,.006,120); cyl(.225,.14,'slate',(.68,0,z),YR,.03,96); [dots(lambda x,y,o,s=s:(x,-s*(.25*cos(y/.25)+o),z+.25*sin(y/.25)),[(.36+i*.036,(j-2)*.036) for i in range(6) for j in range(5)],.0105) for s in(-1,1)]
    knurled((-.30,0,z),.205,.12,'ember',YR,48); cyl(.17,.12,'slate',(-.40,0,z),YR,.02,96); knurled((-.52,0,z),.135,.16,'alu',YR,36); cyl(.12,.1,'alu',(-.64,0,z),YR,.01,64,r2=.07) if False else cyl(.075,.12,'alu',(-.65,0,z),YR,.01,64)
    sweep([(-.68-i*.006,.022*cos(i*.42),z+.022*sin(i*.42)) for i in range(70)],lambda k,L:.030*(1 if k<.9 else max(.1,(1-k)*10)),'alu',12)
    ext(smooth([(.10,-.2),(.06,-.42),(.12,-.70),(.40,-.70),(.40,-.42),(.46,-.2),(.30,-.1)],8),.27,'shell',(0,0,z),X9,.075,6); ext(smooth([(.28,-.26),(.27,-.45),(.30,-.66),(.415,-.66),(.41,-.45),(.45,-.26)],8),.29,'slate',(0,0,z),X9,.05,5); ext(smooth([(.0,-.27),(-.035,-.34),(.0,-.44),(.12,-.42),(.12,-.27)],6),.11,'ember',(0,0,z),X9,.03,4)
    block(.80,.48,.27,.1,'shell',(.20,0,.34),.05,5); block(.74,.42,.06,.09,'slate',(.20,0,.505),.012); block(.72,.44,.07,.09,'dark',(.20,0,.185),.02); F=flat(.20,-.24,.34); wave(glass(F,-.12,.01,.38,.13,.028),0,0,.31,24,.09); [slab(lambda x,y,o,i=i:F(.155+i*.05+x,.01+y,o),.032,.11,.008,.004,'ember' if i<3 else 'dark',.0015) for i in range(4)]
    top=plinth(1.2,.72,.10,.2,scr=False)

def hardhat():
    top=plinth(1.06,1.0,.15,.26); cyl(.2,.42,'slate',(0,.02,top+.2),None,.03,96,r2=.16); Z=.72; A,B,C=.54,.63,.52
    S=lambda a,p,o=0:Vector(((A+o)*sin(p)*cos(a),(B+o)*sin(p)*sin(a),Z+(C+o)*cos(p))); N=144;Q=30; fs=[(0,1+i,1+(i+1)%N) for i in range(N)]+[(1+(j-1)*N+i,1+j*N+i,1+j*N+(i+1)%N,1+(j-1)*N+(i+1)%N) for j in range(1,Q) for i in range(N)]; g=lambda o:[S(0,1e-4,o)]+[S(2*pi*i/N,R(92)*j/Q,o) for j in range(1,Q+1) for i in range(N)]
    v=g(0);w=g(-.03);n=len(v);e=1+(Q-1)*N; mesh(v+w,fs+[tuple(n+i for i in f[::-1]) for f in fs]+[(e+i,n+e+i,n+e+(i+1)%N,e+(i+1)%N) for i in range(N)],'shell')
    br=[] # brim, longer at the front
    for i in range(N):
        a=2*pi*i/N; k=max(0,-sin(a))**3; e1=.045+.20*k; d=.02*(1-k)+.05*k; p=lambda q,z:((A+q)*cos(a),(B+q)*sin(a),Z+z); br+=[p(-.025,.02),p(e1*.6,.012-d*.4),p(e1,-.012-d),p(e1-.006,-.036-d),p(e1*.5,-.024-d*.4),p(-.025,-.03)]
    mesh(br,[(i*6+j,((i+1)%N)*6+j,((i+1)%N)*6+(j+1)%6,i*6+(j+1)%6) for i in range(N) for j in range(6)],'shell')
    for x,wd,t in((0,.13,.05),(-.17,.06,.03),(.17,.06,.03)): # ridges over the top
        f=lambda u,y,o,x=x:Vector((x+u,-(B+o)*sin(y/.55)*math.sqrt(max(.01,1-((x+u)/A)**2)),Z+(C+o)*cos(y/.55)*math.sqrt(max(.01,1-((x+u)/A)**2)))); slab(lambda u,y,o,f=f:f(u,y,o-.01),wd,1.30 if x==0 else 1.0,.03,t,'ember' if x==0 else 'shell',.02)
    on=lambda a0,p0:(lambda x,y,o:S(R(a0-90)+x/.58,R(p0)-y/.55,o)); [grid(on(s*76,62),0,0,.2,.14,.03,.009) for s in(-1,1)]; seam(lambda x,y,o:S(x,R(82),o),[(2*pi*i/N,0) for i in range(N)],.012,cyc=True)
    L=on(0,72); slab(L,.26,.17,.05,.03,'slate',.012) if False else None
    for s in(-1,1): cyl(.15,.12,'slate',(s*.60,.0,Z-.22),YR,.04,96); FRs=lambda a,b,o,s=s:(s*(.662+o),a,Z-.22+b); cyl(.13,.05,'shell',(s*.645,0,Z-.22),YR,.02,96); cyl(.10,.02,'alu',(s*.668,0,Z-.22),YR,.006,96); spun(.09,FRs,o0=.019); pipe([(s*.60,0,Z-.10),(s*.615,0,Z+.0),(s*.585,0,Z+.12)],.018,'alu')

# ---------------------------------------------------------------- energy
def turbine():
    top=plinth(.92,.86,.22,.24,scr=False); F=flat(0,-.43,top-.11); wave(glass(F,-.10,0,.40,.12,.028),0,0,.33,24,.09); dial(F,.24,0,.07,.035); cyl(.15,.06,'slate',(0,0,top+.02),None,.012,96); cyl(.115,1.55,'shell',(0,0,top+.80),None,.004,96,r2=.065); [seam(lambda x,y,o,z=z,r=r:((r+o)*cos(x),(r+o)*sin(x),z+y),[(2*pi*i/72,0) for i in range(72)],.006,cyc=True) for z,r in((top+.5,.1003),(top+1.05,.0825))]
    slab(lambda x,y,o:(x,-.105-o,top+.14+y),.09,.16,.02,.02,'slate',.006); z=top+1.66; block(.24,.62,.25,.1,'shell',(0,.12,z),.06,6); cyl(.10,.06,'slate',(0,-.21,z),X9,.012,72); ring(smooth([(.001,.20),(.05,.19),(.095,.13),(.115,.04),(.115,0),(.001,0)],6),'ember',loc=(0,-.235,z),rot=X9); [grid(lambda x,y,o,s=s:(s*(.12+o),.2+x,z+y),0,0,.2,.09,.026,.0075) for s in(-1,1)]; bar((0,.34,z+.12),(0,.34,z+.26),.008,'alu'); sph(.02,'ember',(0,.34,z+.27))
    for b in range(3):
        a0=pi/2+2*pi*b/3+.25; vs=[];J=16; co=lambda t,ma: None
        def blade(t0,t1,mat):
            vs=[]
            for j in range(J+1):
                t=t0+(t1-t0)*j/J; r=.10+.84*t; c=(.034+.062*math.exp(-((t-.2)/.13)**2)+.03*(1-t))*(1 if t<.94 else math.sqrt(max(.03,1-((t-.94)/.06)**2))); tw=R(34*(1-t)+4); th=.026*(1-t)+.007
                for k in range(16): u=cos(2*pi*k/16)*c+c*.25; w=sin(2*pi*k/16)*th; X=u*cos(tw)-w*sin(tw); Y=u*sin(tw)+w*cos(tw); vs.append((r*cos(a0)-X*sin(a0),-.30-Y,z+r*sin(a0)+X*cos(a0)))
            mesh(vs,[(j*16+k,j*16+(k+1)%16,(j+1)*16+(k+1)%16,(j+1)*16+k) for j in range(J) for k in range(16)]+[tuple(range(16))[::-1],tuple(J*16+k for k in range(16))],mat)
        blade(0,.80,'shell'); blade(.80,1,'ember')

def meter():
    block(1.16,.52,1.42,.12,'shell',(0,.02,.79),.06,6); [box((.17,.1,.08),'dark',(x,y,.05),.012) for x in(-.38,.38) for y in(-.12,.16)]; F=flat(0,-.24,.79); c=(0,.18); f=lambda x,y,o:F(c[0]+x,c[1]+y,o); cyl(.50,.06,'slate',tuple(f(0,0,.015)),X9,.018,144); cyl(.465,.10,'alu',tuple(f(0,0,.03)),X9,.012,144); cyl(.425,.11,'glass',tuple(f(0,0,.03)),X9,.006,144); g=lambda x,y,o:f(x,y,o+.085)
    digits(g,-.25,.16,'04821',.13,.86); dots(g,[(.385*cos(R(a)),.385*sin(R(a))) for a in range(-40,221,10)],.006,'ember',.0015,10); seam(g,[(.33*cos(R(a)),.33*sin(R(a))) for a in range(160,220,3)],.02,'ember'); H=[.05,.08,.07,.11,.16,.13,.19,.15,.10,.12]; [slab(lambda x,y,o,i=i,h=h:g(-.20+i*.0445+x,-.22+h/2+y,o),.028,h,.006,.0016,'ember',.0006) for i,h in enumerate(H)]
    cyl(.022,.02,'ember',tuple(f(0,-.30,.082)),X9,.003,40)
    [key(F,-.37+i*.145,-.50,.115,.105,'ember' if i==0 else 'shell') for i in range(3)]; grid(F,.26,-.50,.42,.13); [screw(F,sx*.50,sy*.62,.026) for sx in(-1,1) for sy in(-1,1)]; seam(F,line((-.44,-.385),(.44,-.385)),.005)
    pipe([(-.28,.05,1.48),(-.28,.05,1.66),(-.20,.05,1.78),(.20,.05,1.78),(.28,.05,1.66),(.28,.05,1.48)],.055,'slate'); [cyl(.085,.07,'alu',(s*.28,.05,1.52),None,.014,72) for s in(-1,1)]; back(.28,.84,.84,.9,11)

def charger():
    top=plinth(1.0,.84,.14,.24); block(.66,.46,1.62,.09,'shell',(-.08,.04,top+.80),.06,7); F=flat(-.08,-.19,top+.80); slab(lambda x,y,o:F(x,.36+y,o),.44,.62,.09,.012,'glass',.005); g=lambda x,y,o:F(x,.36+y,o+.012); digits(g,-.14,.18,'72',.17); [slab(lambda x,y,o,i=i:g(-.135+i*.054+x,-.01+y,o),.04,.075,.01,.0016,'ember' if i<4 else 'slate',.0006) for i in range(6)]; ext([(.02,.09),(-.045,-.01),(-.005,-.01),(-.02,-.09),(.045,.01),(.005,.01)],.004,'ember',tuple(F(0,.19,.015)),X9,.0005,1)
    [key(F,(i-1)*.135,-.08,.11,.1) for i in range(3)]; grid(F,0,-.34,.40,.22); seam(F,line((-.24,-.52),(.24,-.52)),.005); led(F,0,-.62,.022)
    S=(.23,.0,top+1.06); block(.10,.24,.36,.05,'slate',(.27,0,top+1.08),.03); P=lambda t:t
    cyl(.075,.24,'shell',(.40,-.02,top+1.12),(0,62,0),.03,72,seg=5); cyl(.078,.05,'ember',(.33,-.02,top+1.157),(0,62,0),.008,72); pipe([(.48,-.02,top+1.075),(.56,-.02,top+.99),(.57,-.02,top+.86)],.05,'shell')
    pipe([(.57,-.02,top+.88),(.57,-.02,top+.70),(.60,-.03,top+.45),(.58,-.05,top+.22),(.44,-.08,top+.10),(.31,-.08,top+.20),(.26,-.05,top+.40),(.20,-.02,top+.46)],.036,'ember'); cyl(.06,.06,'slate',(.255,-.03,top+.445),YR,.01,48); back(.27,top+.8,.40,.9,11) if False else None
    B=lambda a,b,o:(-.08-a,.27+o,top+.80+b); slab(B,.42,1.1,.05,.03,'slate',.012); [slab(lambda a,b,o,k=k:B(a,-.4+k*.1+b,o+.03),.32,.036,.018,.01,'slate',.004) for k in range(9)]

def solar():
    top=plinth(1.1,.9,.2,.26,scr=False); F=flat(0,-.45,top-.1); wave(glass(F,-.16,0,.44,.11,.026),0,0,.36,26,.085); [key(F,.17+i*.105,0,.08,.08) for i in range(2)]; led(F,.40,0); cyl(.17,.06,'slate',(0,.02,top+.02),None,.014,96); cyl(.075,.56,'alu',(0,.02,top+.30),None,.008,64); knurled((0,.02,top+.12),.11,.08,'slate')
    a=R(40); c=Vector((0,.0,top+.80)); f=lambda x,y,o:(x,c.y+y*sin(a)-o*cos(a),c.z+y*cos(a)+o*sin(a)); cyl(.10,.36,'slate',(0,.05,top+.66),YR,.02,72); [cyl(.085,.03,'ember',(s*.195,.05,top+.66),YR,.006,72) for s in(-1,1)]
    slab(lambda x,y,o:f(x,y,o-.04),1.9,1.26,.07,.09,'shell',.025); slab(lambda x,y,o:f(x,y,o+.05),1.76,1.12,.035,.008,'dark',.003); G=lambda x,y,o:f(x,y,o+.058)
    for i in range(6):
        for j in range(4): cx,cy=(i-2.5)*.288,(j-1.5)*.272; slab(lambda x,y,o:G(cx+x,cy+y,o),.268,.252,.03,.006,'ember' if (i,j)==(4,2) else 'glass',.0025); [seam(lambda x,y,o:G(x,y,o+.006),line((cx+q*.07,cy-.122),(cx+q*.07,cy+.122),2),.003,'alu',.001) for q in(-1,1)]
    slab(lambda x,y,o:f(-x,y,-.04-o),1.3,.8,.06,.04,'slate',.014); [slab(lambda x,y,o,k=k:f(-x,-.28+k*.07+y,-.08-o),1.1,.03,.015,.01,'slate',.004) for k in range(9)]

# ---------------------------------------------------------------- retail
def cart():
    zb,zt=.62,1.20; O=lambda s,z:[(-.52-.16*s+(x+.5)*(1.02+.26*s),y*(.60+.14*s),z) for x,y in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]]
    def rnd(P,k=.12): # corners rounded
        out=[];n=len(P)
        for i in range(n): p=Vector(P[i]); a=(Vector(P[i-1])-p).normalized(); b=(Vector(P[(i+1)%n])-p).normalized(); out+=[p+a*k*(1-t)**2+b*k*t**2 for t in(0,.25,.5,.75,1)]
        return out
    for t,r,m in((0,.026,'alu'),(.25,.014,'alu'),(.5,.014,'alu'),(.75,.014,'alu'),(1,.034,'shell')): q=rnd(O(t,zb+(zt-zb)*t)); sweep(q+[q[0]],lambda k,L,r=r:r,m,14)
    def wire(a,b,c,d,n):
        for i in range(1,n): t=i/n; bar(Vector(a).lerp(Vector(b),t),Vector(d).lerp(Vector(c),t),.011,'alu',12)
    lo,hi=O(0,zb),O(1,zt); [wire(lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i],n) for i,n in((0,13),(1,7),(2,13),(3,7))]; wire(lo[0],lo[1],lo[2],lo[3],13)
    for s in(-1,1):
        pipe([(.66,s*.34,1.20),(.72,s*.34,.95),(.64,s*.32,.60),(.50,s*.31,.36),(.30,s*.31,.26),(-.30,s*.29,.24),(-.58,s*.28,.22)],.030,'slate'); pipe([(.62,s*.36,1.18),(.80,s*.36,1.30),(.90,s*.36,1.36)],.030,'slate')
        for x,y in((.42,.31),(-.52,.28)): box((.05,.09,.11),'slate',(x,s*y,.17),.014); wheel((x,s*y,.105),.105,.075,-s)
    bar((.90,-.40,1.36),(.90,.40,1.36),.045,'ember',48); [cyl(.05,.03,'dark',(.90,s*.41,1.36),X9,.01,48) for s in(-1,1)]
    a=R(40); f=lambda x,y,o:(.76+y*sin(a)*1-o*cos(a)*0+o*.6,x,1.40+y*cos(a)+o*.5); T=lambda x,y,o:Vector((.70,0,1.42))+Vector((0,x,0))+Vector((-.55,0,.83)).normalized()*y+Vector((.83,0,.55)).normalized()*o; slab(T,.40,.30,.05,.05,'shell',.018); g=lambda x,y,o:T(x,y,o+.05); wave(glass(g,0,.03,.32,.17,.025),0,0,.26,20,.09); [slab(lambda x,y,o,i=i:g((i-1)*.09+x,-.105+y,o),.07,.04,.012,.01,'ember' if i==2 else 'slate',.004) for i in range(3)]
    # shopping
    block(.34,.30,.44,.05,'shell',(-.22,-.06,.88),.025); B=lambda x,y,o:(-.22+x,-.21-o,.88+y); seam(B,outline(.28,.36,.03),.005,cyc=True); cyl(.11,.42,'ember',(.18,.08,.87),None,.03,72); cyl(.05,.12,'slate',(.18,.08,1.13),None,.01,48); block(.28,.24,.30,.04,'slate',(-.02,.14,.80),.025); cyl(.10,.36,'shell',(.42,-.08,.84),None,.03,72); cyl(.10,.04,'alu',(.42,-.08,1.03),None,.008,72)

def gift():
    W=1.16; box((W,W,.84),'shell',(0,0,.49),.05,seg=5); [cyl(.07,.06,'dark',(x,y,.04),None,.01,36) for x in(-.42,.42) for y in(-.42,.42)]; box((W+.10,W+.10,.24),'shell',(0,0,1.02),.05,seg=5); q=W/2
    for rz in(0,90): box((.20,W+.022,.86),'ember',(0,0,.49),.048,(0,0,rz),4); box((.20,W+.122,.262),'ember',(0,0,1.02),.05,(0,0,rz),4)
    F=flat(0,-q,.46); wave(glass(F,-.335,.16,.34,.17,.03),0,0,.28,20,.11); [key(F,-.335+(i-1)*.115,-.01,.09,.085) for i in range(3)]; grid(F,-.335,-.20,.36,.20); dial(F,.335,.06,.15,.05); led(F,.335,-.20,.022); [seam(lambda x,y,o,s=s:(s*(q+o),x,.46+y),outline(.96,.64,.05,20),.006,cyc=True) for s in(-1,1)] if False else None
    for s in(-1,1): # bow
        L=smooth([(0,0),(.16,.10),(.36,.30),(.50,.28),(.50,.12),(.34,.03),(.14,.0)],10); n=len(L); vs=[]
        for x,z in L: wd=.085+.07*min(1,abs(x)/.4); vs+=[(s*x,-wd,1.16+z),(s*x,wd,1.16+z)]
        inn=[]; cx,cz=.30,.15
        for x,z in L: d=math.hypot(x-cx,z-cz) or 1; k=.022; wd=.085+.07*min(1,abs(x)/.4); inn+=[(s*(x-(x-cx)/d*k),-wd,1.16+z-(z-cz)/d*k),(s*(x-(x-cx)/d*k),wd,1.16+z-(z-cz)/d*k)]
        m=2*n; mesh(vs+inn,[(2*i,2*i+1,(2*i+3)%m,(2*i+2)%m) for i in range(n)]+[(m+2*i,m+2*i+1,m+(2*i+3)%m,m+(2*i+2)%m) for i in range(n)]+[(2*i+e,(2*i+2)%m+e,m+(2*i+2)%m+e,m+2*i+e) for i in range(n) for e in(0,1)],'ember')
        slab(lambda x,y,o,s=s:(s*(.20+y*.72)+x*.35,-.24-y*.62+x*.6*s,1.155+o+.10*max(0,.1-abs(y))),.17,.46,.02,.02,'ember',.007)
    sph(.10,'ember',(0,0,1.22),(1.05,1.2,.95)); cyl(.055,.03,'alu',(0,0,1.31),None,.008,64)

def shop():
    top=plinth(1.72,1.06,.12,.12,scr=False); z=top; [box((.09,.09,h),'shell',(x,y,z+h/2),.02) for x in(-.70,.70) for y,h in((-.36,1.0),(.38,1.2))]; box((1.50,.10,1.34),'shell',(0,.44,z+.67),.03); back(.49,z+.72,1.1,.8,9); box((1.50,.62,.46),'shell',(0,-.10,z+.23),.045,seg=5); box((1.58,.70,.06),'slate',(0,-.10,z+.48),.018)
    F=flat(0,-.41,z+.23); wave(glass(F,-.40,.03,.52,.19,.035),0,0,.42,28,.13); [key(F,-.03+i*.125,.03,.1,.1,'ember' if i==2 else 'shell') for i in range(3)]; grid(F,.52,.0,.30,.26); seam(F,line((-.70,-.13),(.32,-.13)),.005)
    box((1.36,.30,.035),'slate',(0,.24,z+.80),.01)
    # what's for sale
    for x,k in((-.56,0),(-.34,1),(-.12,2),(.12,0),(.34,1),(.56,2)):
        y=.24; b=z+.818
        if k==0: cyl(.065,.20,'shell',(x,y,b+.10),None,.02,48); cyl(.035,.06,'ember' if x<0 else 'slate',(x,y,b+.23),None,.008,36)
        elif k==1: block(.17,.13,.17,.03,'slate' if x<0 else 'shell',(x,y,b+.085),.015); led(lambda a,c,o,x=x:(x+a,y-.065-o,b+.10+c),0,0,.022)
        else: sph(.085,'shell',(x,y,b+.075)); cyl(.01,.05,'slate',(x,y,b+.17),None,.002,16)
    block(.30,.22,.20,.04,'shell',(-.46,-.10,z+.61),.03); S=lambda x,y,o:(-.46+x,-.21-o,z+.61+y); digits(glass(S,0,.015,.22,.09,.018),-.075,0,'12.5',.055); cyl(.10,.02,'alu',(.42,-.12,z+.52),None,.006,72); [sph(.055,'ember',(.42+dx,-.12+dy,z+.565+dz)) for dx,dy,dz in((-.055,-.02,0),(.055,-.02,0),(0,.06,0),(0,0,.075))]
    # awning: folds, like the logo's walls
    n=9; w=1.80/n
    for i in range(n):
        x0=-.90+i*w; m='ember' if i%2==0 else 'shell'; P=[(.46,z+1.36),(.20,z+1.33),(-.18,z+1.20),(-.52,z+1.02),(-.555,z+.98)]; P=smooth(P,6,False); vs=[]
        for y,zz in P: vs+=[(x0+.002,y,zz),(x0+w-.002,y,zz),(x0+w-.002,y+.012,zz-.028),(x0+.002,y+.012,zz-.028)]
        N_=len(P); mesh(vs,[(k*4+j,k*4+(j+1)%4,k*4+4+(j+1)%4,k*4+4+j) for k in range(N_-1) for j in range(4)]+[(3,2,1,0),tuple((N_-1)*4+j for j in range(4))],m)
        ext([(-w/2+.002,.02)]+[((w/2-.002)*cos(R(q)),-.06+(w/2-.002)*.75*sin(R(q))) for q in range(180,361,15)]+[(w/2-.002,.02)],.026,m,(x0+w/2,-.548,z+.985),X9,.005,2)
    box((1.80,.05,.07),'slate',(0,.46,z+1.34),.015)
    slab(lambda x,y,o:(x,.30-o,z+1.52+y),.96,.26,.06,.05,'shell',.02); Gs=lambda x,y,o:(x,.25-o,z+1.52+y); g=glass(Gs,0,0,.86,.17,.035); wave(g,0,0,.74,46,.12); [bar((x,.32,z+1.34),(x,.32,z+1.42),.02,'slate') for x in(-.3,.3)]

def register():
    [box((.17,.12,.08),'dark',(x,y,.05),.012) for x in(-.48,.48) for y in(-.26,.34)]; block(1.36,.98,.30,.08,'shell',(0,.06,.23),.045,5); F=flat(0,-.43,.23)
    box((1.18,.30,.20),'shell',(0,-.52,.235),.03); D_=flat(0,-.67,.235); slab(D_,1.26,.26,.05,.035,'shell',.014); G=lambda x,y,o:D_(x,y,o+.035); grid(G,.38,0,.3,.13); led(G,-.50,0,.024); slab(lambda x,y,o:G(-.05+x,-.0+y,o),.34,.05,.025,.022,'alu',.008); box((1.08,.22,.02),'dark',(0,-.53,.332),.002); [cyl(.05,.012,'alu' if (i+j)%3 else 'ember',(-.40+i*.16+(j%2)*.02,-.58+j*.09,.348+.006*((i*j)%2)),None,.003,48) for i in range(6) for j in range(2)]
    a=R(28); prof=[(-.40,.36),(-.40,.44),(.02,.80),(.10,.98),(.44,.98),(.52,.90),(.52,.36)]; ext([(y,z) for y,z in prof],1.26,'shell',(0,0,0),(90,0,90),.05,5)
    b=math.atan2(.36,.42); K=lambda x,y,o:(x,-.19+y*cos(b)-o*sin(b),.62+y*sin(b)+o*cos(b))
    for j in range(4):
        for i in range(4): key(K,-.44+i*.145,.17-j*.115,.12,.092,'slate' if i==3 else 'shell',.026)
    [key(K,.28,.17-j*.115,.20,.092,'shell',.026) for j in range(2)]; key(K,.28,-.12,.20,.205,'ember',.03); dial(K,.49,.10,.07,.05) if False else None
    cyl(.05,.22,'slate',(0,.30,1.04),None,.01,64); H=lambda x,y,o:(x,.22-.22*y-o,1.30+y); slab(lambda x,y,o:H(x,y,o-.12),1.0,.36,.07,.14,'shell',.04); g=glass(lambda x,y,o:H(x,y,o+.02),0,0,.88,.25,.04); digits(g,-.38,0,'128.40',.15); [dots(g,[(.34+(i%2)*.05,-.05+(i//2)*.05) for i in range(6)],.010,'ember',.0015,14)]
    y0=.40; paper([(.36,.95),(.36,1.05),(.33,1.16),(.25,1.24)],.0001) if False else None; block(.34,.24,.10,.04,'slate',(.40,.34,1.0),.02); P,L=paper([(.34,1.02),(.34,1.12),(.32,1.22),(.25,1.30),(.16,1.33)],.24) if False else (None,None)
    S=lambda x,y,o:(.63+o,x,.66+y); dl=cyl(.13,.06,'slate',(.655,.18,.62),YR,.015,96); bar((.68,.18,.62),(.72,.18,.62),.05,'alu',48); bar((.72,.18,.62),(.72,-.02,.88),.024,'alu'); sph(.055,'ember',(.72,-.035,.90)); back(.52,.62,.9,.4,6)

# ---------------------------------------------------------------- more tools
def loft(secs,mat,e=.05,loc=(0,0,0)): # rounded rectangles stacked: (z,w,d,r[,cx,cy])
    S=[tuple(q)+(0,)*(6-len(q)) for q in secs]; S=smooth(S,8,False) if len(S)>2 else [tuple(S[0][i]+(S[1][i]-S[0][i])*k/6 for i in range(6)) for k in range(7)]
    a,b=S[0],S[-1]; cap=lambda q,s:[(q[0]+s*e*(1-sin(pi/2*k/5)) if s>0 else q[0]-e*(1-sin(pi/2*k/5)),q[1]-2*e*(1-cos(pi/2*k/5)),q[2]-2*e*(1-cos(pi/2*k/5)),max(.01,q[3]-e*(1-cos(pi/2*k/5))),q[4],q[5]) for k in range(6)]
    top=[(b[0]-e+e*sin(pi/2*k/5),b[1]-2*e*(1-cos(pi/2*k/5)),b[2]-2*e*(1-cos(pi/2*k/5)),max(.01,b[3]-e*(1-cos(pi/2*k/5))),b[4],b[5]) for k in range(6)]; bot=[(a[0]+e-e*sin(pi/2*k/5),a[1]-2*e*(1-cos(pi/2*k/5)),a[2]-2*e*(1-cos(pi/2*k/5)),max(.01,a[3]-e*(1-cos(pi/2*k/5))),a[4],a[5]) for k in range(5,-1,-1)]
    S=bot+[q for q in S if a[0]+e<q[0]<b[0]-e]+top; vs=[]
    for z,w,d,r,cx,cy in S:
        o=[]
        P=rr(w,d,r,8); L=len(P)
        for i in range(L):
            o.append(P[i]);
            if (i+1)%9==0: p,q=P[i],P[(i+1)%L]; o+=[(p[0]+(q[0]-p[0])*t/6,p[1]+(q[1]-p[1])*t/6) for t in range(1,6)]
        vs+=[(loc[0]+x+cx,loc[1]+y+cy,loc[2]+z) for x,y in o]
    n=len(o); return mesh(vs,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(len(S)-1) for i in range(n)]+[tuple(range(n))[::-1],tuple((len(S)-1)*n+i for i in range(n))],mat)
def puff(H,T,Tb,mat,loc,c=(0,0),m=20,p=2.6): # an outline blown up to the front (T) and the back (Tb)
    n=len(H); D=lambda u:max(0,1-u**p)**.5; seq=[(sin(pi/2*k/m),T*D(sin(pi/2*k/m))) for k in range(1,m+1)]+[(sin(pi/2*k/m),-Tb*D(sin(pi/2*k/m))) for k in range(m-1,0,-1)]
    F=lambda x,y,o:(loc[0]+x,loc[1]-o,loc[2]+y); vs=[F(*c,T)]+[F(c[0]+(x-c[0])*u,c[1]+(y-c[1])*u,o) for u,o in seq for x,y in H]+[F(*c,-Tb)]; e=len(vs)-1;k=len(seq)-1
    return mesh(vs,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+k_*n+i,1+(k_+1)*n+i,1+(k_+1)*n+(i+1)%n,1+k_*n+(i+1)%n) for k_ in range(len(seq)-1) for i in range(n)]+[(e,1+k*n+(i+1)%n,1+k*n+i) for i in range(n)],mat)
def foil(a,b,ca,cb,t,mat,fin_=False,n=12): # a wing from a to b, chord along x
    a,b=Vector(a),Vector(b); vs=[]
    for j in range(n+1):
        k=j/n; q=a.lerp(b,k); c=(ca+(cb-ca)*k)*(1 if k<.92 else math.sqrt(max(.04,1-((k-.92)/.08)**2))); h=c*t
        for i in range(24): u=2*pi*i/24; X=c*.5*cos(u); Y=h*.5*sin(u)*(1-.35*cos(u)); vs.append(tuple(q+(Vector((X,Y,0)) if fin_ else Vector((X,0,Y)))))
    return mesh(vs,[(j*24+i,j*24+(i+1)%24,(j+1)*24+(i+1)%24,(j+1)*24+i) for j in range(n) for i in range(24)]+[tuple(range(24))[::-1],tuple(n*24+i for i in range(24))],mat)
def leaf(b,az,L,W,mat,rise=60,droop=70,t=.035): # a leaf that bows over
    P=[Vector(b)]; n=18
    for j in range(n): e=R(rise-droop*j/n); P.append(P[-1]+Vector((cos(az)*cos(e),sin(az)*cos(e),sin(e)))*L/n)
    side=Vector((-sin(az),cos(az),0)); vs=[]
    for j,p in enumerate(P):
        k=j/n; w=W*max(.02,sin(pi*min(1,k**.72)))**.85; tg=(P[min(j+1,n)]-P[max(j-1,0)]).normalized(); up=-side.cross(tg).normalized()
        for i in range(20): u=2*pi*i/20; vs.append(tuple(p+side*w*cos(u)+up*(t*.5*sin(u)+.12*w*abs(cos(u)))))
    mesh(vs,[(j*20+i,j*20+(i+1)%20,(j+1)*20+(i+1)%20,(j+1)*20+i) for j in range(n) for i in range(20)]+[tuple(range(20))[::-1],tuple(n*20+i for i in range(20))],mat); sweep([P[0]]+[p+Vector((0,0,.004)) for p in P[1:15]],lambda k,_:.011*(1-.7*k),'dark' if mat!='slate' else 'shell',8)
def lay(F,P,c,mat,t,sx=1): # a soft-edged flap with any outline, laid on F
    n=len(P); vs=[F(*c,t)]
    for q,o in((.2,t),(.4,t),(.6,t),(.8,t),(.92,t*.98),(.97,t*.8),(.995,t*.35),(1,.001)): vs+=[F(c[0]+(x-c[0])*q*sx,c[1]+(y-c[1])*q,o) for x,y in P]
    return mesh(vs,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+k*n+i,1+k*n+(i+1)%n,1+(k+1)*n+(i+1)%n,1+(k+1)*n+i) for k in range(7) for i in range(n)],mat)
def face(g,s=1): [slab(lambda x,y,o,q=q:g(q*.17*s+x,.035*s+y,o),.075*s,.13*s,.037*s,.004,'ember',.0015) for q in(-1,1)]; dots(g,[((i-3)*.028*s,(-.105+.012*abs(i-3)**1.4*.5)*s) for i in range(7)],.0065*s,'ember',.0015,12)
def cover(f,w,h,r=.03,mat='glass'): slab(f,w,h,r,.01,mat,.004); return lambda x,y,o:f(x,y,o+.01)

# ---------------------------------------------------------------- consumer goods
def spray():
    b=loft([(.05,.72,.46,.17),(.35,.76,.48,.18),(.78,.72,.46,.18),(1.02,.46,.36,.15),(1.12,.26,.26,.12)],'shell',.05); F=proj(b,'y',-1); g=cover(lambda x,y,o:F(x,.66+y,o),.42,.17); wave(g,0,0,.34,26,.12); [key(lambda x,y,o:F(x,.48+y,o),(i-1)*.13,0,.105,.09) for i in range(3)]; grid(lambda x,y,o:F(x,.27+y,o),0,0,.44,.18); block(.58,.32,.04,.12,'dark',(0,0,.03),.008)
    knurled((0,0,1.16),.15,.10,'slate'); ext(smooth([(-.34,1.30),(-.36,1.42),(-.28,1.50),(.05,1.52),(.24,1.46),(.27,1.30),(.16,1.20),(-.14,1.20),(-.20,1.28)],8),.24,'shell',(0,0,0),X9,.06,6)
    cyl(.075,.10,'ember',(-.40,0,1.38),YR,.015,64); cyl(.03,.03,'dark',(-.455,0,1.38),YR,.004,32); ext(smooth([(-.17,1.24),(-.26,1.14),(-.29,.98),(-.24,.97),(-.18,1.08),(-.09,1.20)],8),.13,'ember',(0,0,0),X9,.025,4)
    [cyl(.045,.02,'alu',(.08,s*.12,1.38),X9,.006,48) for s in(-1,1)]; [slab(lambda x,y,o,i=i:(-.06-i*.045+x,-.12-o,1.44+y),.022,.07,.01,.006,'slate',.002) for i in range(3)]; back(.225,.55,.42,.5,7)

def can():
    r=.46; f=lambda x,y,o:((r+o)*sin(x/r),-(r+o)*cos(x/r),.76+y); ring(smooth([(.001,.09),(.30,.09),(.34,.03),(.37,.03),(.43,.11),(r,.19),(r,.5),(r,1.0),(r,1.32),(.43,1.41),(.385,1.475),(.39,1.50),(.37,1.505),(.355,1.45),(.34,1.446),(.30,1.445),(.05,1.44),(.02,1.42),(.001,1.38)],6)[:-6],'shell',v=160); ring(smooth([(.352,1.43),(.392,1.485),(.386,1.515),(.366,1.515),(.35,1.462),(.34,1.455)],5),'alu',v=160); cyl(.352,.02,'alu',(0,0,1.452),None,.003,120)
    T=lambda x,y,o:(x,y,1.462+o); seam(T,[(x*.7,y-.15) for x,y in circ(0,0,.13,48)],.006,cyc=True); L=outline(.17,.30,.08,14); sweep([T(x,.02+y,.03) for x,y in L+L[:1]],lambda k,_:.022,'ember',14); cyl(.045,.03,'ember',T(0,-.04,.02),None,.006,40)
    g=cover(lambda x,y,o:f(x,.24+y,o),.74,.24,.04); wave(g,-.10,.02,.46,32,.15); [slab(lambda x,y,o,i=i:g(.21+i*.045+x,.02+y,o),.03,.10,.007,.0016,'ember' if i<3 else 'slate',.0006) for i in range(4)]; [key(lambda x,y,o:f(x,.02+y,o),(i-1.5)*.15,0,.12,.10,'ember' if i==3 else 'shell') for i in range(4)]; grid(lambda x,y,o:f(x,-.24+y,o),0,0,.74,.30,.034,.0095)
    [seam(f,[(2*pi*r*i/160,y) for i in range(160)],.006,'dark',.0045,cyc=True) for y in(.44,-.46)]; h=lambda x,y,o:f(x+pi*r,y,o); slab(lambda x,y,o:h(x,0+y,o),.6,.7,.05,.02,'slate',.008); [slab(lambda x,y,o,k=k:h(x,-.24+k*.08+y,o+.02),.48,.028,.014,.008,'slate',.003) for k in range(7)]

def perfume():
    block(1.10,.58,.98,.09,'shell',(0,0,.56),.055,6); [box((.15,.1,.06),'dark',(x,y,.05),.01) for x in(-.36,.36) for y in(-.16,.16)]; F=flat(0,-.29,.56); c=(-.20,.08); cyl(.27,.03,'alu',tuple(F(*c,.004)),X9,.006,128); cyl(.245,.035,'glass',tuple(F(*c,.008)),X9,.005,128); g=lambda x,y,o:F(c[0]+x,c[1]+y,o+.0265); wave(g,0,0,.36,26,.18); dots(g,[(.215*cos(R(a)),.215*sin(R(a))) for a in range(0,360,12)],.004,'ember',.0015,8)
    dial(F,.30,.22,.10); [key(F,.30,-.0-i*.115,.17,.09) for i in range(2)]; grid(F,-.20,-.32,.52,.14); led(F,.30,-.32,.022); back(.29,.56,.8,.66,8)
    cyl(.17,.06,'slate',(0,0,1.07),None,.012,96); knurled((0,0,1.14),.135,.10,'alu'); block(.30,.26,.20,.06,'shell',(0,0,1.29),.03); cyl(.035,.03,'dark',(0,-.135,1.29),X9,.005,40); cyl(.06,.03,'alu',(0,0,1.40),None,.01,48); sph(.06,'slate',(0,0,1.44))
    hose([(.14,0,1.29),(.30,-.02,1.33),(.50,-.04,1.25),(.66,-.08,1.02),(.74,-.12,.72),(.75,-.14,.52)],.030,'ember',.024); cyl(.05,.05,'alu',(.75,-.14,.48),None,.008,48); sph(.175,'ember',(.75,-.14,.30),(1,1,1.12),u=64,v=40); sph(.03,'slate',(.75,-.14,.115)) if False else None; cyl(.05,.05,'alu',(.17,0,1.29),YR,.008,48)

def parcel():
    top=plinth(1.36,1.06,.22,.16,scr=False); F=flat(0,-.53,top-.11); digits(glass(F,-.36,0,.42,.14,.026),-.16,0,'2.40',.09); [key(F,.0+i*.115,0,.09,.09) for i in range(3)]; dial(F,.46,0,.075,.035); block(1.08,.86,.04,.08,'slate',(0,0,top+.02),.012)
    z=top+.04+.42; box((1.0,.80,.84),'shell',(0,0,z),.028,seg=4); G=flat(0,-.40,z); box((.17,.812,.852),'ember',(0,0,z),.03,seg=4); seam(lambda x,y,o:(y,x,z+.42+o),line((-.39,0),(.39,0)),.005)
    slab(lambda x,y,o:G(-.29+x,.0+y,o),.34,.46,.02,.006,'ash',.002); P=lambda x,y,o:G(-.29+x,y,o+.006); [slab(lambda x,y,o,x0=x0,w=w:P(x0+x,.13+y,o),w,.13,.001,.0015,'dark',.0004) for x0,w in((-.13,.012),(-.105,.02),(-.075,.008),(-.05,.016),(-.02,.026),(.01,.008),(.035,.02),(.06,.01),(.085,.022),(.115,.012),(.135,.01))]; [slab(lambda x,y,o,y0=y0,w=w:P(-.14+w/2+x,y0+y,o),w,.014,.004,.0015,'dark',.0005) for y0,w in((.0,.26),(-.05,.2),(-.10,.24))]; slab(lambda x,y,o:P(.08+x,-.17+y,o),.10,.06,.008,.0015,'ember',.0005)
    slab(lambda x,y,o:G(.30+x,.24+y,o),.16,.06,.03,.004,'dark',.001); ext([(0,.10),(-.07,.0),(-.03,.0),(-.03,-.10),(.03,-.10),(.03,.0),(.07,.0)],.004,'dark',tuple(G(.24,-.22,.002)),X9,.0005,1); ext([(0,.10),(-.07,.0),(-.03,.0),(-.03,-.10),(.03,-.10),(.03,.0),(.07,.0)],.004,'dark',tuple(G(.38,-.22,.002)),X9,.0005,1); S=lambda x,y,o:(.50+o,x,z+y); slab(lambda x,y,o:S(x,.22+y,o),.18,.06,.03,.004,'dark',.001)

# ---------------------------------------------------------------- fashion
def heel():
    top=plinth(1.30,.80,.20,.26,scr=False,y=0); F=flat(0,-.40,top-.10); wave(glass(F,-.20,0,.46,.11,.026),0,0,.38,26,.085); [key(F,.14+i*.105,0,.08,.08) for i in range(2)]; led(F,.36,0); Z=top; H=.62
    ez=lambda t:0 if t<.22 else H*(lambda k:k*k*(3-2*k))((min(1,(t-.22)/.62))); CC={}; dense=lambda K:CC.setdefault(id(K),smooth(K,16,False)); lerp=lambda K,t:next((a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]+1e-9) for a,b in zip(dense(K),dense(K)[1:]) if a[0]<=t<=b[0]),K[-1][1])
    X=lambda t:-.66+1.26*t; w=[(0,.03),(.03,.085),(.10,.135),(.24,.165),(.42,.14),(.62,.105),(.82,.112),(.93,.10),(.98,.065),(1,.025)]; hh=[(0,.03),(.05,.062),(.16,.095),(.30,.13),(.48,.135),(.66,.135),(.85,.175),(1,.19)]; A=[(0,1),(.12,1),(.24,.995),(.32,.90),(.42,.68),(.55,.54),(.72,.52),(.88,.60),(1,.66)]
    N=70;M=48; 
    def sk(q):
        vs=[]
        for j in range(N+1):
            t=j/N; W=max(.004,lerp(w,t)-q); h=max(.004,lerp(hh,t)-q*.6); a=min(1,lerp(A,t))*pi*.999
            for i in range(M+1): ph=-a+2*a*i/M; s_=sin(ph); c_=cos(ph); y=W*math.copysign(abs(s_)**.8,s_); z=(h*(1-math.copysign(abs(c_)**.75,c_))) if True else 0; vs.append((X(t),y,Z+.035+ez(t)+q*.5+z*(1 if c_<0 or True else 1)))
        return vs
    o,i_=sk(0),sk(.014); n=len(o); G=[(j*(M+1)+i,j*(M+1)+i+1,(j+1)*(M+1)+i+1,(j+1)*(M+1)+i) for j in range(N) for i in range(M)]; Rm=[(j*(M+1)+e,(j+1)*(M+1)+e,n+(j+1)*(M+1)+e,n+j*(M+1)+e) for j in range(N) for e in(0,M)]; mesh(o+i_,G+[tuple(n+k for k in f[::-1]) for f in G]+Rm,'shell')
    vs=[] # sole
    for j in range(N+1):
        t=j/N; W=lerp(w,t)*.98+.004
        for y,z in((-W,.0),(W,.0),(W,.036),(-W,.036)): vs.append((X(t),y,Z+ez(t)+z+.001))
    mesh(vs,[(j*4+i,j*4+(i+1)%4,(j+1)*4+(i+1)%4,(j+1)*4+i) for j in range(N) for i in range(4)]+[(3,2,1,0),tuple(N*4+k for k in range(4))],'ember')
    sweep([(.53,0,Z+H+.03),(.535,0,Z+H-.06),(.55,0,Z+H*.6),(.575,0,Z+H*.25),(.58,0,Z+.03)],lambda k,L:.082*(1-k)**1.3+.026,'ember',28); cyl(.034,.035,'dark',(.58,0,Z+.017),None,.004,32)
    f=lambda x,y,o:(-.38+x,-(.155+o),Z+.17+y); cyl(.05,.03,'alu',(.34,-.105,Z+H+.10),X9,.008,48); spun(.043,lambda x,y,o:(.34+x,-.119-o,Z+H+.10+y),o0=.003); st=[(.34+.0,-.10,Z+H+.12),(.33,-.135,Z+H+.27),(.38,-.09,Z+H+.40),(.44,0,Z+H+.43),(.38,.09,Z+H+.40),(.33,.135,Z+H+.27),(.34,.10,Z+H+.12)]; pipe(st,.018,'slate')

def glasses():
    top=plinth(1.10,.86,.18,.24,scr=False); F=flat(0,-.43,top-.09); wave(glass(F,-.16,0,.42,.10,.024),0,0,.34,24,.08); [key(F,.16+i*.10,0,.078,.076) for i in range(2)]; led(F,.38,0); cyl(.09,.44,'slate',(0,.0,top+.2),None,.02,72); ext(smooth([(-.11,-.12),(-.03,.13),(.03,.13),(.11,-.12)],8),.14,'slate',(0,-.10,top+.42),X9,.03,4); cyl(.13,.04,'alu',(0,0,top+.02),None,.01,72)
    z=top+.56; f=lambda x,y,o:(x,-.17+.16*(x/.8)**2-o,z+y)
    for s in(-1,1):
        P=smooth([(.12,.10),(.16,.25),(.42,.29),(.72,.27),(.80,.14),(.74,-.12),(.56,-.25),(.32,-.24),(.17,-.10)],10); sweep([f(s*x,y,.02) for x,y in P+P[:2]],lambda k,L:.048,'shell',22); cx=sum(p[0] for p in P)/len(P);cy=sum(p[1] for p in P)/len(P)
        vs=[f(s*cx,cy,.045)]+[f(s*(cx+(x-cx)*q),cy+(y-cy)*q,.012+.033*(1-q*q)) for q in(.25,.5,.75,.98) for x,y in P]; n=len(P); mesh(vs,[(0,1+i,1+(i+1)%n) for i in range(n)]+[(1+k*n+i,1+(k+1)*n+i,1+(k+1)*n+(i+1)%n,1+k*n+(i+1)%n) for k in range(3) for i in range(n)],'glass')
        g=lambda x,y,o,s=s:f(s*.46+x,.04+y,o+.012+.033*max(0,1-(x/.33)**2-(y/.26)**2)+.003); wave(g,0,0,.36,24,.17) if s<0 else (digits(g,-.17,.03,'10:41',.11),dots(g,[(-.15+i*.0225,-.09) for i in range(14)],.0045,'ember',.0015,10))
        box((.10,.07,.12),'alu',(s*.80,-.02,z+.15),.02); pipe([(s*.82,.0,z+.15),(s*.83,.30,z+.15),(s*.81,.62,z+.14),(s*.77,.84,z+.02)],.038,'shell'); pipe([(s*.812,.60,z+.142),(s*.785,.76,z+.08),(s*.75,.94,z-.06)],.045,'ember'); grid(lambda x,y,o,s=s:(s*(.858+o),.22+x,z+.15+y),0,0,.2,.035,.028,.008)
    pipe([f(-.16,.17,.02),f(0,.21,.035),f(.16,.17,.02)],.042,'shell')

def bag():
    b=loft([(.05,1.26,.46,.14),(.5,1.22,.44,.15),(1.02,1.06,.34,.14)],'shell',.06); [box((.13,.08,.05),'dark',(x,y,.035),.01) for x in(-.44,.44) for y in(-.12,.12)]; F=proj(b,'y',-1); P=smooth([(-.40,1.0),(-.47,.86),(-.46,.70),(-.34,.55),(0,.49),(.34,.55),(.46,.70),(.47,.86),(.40,1.0),(0,1.01)],10); c=(0,.76); lay(F,P,c,'shell',.036); seam(lambda x,y,o:F(x,y,o+.036),[(c[0]+(x-c[0])*.93,c[1]+(y-c[1])*.93) for x,y in P],.005,cyc=True)
    G=lambda x,y,o:F(x,.60+y,o+.03); cyl(.115,.05,'slate',tuple(G(0,0,.015)),X9,.012,96); cyl(.098,.05,'alu',tuple(G(0,0,.03)),X9,.008,96); H=flat(0,G(0,0,.055)[1],.60); spun(.09,H,o0=.003); slab(lambda x,y,o:H(x,.055+y,o+.004),.008,.03,.003,.003,'dark',.001)
    g=cover(lambda x,y,o:F(-.28+x,.28+y,o),.40,.16); wave(g,0,0,.32,24,.11); [key(lambda x,y,o:F(x,.28+y,o),.05+i*.115,0,.09,.085) for i in range(2)]; grid(lambda x,y,o:F(.42+x,.28+y,o),0,0,.18,.16,.029,.0082)
    for s in(-1,1): tor(.055,.014,'alu',(s*.38,-.0,1.09),X9,a=48); cyl(.035,.06,'slate',(s*.38,0,1.02),None,.008,36)
    pipe([(-.38,0,1.13),(-.40,0,1.32),(-.28,0,1.58),(0,0,1.68),(.28,0,1.58),(.40,0,1.32),(.38,0,1.13)],.044,'ember'); B=proj(b,'y',1); slab(lambda x,y,o:B(-x,.5+y,o),.9,.6,.06,.02,'slate',.008); [slab(lambda x,y,o,k=k:B(-x,.28+k*.072+y,o+.02),.74,.024,.012,.008,'slate',.003) for k in range(7)]

def sewing():
    block(1.62,.66,.20,.10,'shell',(0,0,.17),.045,5); [cyl(.06,.06,'dark',(x,y,.035),None,.01,36) for x in(-.64,.64) for y in(-.2,.2)]; box((.62,.40,.02),'alu',(-.46,0,.278),.006); [slab(lambda x,y,o,i=i:(-.58+x,-.10+i*.05+y,.288+o),.16,.018,.004,.006,'slate',.002) for i in range(5)]; F0=flat(0,-.33,.17); grid(F0,-.42,0,.5,.09); led(F0,.62,0)
    b=ext(smooth([(.22,.24),(.24,.70),(.12,.80),(-.42,.80),(-.50,.72),(-.70,.72),(-.76,.82),(-.76,1.10),(-.66,1.22),(.55,1.24),(.72,1.12),(.74,.70),(.72,.24)],8),.44,'shell',(0,0,0),X9,.08,7); F=proj(b,'y',-1)
    wave(cover(lambda x,y,o:F(-.36+x,1.02+y,o),.46,.18),0,0,.38,26,.13); [key(lambda x,y,o:F(x,1.02+y,o),-.04+i*.125,0,.10,.10) for i in range(2)]; K=lambda x,y,o:(x,F(.46,.98,o)[1],y); dial(K,.46,.98,.14); [cyl(.055,.05,'slate',(.36+i*.2,-.235,.62),X9,.01,48) for i in range(2)]; [spun(.045,lambda x,y,o,i=i:(.36+i*.2+x,-.26-o,.62+y),o0=.003) for i in range(2)]; grid(K,.46,.42,.32,.12)
    cyl(.22,.07,'slate',(.80,0,.98),YR,.018,96); cyl(.18,.05,'alu',(.83,0,.98),YR,.01,96); spun(.165,lambda x,y,o:(.8555+o,x,.98+y),o0=.003); cyl(.025,.06,'dark',(.88,.11,1.06),YR,.006,24)
    cyl(.055,.12,'slate',(-.60,0,.70),None,.012,48); cyl(.022,.22,'alu',(-.60,0,.60),None,.004,24); cyl(.009,.20,'alu',(-.60,0,.40),None,.002,12); box((.12,.03,.10),'alu',(-.57,-.03,.46),.01); box((.16,.12,.02),'alu',(-.60,-.02,.335),.006)
    cyl(.14,.02,'slate',(.10,0,1.25),None,.005,72); cyl(.10,.24,'ember',(.10,0,1.38),None,.012,72); [seam(lambda x,y,o,k=k:(.10+(.1+o)*cos(x),(.1+o)*sin(x),1.29+k*.022+y),[(2*pi*i/60,0) for i in range(60)],.004,cyc=True) for k in range(9)]; cyl(.12,.025,'shell',(.10,0,1.505),None,.008,72); cyl(.02,.10,'alu',(.10,0,1.54),None,.004,24)
    cyl(.03,.10,'alu',(-.44,-.02,1.26),None,.006,32); pipe([(.0,-.02,1.44),(-.2,-.03,1.37),(-.44,-.04,1.315),(-.60,-.13,1.235),(-.66,-.226,1.10),(-.67,-.23,.90),(-.64,-.225,.76),(-.605,-.06,.55),(-.60,-.012,.33)],.007,'ember')

# ---------------------------------------------------------------- travel
def suitcase():
    for s in(-1,1): ext(rr(1.06,1.36,.15,12),.27,'shell',(0,s*.145,.90),X9,.055,6)
    ext(rr(1.03,1.33,.14,12),.05,'slate',(0,0,.90),X9,.008,2); F=flat(0,-.28,.90); [slab(lambda x,y,o,i=i:F(-.40+i*.16+x,-.24+y,o),.07,.62,.034,.018,'shell',.008) for i in range(6)]
    g=glass(F,-.20,.42,.46,.24,.035); digits(g,-.18,.05,'A24',.09); wave(g,.09,.05,.17,12,.09); dots(g,[(-.18+i*.0205,-.07) for i in range(19)],.0045,'ember',.0015,10); dial(F,.35,.45,.085); [key(F,.30+i*.105,.285,.085,.075) for i in range(2)]; [slab(lambda x,y,o,s=s:F(s*.0+x,.18+y,o),.92,.012,.005,.003,'dark',.001) for s in(0,)]
    for x in(-.38,.38):
        for y in(-.17,.17): box((.12,.12,.08),'slate',(x,y,.20),.02); [wheel((x,y+q*.0,.085),.085,.075,1)for q in(0,)]
    [bar((s*.22,.17,1.5),(s*.22,.17,2.06),.022,'alu') for s in(-1,1)]; box((.56,.08,.09),'slate',(0,.17,2.08),.03,seg=5); [box((.09,.09,.05),'slate',(s*.22,.17,1.59),.012) for s in(-1,1)]; pipe([(-.17,-.13,1.57),(-.16,-.13,1.66),(-.08,-.13,1.69),(.08,-.13,1.69),(.16,-.13,1.66),(.17,-.13,1.57)],.028,'slate')
    pipe([(.10,-.14,1.69),(.12,-.22,1.64),(.125,-.29,1.52)],.010,'dark'); T=lambda x,y,o:(.14+x+.12*-y,-.31-o,1.36+y); slab(T,.17,.28,.035,.018,'ember',.006); slab(lambda x,y,o:T(x,-.03+y,o+.018),.10,.11,.012,.003,'ash',.001); dots(lambda x,y,o:T(x,y,o+.018),[(0,.10)],.016,'dark',.002,24); [box((.03,.05,.17),'alu',(s*.535,0,1.12),.008) for s in(-1,1)]; back(.28,.86,.72,.9,9)

def plane(): # no markings, ever
    z=.62; rad=lambda x:.20*(math.sqrt(max(0,1-((-.72-x)/.36)**2)) if x<-.72 else 1 if x<.48 else max(.16,1-((x-.48)/.66)**1.6*.84)); zc=lambda x:z+(0 if x<.48 else .10*((x-.48)/.66)**1.5) ; vs=[];N=96;M=40; xs=[-1.08+2.22*(.5-.5*cos(pi*i/N)) for i in range(N+1)]
    for x in xs: r=max(.004,rad(x)); vs+=[(x,r*cos(2*pi*j/M),zc(x)+r*sin(2*pi*j/M)-(.05*(1-r/.2) if x<-.72 else 0)) for j in range(M)]
    b=mesh(vs,[(i*M+j,i*M+(j+1)%M,(i+1)*M+(j+1)%M,(i+1)*M+j) for i in range(N) for j in range(M)]+[tuple(range(M))[::-1],tuple(N*M+j for j in range(M))],'shell')
    for s in(-1,1):
        f=proj(b,'y',-s); [slab(lambda x,y,o,i=i:f(-.66+i*.062+x,z+.055+y,o),.030,.042,.013,.004,'glass',.0012) for i in range(19) if i not in(1,17)]; [seam(f,[(q+a,z+.03+c) for a,c in outline(.062,.17,.016,10)],.0035,cyc=True) for q in(-.60,.395)]; slab(lambda x,y,o:f(-.885+x+y*.4,z+.075+y,o),.10,.055,.014,.005,'glass',.0015)
        foil((-.02,-s*.12,z-.09),(.40,-s*1.12,z+.02),.52,.15,.11,'shell'); foil((.40,-s*1.11,z+.02),(.47,-s*1.16,z+.20),.15,.07,.10,'ember'); foil((.94,-s*.05,z+.12),(1.13,-s*.42,z+.16),.24,.11,.10,'shell'); W=lambda x,y,o,s=s:(-.02+.42*y+x,-s*(.12+y),z-.045+.11*y+o+.008); seam(W,line((.155,.14),(.11,.84)),.004)
        c=(-.16,-s*.42,z-.20); ring(smooth([(.075,.12),(.092,.16),(.112,.12),(.118,.0),(.10,-.14),(.075,-.2),(.06,-.2),(.07,0)],6),'shell',loc=c,rot=(0,-90,0)); ring(smooth([(.074,.125),(.09,.168),(.108,.13),(.10,.12),(.09,.14),(.082,.115)],4),'alu',loc=c,rot=(0,-90,0)); cyl(.082,.03,'dark',(c[0]-.05,c[1],c[2]),YR,.003,48); sph(.03,'ember',(c[0]-.08,c[1],c[2]),(1.5,1,1)); cyl(.05,.12,'slate',(c[0]+.22,c[1],c[2]),YR,.01,48,r2=.025); foil((c[0]+.04,c[1],c[2]+.09),(c[0]+.16,c[1],z-.06),.26,.22,.12,'slate',True)
        for q in((.10,-s*.17),): bar((q[0],q[1],z-.12),(q[0],q[1],.09),.018,'alu'); [wheel((q[0]+e,q[1],.075),.075,.07,s) for e in(-.08,.08)]
    foil((.90,0,z+.14),(1.14,0,z+.62),.34,.17,.10,'ember',True); bar((-.70,0,z-.16),(-.70,0,.07),.016,'alu'); [wheel((-.70,s*.035,.06),.06,.045,s) for s in(-1,1)]; W2=proj(b,'x',-1); [slab(lambda x,y,o,s=s:W2(s*.045+x,z+.062+y,o),.075,.05,.012,.005,'glass',.0015) for s in(-1,1)]

def backpack():
    b=loft([(.05,.92,.52,.18),(.4,.98,.56,.20),(.9,.92,.50,.20),(1.32,.70,.40,.18)],'shell',.09); F=proj(b,'y',-1); p=loft([(.0,.70,.24,.11),(.25,.72,.26,.12),(.5,.68,.22,.10)],'shell',.05,(0,-.30,.14)); G=proj(p,'y',-1); g=cover(lambda x,y,o:G(-.11+x,.46+y,o),.34,.15); wave(g,0,0,.27,20,.10); [key(lambda x,y,o:G(x,.46+y,o),.15+i*.10,0,.078,.08) for i in range(2)]; grid(lambda x,y,o:G(x,.28+y,o),0,0,.48,.14); seam(lambda x,y,o:G(x,.57+y,o),line((-.30,0),(.30,0)),.007); box((.03,.02,.07),'alu',tuple(G(.24,.545,.012)),.006)
    P=smooth([(-.27,1.22),(-.335,1.08),(-.35,.94),(-.28,.83),(0,.79),(.28,.83),(.35,.94),(.335,1.08),(.27,1.22),(0,1.25)],10); lay(F,P,(0,1.02),'slate',.045)
    for s in(-1,1): slab(lambda x,y,o,s=s:F(s*.19+x,.86+y,o+(.05 if y>-.03 else .02)),.075,.36,.02,.022,'ember',.007); slab(lambda x,y,o,s=s:F(s*.19+x,.80+y,o+.06),.12,.085,.02,.022,'alu',.006); pipe([(s*.24,.22,1.26),(s*.30,.42,1.08),(s*.32,.44,.72),(s*.36,.28,.30)],.055,'slate')
    pipe([(-.12,.12,1.30),(-.11,.13,1.43),(.11,.13,1.43),(.12,.12,1.30)],.026,'slate'); cyl(.155,1.0,'ember',(0,-.06,1.47),YR,.03,96); [cyl(.162,.05,'dark',(x,-.06,1.47),YR,.008,96) for x in(-.30,.30)]; [seam(lambda x,y,o,s=s:(s*(.50+o),-.06+x,1.47+y),[((.012+.0052*i)*cos(i*.32),(.012+.0052*i)*sin(i*.32)) for i in range(26)],.008) for s in(-1,1)]
    cyl(.10,.56,'shell',(.57,-.02,.48),None,.02,72); cyl(.07,.08,'slate',(.57,-.02,.80),None,.012,48); cyl(.103,.05,'ember',(.57,-.02,.62),None,.004,72); loft([(.0,.26,.28,.1),(.26,.27,.29,.1)],'slate',.03,(.56,-.02,.16))

def compass():
    top=plinth(1.10,.76,.18,.24); c=(0,0,top+.66); box((.42,.22,.16),'slate',(0,0,top+.05),.03); cyl(.64,.26,'shell',c,X9,.07,160,seg=7); f=lambda x,y,o:(x,-.13-o,c[2]+y); cyl(.56,.05,'alu',tuple(f(0,0,.005)),X9,.012,160); cyl(.505,.03,'glass',tuple(f(0,0,.018)),X9,.004,160); g=lambda x,y,o:f(x,y,o+.034)
    [seam(g,line((.47*cos(R(a)),.47*sin(R(a))),((.43 if a%30 else .39)*cos(R(a)),(.43 if a%30 else .39)*sin(R(a))),1),.012 if a%90==0 else .006,'ember',.001) for a in range(0,360,10)]; seam(g,[(-.032,.27),(-.032,.35),(.032,.27),(.032,.35)],.013,'ember',.001); wave(g,0,-.24,.30,22,.09); seam(g,circ(0,0,.20),.004,'ember',.0008,True)
    a=R(62); u=Vector((cos(a),0,sin(a))); v=Vector((-sin(a),0,cos(a))); C=Vector(f(0,0,.07))
    for s,m in((1,'ember'),(-1,'shell')):
        T=C+u*s*.40; l,r_=C+v*.062,C-v*.062; up=Vector((0,-.024,0)); dn=Vector((0,.012,0)); mesh([tuple(q) for q in(T+dn,l+dn,r_+dn,C+up,C+dn)],[(0,1,3),(0,3,2),(1,4,3),(4,2,3),(0,2,4),(0,4,1)],m,smooth=False)
    cyl(.05,.05,'alu',tuple(f(0,0,.085)),X9,.008,64); spun(.043,lambda x,y,o:f(x,y,.11+o),o0=.003); knurled((0,0,c[2]+.69),.085,.12,'slate'); tor(.13,.024,'alu',(0,0,c[2]+.86),X9,a=72,b=18); [cyl(.04,.05,'ember',(s*.645,0,c[2]),YR,.008,40) for s in(-1,1)]; back(.13,c[2],.62,.62,7)

# ---------------------------------------------------------------- arts
def mask():
    top=plinth(.98,.70,.18,.24); cyl(.05,.50,'alu',(0,.10,top+.24),None,.006,48); cyl(.12,.05,'slate',(0,.10,top+.02),None,.012,72); z=top+.92
    H=smooth([(0,.58),(.36,.56),(.60,.50),(.64,.20),(.56,-.16),(.36,-.46),(0,-.62),(-.36,-.46),(-.56,-.16),(-.64,.20),(-.60,.50),(-.36,.56)],12); b=puff(H,.34,.02,'shell',(0,0,z),(0,.02)); f=proj(b,'y',-1); g=lambda x,y,o:f(x,z+y,o)
    def patch(P,mat,o,o2): # a shape laid on the mask
        n=len(P); cx=sum(p[0] for p in P)/n; cy=sum(p[1] for p in P)/n; vs=[]
        for q in(0,.2,.4,.6,.8,1): vs+=[g(cx+(x-cx)*q,cy+(y-cy)*q,o) for x,y in P]
        vs+=[g(x,y,-.01) for x,y in P]; mesh(vs,[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(6) for i in range(n)],mat)
    for s in(-1,1): # laughing eyes
        n=17; up=[(s*.27+.155*cos(pi*k/(n-1)),.12+.175*sin(pi*k/(n-1))) for k in range(n)]; lo=[(s*.27+.155*cos(pi*k/(n-1)),.12+.065*sin(pi*k/(n-1))) for k in range(n)]; vs=[]
        for t in range(6): vs+=[g(a[0]+(b_[0]-a[0])*t/5,a[1]+(b_[1]-a[1])*t/5,.007) for a,b_ in zip(up,lo)]
        mesh(vs,[(t*n+i,t*n+i+1,(t+1)*n+i+1,(t+1)*n+i) for t in range(5) for i in range(n-1)],'glass'); pipe([g(s*.14,.385,.012),g(s*.26,.43,.02),g(s*.40,.385,.016)],.022,'slate'); slab(lambda x,y,o,s=s:g(s*.43+x,-.02+y,o),.13,.05,.024,.006,'ember',.002)
    n=25; A_=[(.38*cos(R(180+7.5*i)),-.17+.30*sin(R(180+7.5*i))) for i in range(n)]; B_=[(.38*cos(R(180+7.5*i)),-.17+.03*sin(R(180+7.5*i))) for i in range(n)]; vs=[]
    for t in range(9): vs+=[g(a[0]+(b_[0]-a[0])*t/8,a[1]+(b_[1]-a[1])*t/8,.007) for a,b_ in zip(A_,B_)]
    mesh(vs,[(t*n+i,t*n+i+1,(t+1)*n+i+1,(t+1)*n+i) for t in range(8) for i in range(n-1)],'glass'); g2=lambda x,y,o:g(x,y,o+.008)
    for i in range(19):
        x=(i-9)*.034; k=math.sqrt(max(0,1-(x/.38)**2)); top_,bot_=-.17-.03*k,-.17-.30*k; h=(top_-bot_)*(.25+.45*abs(cos(i*1.3))); slab(lambda a,b_,o,x=x,m=(top_+bot_)/2:g2(x+a,m+b_,o),.014,max(.012,h),.005,.0016,'ember',.0006)
    sweep([g(0,.20,-.02),g(0,.08,.03),g(0,-.02,.075),g(0,-.07,.05),g(0,-.09,-.02)],lambda k,L:.03+.035*sin(pi*k**1.4),'shell',24)
    for s in(-1,1): cyl(.05,.04,'alu',(s*.60,-.03,z+.22),YR,.008,48); paper_=[(s*.62,.0,z+.22),(s*.78,.02,z+.10),(s*.74,.04,z-.12),(s*.88,.03,z-.34),(s*.82,.05,z-.58)]; Q=[Vector(p) for p in smooth(paper_,14,False)]; vs=[]
    for s in(-1,1):
        Q=[Vector(p) for p in smooth([(s*.62,.0,z+.22),(s*.80,.02,z+.10),(s*.74,.04,z-.12),(s*.90,.03,z-.34),(s*.82,.05,z-.60)],14,False)]; vs=[]
        for i,p in enumerate(Q): w=Vector((.0,.055,0)); t=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized(); nn=t.cross(w).normalized()*.008; vs+=[tuple(p-w-nn),tuple(p+w-nn),tuple(p+w+nn),tuple(p-w+nn)]
        n=len(Q); mesh(vs,[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(n-1) for j in range(4)]+[(3,2,1,0),tuple((n-1)*4+j for j in range(4))],'ember')

def projector():
    block(1.46,1.10,.44,.12,'shell',(0,.05,.32),.055,6); [box((.16,.12,.08),'dark',(x,y,.05),.012) for x in(-.52,.52) for y in(-.30,.40)]; F=flat(0,-.50,.32)
    c=(-.36,.02); cyl(.215,.12,'slate',tuple(F(*c,.04)),X9,.02,120); knurled(tuple(F(*c,.17)),.195,.18,'alu',X9,72); cyl(.20,.025,'ember',tuple(F(*c,.27)),X9,.005,120); cyl(.205,.12,'slate',tuple(F(*c,.34)),X9,.02,120); cyl(.165,.02,'glass',tuple(F(*c,.394)),X9,.004,96); sph(.15,'glass',tuple(F(*c,.36)),(1,.38,1))
    wave(glass(F,.13,.06,.36,.15,.028),0,0,.29,22,.10); [key(F,.02+i*.11,-.105,.085,.075) for i in range(3)]; dial(F,.52,.05,.105); led(F,.40,-.13,.02); led(F,.52,-.13,.02) if False else None; S=lambda x,y,o,s=1:(s*(.73+o),.1+x,.32+y); [grid(lambda x,y,o,s=s:S(x,y,o,s),0,0,.6,.24,.034,.0095) for s in(-1,1)]; back(.60,.32,1.0,.28,4)
    C=(0,.06); cyl(.50,.06,'slate',(*C,.565),None,.015,144); cyl(.485,.20,'shell',(*C,.69),None,.02,144); n=60
    for i in range(n):
        a=2*pi*i/n; up=.07 if i==43 else .0; box((.17,.018,.17),'ember' if i==43 else 'slate' if i%2 else 'shell',(C[0]+.38*cos(a),C[1]+.38*sin(a),.80+up),.004,(0,0,math.degrees(a)),1)
    cyl(.28,.24,'shell',(*C,.72),None,.02,120); cyl(.24,.04,'alu',(*C,.845),None,.008,120); spun(.225,lambda x,y,o:(C[0]+x,C[1]+y,.866+o),o0=.003,k=.008); cyl(.05,.05,'slate',(*C,.885),None,.01,48)

def gramophone():
    block(1.16,1.02,.40,.12,'shell',(0,.06,.30),.055,6); [box((.15,.12,.08),'dark',(x,y,.05),.012) for x in(-.40,.40) for y in(-.26,.40)]; F=flat(0,-.45,.30); wave(glass(F,-.24,.05,.42,.15,.028),0,0,.34,26,.10); [key(F,-.36+i*.12,-.105,.09,.075) for i in range(3)]; dial(F,.10,-.0,.10) if False else dial(F,.14,.01,.105); grid(F,.41,.0,.20,.22,.029,.0082)
    cyl(.44,.04,'slate',(-.06,0,.515),None,.01,144); cyl(.42,.03,'dark',(-.06,0,.545),None,.004,144); T=lambda x,y,o:(-.06+x,y,.560+o); [seam(T,circ(0,0,r,120),.003,'slate',.0008,True) for r in(.18,.22,.26,.30,.34,.38)]; cyl(.135,.012,'ember',(-.06,0,.563),None,.002,96); cyl(.016,.06,'alu',(-.06,0,.59),None,.004,24)
    cyl(.07,.24,'slate',(.36,.34,.60),None,.014,64); pipe([(.36,.34,.70),(.36,.34,.86),(.26,.31,.94),(.12,.26,1.0)],.045,'alu')
    ax=Vector((-.62,-.52,.62)).normalized(); O=Vector((.13,.27,.99)); u=ax.cross(Vector((0,0,1))).normalized(); w=u.cross(ax); N=128;M=30; ot=[];inn=[]
    for k in range(M+1):
        t=k/M; r=.045+.10*t+.52*t**3.4; d=.95*t
        for i in range(N):
            a=2*pi*i/N; q=r*(1+.055*t**3*abs(cos(4*a))-.03*t**3); p=O+ax*d+(u*cos(a)+w*sin(a))*q; ot.append(tuple(p)); inn.append(tuple(p+ax*.004-(u*cos(a)+w*sin(a))*.014))
    n=len(ot); G=[(k*N+i,k*N+(i+1)%N,(k+1)*N+(i+1)%N,(k+1)*N+i) for k in range(M) for i in range(N)]; mesh(ot+inn,G+[tuple(n+q for q in f[::-1]) for f in G]+[(M*N+i,M*N+(i+1)%N,n+M*N+(i+1)%N,n+M*N+i) for i in range(N)]+[(i,(i+1)%N,n+(i+1)%N,n+i) for i in range(N)],'ember'); sph(.05,'dark',tuple(O+ax*.02))
    pipe([(.34,.30,.74),(.20,.12,.70),(.10,-.10,.66),(.02,-.24,.63)],.022,'alu'); cyl(.07,.05,'slate',(.01,-.255,.605),(20,0,0),.012,48); bar((.58,.06,.30),(.70,.06,.30),.022,'alu'); bar((.70,.06,.30),(.70,-.10,.42),.018,'alu'); cyl(.03,.12,'dark',(.76,-.11,.425),YR,.008,32)

def piano():
    z=.74; O=smooth([(-.70,-.46),(-.71,.30),(-.62,.62),(-.40,.72),(-.16,.62),(.02,.36),(.28,.18),(.56,.10),(.71,-.10),(.72,-.44),(.40,-.47),(0,-.47)],10); ext(O,.26,'shell',(0,0,z),None,.035,5); I=[(x*.90-.0,y*.86+.045) for x,y in O if True]; ext([(x,max(y,-.16)) for x,y in I],.02,'dark',(0,0,z+.128),None,.002,1)
    for i in range(22): x=-.60+i*.055; ye=max((y for a,y in I if abs(a-x)<.05),default=.0)-.05; bar((x,-.12,z+.148),(x-.02,ye,z+.148),.005,'alu',8) if ye>-.05 else None
    pipe([(-.60,.42,z+.16),(-.3,.30,z+.16),(.0,.1,z+.16),(.52,-.04,z+.16)],.018,'slate')
    box((1.24,.26,.05),'dark',(0,-.50,z+.02),.008); box((1.44,.34,.09),'shell',(0,-.50,z-.07),.03); [box((.10,.32,.16),'shell',(s*.67,-.49,z+.02),.03) for s in(-1,1)]; n=21; w=1.22/n
    for i in range(n): x=-.61+w*(i+.5); box((w*.92,.23,.05),'ember' if i==11 else 'shell',(x,-.525,z+.055),.007,None,2); (i%7 not in(2,6) and i<n-1) and box((w*.55,.14,.05),'dark',(x+w/2,-.475,z+.095),.008,None,2)
    for x,y in((-.56,-.34),(.58,-.34),(-.40,.50)): cyl(.065,.60,'slate',(x,y,.36),None,.012,64,r2=.085); cyl(.05,.08,'alu',(x,y,.055),None,.012,48)
    a=R(38); L=[(x,y) for x,y in O]; vs=[]; H=lambda x,y,o:(-.70+(x+.70)*cos(a)-o*sin(a),y,z+.15+(x+.70)*sin(a)+o*cos(a)); m=len(L); o=mesh([H(x,max(y,-.20),0) for x,y in L]+[H(x,max(y,-.20),.03) for x,y in L],[tuple(range(m))[::-1],tuple(m+i for i in range(m))]+[(i,(i+1)%m,m+(i+1)%m,m+i) for i in range(m)],'shell',bev=.008); mesh([H(x*.93,max(y,-.20)*.9+.02,-.004) for x,y in L],[tuple(range(m))],'ember',smooth=False); bar((.46,-.06,z+.13),H(.52,-.06,0),.012,'alu')
    P=lambda x,y,o:(x,-.24+y*.25-o,z+.24+y); slab(P,.62,.26,.04,.035,'slate',.012); wave(glass(lambda x,y,o:P(x,y,o+.035),0,0,.54,.18,.03),0,0,.46,32,.13); F=flat(0,-.67,z-.07) ; cyl(.07,.24,'slate',(0,-.12,.40),None,.01,48) if False else None; [bar((s*.05,-.2,.62),(s*.05,-.2,.14),.012,'alu') for s in(-1,1)]; box((.26,.10,.05),'slate',(0,-.2,.12),.015); [box((.05,.12,.02),'alu',(q,-.29,.10),.008) for q in(-.07,0,.07)]

# ---------------------------------------------------------------- family
def bear():
    b=sph(.46,'shell',(0,0,.62),(1,.86,1.08),u=112,v=72); h=sph(.42,'shell',(0,-.02,1.34),(1.08,.94,.94),u=112,v=72); f=proj(b,'y',-1); H=proj(h,'y',-1)
    for s in(-1,1): sph(.16,'shell',(s*.34,.03,1.68),(1,.6,1),u=64,v=40); sph(.10,'slate',(s*.34,-.045,1.68),(1,.35,1),u=48,v=32); sweep(smooth([(s*.30,.0,.94),(s*.46,-.05,.88),(s*.58,-.12,.72),(s*.63,-.20,.56),(s*.62,-.25,.47)],12,False),lambda k,L:.12+.02*sin(pi*k),'shell',40); sph(.15,'shell',(s*.62,-.255,.47),u=48,v=32); sph(.09,'slate',(s*.64,-.345,.40),(1,.45,1),(35,0,0)) if False else None
    for s in(-1,1): sph(.20,'shell',(s*.30,-.28,.22),(1,1.45,1),(0,0,s*14),u=72,v=48); c=(s*.375,-.545,.23); cyl(.135,.05,'slate',c,(90,0,s*14),.02,72); [sph(.026,'shell',(c[0]+dx,c[1]-.028,c[2]+dz),(1,.4,1)) for dx,dz in((-.06,.05),(0,.075),(.06,.05))]; sph(.052,'shell',(c[0],c[1]-.02,c[2]-.02),(1.1,.4,.9))
    for s in(-1,1): sph(.045,'dark',tuple(H(s*.155,1.42,-.008))); sph(.011,'ash',tuple(H(s*.155-.012,1.435,.034)))
    sph(.17,'shell',(0,-.37,1.25),(1.05,.62,.80),u=64,v=40); sph(.058,'dark',(0,-.475,1.305),(1.3,.6,.85)); pipe([(0,-.482,1.27),(0,-.484,1.225)],.008,'dark'); pipe([(-.065,-.470,1.215),(-.03,-.482,1.198),(0,-.484,1.222),(.03,-.482,1.198),(.065,-.470,1.215)],.008,'dark')
    g=cover(lambda x,y,o:f(x,.72+y,o),.38,.18,.035); wave(g,0,0,.31,24,.12); [key(lambda x,y,o:f(x,.535+y,o),(i-1)*.125,0,.10,.085) for i in range(3)]; grid(lambda x,y,o:f(x,.40+y,o),0,0,.26,.09,.028,.008); seam(H,line((0,1.52),(0,1.72)),.006)
    for s in(-1,1): ext(smooth([(0,0),(s*.06,.05),(s*.21,.12),(s*.24,.0),(s*.21,-.12),(s*.06,-.05)],8),.09,'ember',(0,-.40,1.02),X9,.035,5)
    sph(.06,'ember',(0,-.435,1.02),(1,.9,1.05)); k=[(.28*cos(R(a)),.24*sin(R(a))-.05,1.03) for a in range(-180,181,10)]; back(.38,.62,.36,.34,5); sph(.09,'shell',(0,.42,.36))

def joystick():
    b=ext(rr(1.34,1.0,.16,10),.34,'shell',(0,0,.24),None,.06,6); [cyl(.075,.07,'dark',(x,y,.035),None,.015,40) for x in(-.5,.5) for y in(-.34,.34)]; F=flat(0,-.50,.24); digits(glass(F,-.33,0,.44,.17,.03),-.18,0,'07800',.10,.9); [key(F,.02+i*.12,0,.095,.095) for i in range(3)]; grid(F,.50,0,.24,.17,.029,.0082)
    T=lambda x,y,o:(x,y,.41+o); c=(-.27,.06); seam(T,circ(*c,.30),.007,cyc=True); cyl(.24,.05,'slate',(*c,.43),None,.016,120); ring(smooth([(.05,.02),(.19,.0),(.20,.03),(.17,.05),(.18,.08),(.14,.10),(.15,.13),(.10,.15),(.105,.18),(.05,.20)],5),'dark',loc=(*c,.44),v=96); tl=Vector((-.13,-.05,1)).normalized(); B=Vector((*c,.52)); bar(tuple(B),tuple(B+tl*.64),.045,'alu',40); knurled(tuple(B+tl*.18),.066,.08,'slate'); sph(.20,'ember',tuple(B+tl*.74),u=80,v=50)
    for i,(x,y) in enumerate(((.20,.20),(.46,.26),(.20,-.08),(.46,-.02))): cyl(.115,.03,'slate',(x,y,.42),None,.008,96); cyl(.092,.09,'ember' if i==2 else 'shell',(x,y,.455),None,.02,96,seg=5); 
    [slab(lambda x,y,o,i=i:T(.16+i*.17+x,-.31+y,o),.12,.05,.024,.018,'slate',.006) for i in range(3)]; seam(T,outline(1.18,.84,.10,24),.005,cyc=True); back(.50,.24,.9,.2,3); cord('dark',[(-.45,.52,.24),(-.60,.62,.18),(-.84,.55,.08),(-.92,.25,.07),(-.86,-.10,.07),(-.96,-.36,.07)]); cyl(.045,.05,'slate',(-.45,.53,.24),X9,.008,40)

def train():
    for s in(-1,1): bar((-1.0,s*.27,.05),(1.0,s*.27,.05),.028,'alu',24)
    [box((.12,.84,.05),'dark',(-.88+i*.293,0,.03),.012) for i in range(7)]; W=.09
    box((1.62,.40,.14),'slate',(.0,0,.42),.03); cyl(.32,1.02,'shell',(-.30,0,.80),YR,.04,128,seg=5); [cyl(.326,.035,'slate',(x,0,.80),YR,.006,128) for x in(-.62,-.10)]; cyl(.30,.05,'slate',(-.83,0,.80),YR,.012,128); f=lambda x,y,o:(-.855-o,-x,.80+y); cyl(.265,.03,'alu',tuple(f(0,0,.0)),YR,.006,128); cyl(.24,.035,'glass',tuple(f(0,0,.004)),YR,.004,128); face(lambda x,y,o:f(x,y,o+.022),.92)
    cyl(.085,.20,'shell',(-.62,0,1.18),None,.012,64); ring(smooth([(.05,.0),(.09,.0),(.145,.14),(.14,.17),(.10,.17),(.05,.03)],6),'ember',loc=(-.62,0,1.27),v=96); sph(.13,'alu',(-.24,0,1.12),(1,1,.9),u=64,v=40); knurled((-.24,0,1.24),.05,.05,'slate'); cyl(.03,.12,'ember',(.04,0,1.15),None,.008,32)
    box((.56,.66,.62),'shell',(.52,0,.80),.05,seg=5); box((.70,.80,.07),'shell',(.52,0,1.36),.03,seg=4); [box((.05,.05,.26),'shell',(x,y,1.22),.012) for x in(.28,.76) for y in(-.29,.29)]; box((.50,.60,.24),'glass',(.52,0,1.21),.02)
    for s in(-1,1):
        g=lambda x,y,o,s=s:(.52+s*x,-s*(.33+o),.86+y); wave(glass(g,0,.08,.38,.13,.026),0,0,.30,22,.09); [key(g,(i-1)*.115,-.07,.09,.08) for i in range(3)]; grid(g,0,-.19,.36,.07)
        for x,r in((-.62,.17),(-.24,.17),(.42,.26)): wheel((x,-s*.27,.075+r),r,.10,s)
        bar((-.62,-s*.35,.22),(.42,-s*.35,.24),.024,'ember',24); [cyl(.035,.03,'alu',(x,-s*.365,zz),X9,.006,32) for x,zz in((-.62,.22),(-.24,.23),(.42,.24))]
    for i in range(7): y=(i-3)*.085; bar((-.84,y*.6,.40),(-1.02+abs(i-3)*.035,y*1.25,.13),.018,'slate',16)
    cyl(.05,.05,'alu',(-.86,0,.46),YR,.01,40)

def abacus():
    top=plinth(1.50,.56,.20,.2,scr=False); F=flat(0,-.28,top-.10); digits(glass(F,-.42,0,.36,.12,.026),-.14,0,'1+1='.replace('+','-').replace('=',' ') if False else '1234',.075,.82); [key(F,-.12+i*.11,0,.085,.085) for i in range(3)]; grid(F,.42,0,.36,.09)
    z=top; [box((.09,.16,1.24),'shell',(s*.64,0,z+.60),.03,seg=5) for s in(-1,1)]; box((1.40,.18,.10),'shell',(0,0,z+1.22),.035,seg=5); box((1.24,.13,.07),'slate',(0,0,z+.035),.015); [cyl(.045,.02,'alu',(s*.64,-.085,z+1.22),X9,.006,40) for s in(-1,1)]
    prof=smooth([(.018,-.045),(.075,-.04),(.105,0),(.075,.04),(.018,.045)],5); split=[1,2,3,4]
    for j in range(4):
        zz=z+1.02-j*.25; bar((-.60,0,zz),(.60,0,zz),.014,'alu',20); k=split[j]; n=9
        for i in range(n): x=(-.54+i*.094) if i<k else (.54-(n-1-i)*.094); ring(prof,'ember' if i<k else 'slate' if i==5 else 'shell',loc=(x,0,zz),rot=YR,v=48)
    slab(lambda x,y,o:(-x,.08+o,z+1.22+y),.8,.04,.01,.008,'slate',.003); back(.28,top-.10,.9,.12,3)

# ---------------------------------------------------------------- public service
def globe():
    import json; top=plinth(1.0,.84,.22,.26,scr=False); F=flat(0,-.42,top-.11); wave(glass(F,-.16,0,.42,.12,.028),0,0,.34,24,.09); dial(F,.24,0,.08,.035); cyl(.22,.05,'slate',(0,.02,top+.02),None,.012,96); cyl(.05,.22,'alu',(0,.02,top+.12),None,.008,48); c=Vector((0,.02,top+.86)); r=.60; tl=R(23.4); sph(r,'shell',tuple(c),u=128,v=80)
    def P(lo,la,o=0): lo=R(lo+75);la=R(la); v=Vector((cos(la)*sin(lo),-cos(la)*cos(lo),sin(la))); v=Vector((v.x*cos(tl)+v.z*sin(tl),v.y,-v.x*sin(tl)+v.z*cos(tl))); return c+v*(r+o)
    L=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'land.json'))); near=lambda lo,la,p:math.hypot((lo-p[0])*cos(R(la)),la-p[1])<3.2; H=[(-97,38),(5.5,52),(101,15)]
    def dd(pts,mat,q,o,v=10): vs=[];fs=[]; [ (fs.append(tuple(range(len(vs),len(vs)+v))), vs.extend(P(lo+q*cos(2*pi*i/v)/max(.2,cos(R(la))),la+q*sin(2*pi*i/v),o) for i in range(v))) for lo,la in pts]; mesh(vs,fs,mat,smooth=False)
    dd([p for p in L if not any(near(*p,h) for h in H)],'dark',1.28,.003); dd(H,'ember',3.6,.012,32); [sph(.034,'ember',tuple(P(*h,.03))) for h in H]
    for a,b in((0,1),(1,2)):
        A,B=(P(*H[a])-c).normalized(),(P(*H[b])-c).normalized(); an=A.angle(B); pipe([tuple(c+((A*sin((1-t)*an)+B*sin(t*an))/sin(an))*(r+.03+.20*sin(pi*t))) for t in[i/8 for i in range(9)]],.010,'ember')
    [seam(lambda x,y,o,la=la:P(x,la+y,o),[(i*3,0) for i in range(121)],.35,'slate',.0012) for la in(0,)]; ax=Vector((sin(tl),0,cos(tl))); arc=[tuple(c+Vector((sin(R(a)+tl),0,cos(R(a)+tl)))*.70) for a in range(0,181,6)]; sweep(arc,lambda k,L:.026,'alu',18); [cyl(.045,.12,'slate',tuple(c+ax*s*.66),(0,math.degrees(tl),0),.01,48) for s in(-1,1)]; bar(tuple(c+Vector((.0,0,-.70))),(0,.02,top+.12),.045,'alu',40)

def bus(): # the ramp is out
    W=.86; b=ext([(x,y+.74) for x,y in rr(2.24,.98,.17,10)],W,'shell',(0,0,0),X9,.075,7); [box((2.0,W-.06,.10),'dark',(0,0,.22),.02)]; X=proj(b,'x',1); F=lambda x,y,o:X(x,y,o)
    slab(lambda x,y,o:F(x,.86+y,o),.70,.32,.08,.012,'glass',.005); g=lambda x,y,o:F(x,1.125+y,o); slab(lambda x,y,o:F(x,1.095+y,o),.50,.085,.02,.014,'glass',.004); digits(lambda x,y,o:F(x,1.095+y,o+.014),-.20,0,'10',.055); wave(lambda x,y,o:F(x,1.095+y,o+.014),.07,0,.26,18,.045)
    for s in(-1,1): seam(lambda x,y,o:F(x,.50+y,o+.012),circ(s*.27,0,.05,48),.013,'ash',.002,True); slab(lambda x,y,o,s=s:F(s*.27+x,.50+y,o),.17,.15,.05,.012,'glass',.004); pipe([(1.10,s*.40,1.05),(1.22,s*.47,1.05),(1.24,s*.48,.98)],.014,'slate'); box((.05,.07,.15),'slate',(1.24,s*.485,.92),.018)
    slab(lambda x,y,o:F(x,.50+y,o),.28,.08,.02,.008,'slate',.003); grid(lambda x,y,o:F(x,.50+y,o+.008),0,0,.24,.05,.024,.007)
    for s in(-1,1):
        f=proj(b,'y',-s); 
        for x in(-.66,.66): cyl(.215,.03,'dark',(x,-s*(W/2-.012),.215),X9,.004,96); wheel((x,-s*(W/2-.045),.19),.19,.14,s)
        for i in range(5): x=-.92+i*.355; (s>0 and i==2) or slab(lambda a,y,o,x=x:f(x+.02+a,.93+y,o),.315,.32,.05,.010,'glass',.004)
        slab(lambda a,y,o:f(a,.66+y,o),2.0,.035,.017,.008,'ember',.003) if s<0 else [slab(lambda a,y,o,q=q,w=w:f(q+a,.66+y,o),w,.035,.017,.008,'ember',.003) for q,w in((-.62,.78),(.62,.78))]
    f=proj(b,'y',-1); [slab(lambda a,y,o,s=s:f(s*.105+a,.72+y,o),.19,.78,.04,.012,'glass',.005) for s in(-1,1)]; seam(lambda a,y,o:f(a,.72+y,o),outline(.44,.84,.05,20),.008,cyc=True); [bar((s*.17,-W/2-.03,.55),(s*.17,-W/2-.03,.95),.012,'ember',16) for s in(-1,1)]
    a=R(16); Q=lambda x,y,o:(x,-W/2-.02-(y+.24)*cos(a)-o*sin(a)*0,.255-(y+.24)*sin(a)*1.0*.95+o); slab(Q,.42,.50,.025,.028,'ember',.008); [slab(lambda x,y,o,k=k:Q(x,-.17+k*.085+y,o+.028),.34,.014,.006,.006,'dark',.002) for k in range(5)]; box((.9,.5,.07),'shell',(-.25,0,1.26),.025); [slab(lambda x,y,o,k=k:(-.45+k*.13+x,y,1.295+o),.07,.36,.02,.01,'slate',.004) for k in range(4)]; T=proj(b,'x',-1); slab(lambda x,y,o:T(x,.60+y,o),.6,.04,.02,.012,'ember',.005); slab(lambda x,y,o:T(x,.93+y,o),.62,.30,.06,.01,'glass',.004)

def megaphone():
    top=plinth(.96,.76,.18,.24); cyl(.05,.70,'alu',(.12,.0,top+.34),None,.006,48); cyl(.12,.05,'slate',(.12,0,top+.02),None,.012,72); z=top+.80; al=R(14); ax=Vector((-cos(al),0,sin(al))); O=Vector((.40,0,z-.06)); rot=(0,-90+math.degrees(al),0); q=lambda t:tuple(O+ax*t); u=Vector((0,-1,0)); w=Vector((sin(al),0,cos(al)))
    ring(smooth([(.13,.05),(.15,.05),(.17,.30),(.25,.62),(.42,.90),(.50,.985),(.485,1.0),(.40,.915),(.225,.63),(.14,.30)],8),'shell',loc=tuple(O),rot=rot,v=144); ring(smooth([(.415,.90),(.505,.98),(.515,1.005),(.49,1.02),(.40,.925)],6),'ember',loc=tuple(O),rot=rot,v=144); cyl(.20,.02,'slate',q(.60),rot,.003,96); f=lambda x,y,o:tuple(O+ax*(.612+o)+u*x+w*y); grid(f,0,0,.26,.26,.034,.0095); sph(.09,'alu',q(.66),(1,1,1))
    cyl(.175,.34,'slate',q(-.02),rot,.03,96); knurled(q(-.23),.15,.08,'alu',rot); cyl(.13,.05,'ember',q(-.29),rot,.012,72); s_=lambda x,y,o:tuple(O+ax*(-.02-x)+u*(sin(y/.175+R(90))*(.175+o))+w*(-cos(y/.175+R(90))*(.175+o))); wave(cover(lambda x,y,o:s_(x,y,o),.27,.14,.026),0,0,.21,16,.10)
    g=O+ax*(-.05)-w*.17; d=-w*1.0-ax*.12; ext(smooth([(-.075,.05),(-.07,-.36),(-.02,-.42),(.05,-.40),(.085,-.33),(.075,.05)],7),.13,'slate',tuple(g),(90,0,0),.035,5); ext(smooth([(-.08,-.03),(-.13,-.08),(-.115,-.17),(-.06,-.17),(-.05,-.03)],6),.08,'ember',tuple(g),X9,.02,4)
    pipe([tuple(g+Vector((.03,0,-.40))),(.62,-.05,z-.62),(.80,-.04,z-.40),(.78,.0,z-.12),q(-.16)],.014,'dark')

def microscope():
    block(1.0,.86,.20,.2,'shell',(0,.06,.16),.05,5); [cyl(.06,.06,'dark',(x,y,.03),None,.01,36) for x in(-.34,.34) for y in(-.2,.32)]; F=flat(0,-.37,.16); wave(glass(F,-.12,0,.38,.11,.026),0,0,.30,22,.085); [key(F,.16+i*.10,0,.078,.078) for i in range(2)]; led(F,.36,0,.018)
    ext(smooth([(.10,.24),(.10,.52),(.24,.76),(.24,1.02),(.10,1.22),(.10,1.42),(.30,1.44),(.46,1.20),(.48,.72),(.42,.24)],9),.26,'shell',(0,.12,0),(90,0,90),.06,6) if False else sweep([(0,.38,.22),(0,.40,.55),(0,.40,.90),(0,.30,1.18),(0,.10,1.34)],lambda k,L:.13,'shell',40)
    block(.62,.56,.07,.06,'slate',(0,-.06,.66),.02); box((.20,.36,.10),'slate',(0,.22,.64),.03); T=lambda x,y,o:(x,-.10+y,.695+o); cyl(.09,.012,'dark',T(0,0,.004),None,.002,64); slab(T,.36,.13,.008,.014,'alu',.003); slab(lambda x,y,o:T(x,y,o+.014),.09,.09,.02,.006,'ember',.002); [box((.03,.20,.02),'alu',(s*.15,-.12,.72),.006,(0,0,s*12)) for s in(-1,1)]; cyl(.10,.14,'slate',(0,-.10,.33),None,.015,72); cyl(.075,.02,'ember',(0,-.10,.405),None,.004,64)
    dl=Vector((0,.52,1)).normalized(); 
    cyl(.155,.10,'slate',(0,-.10,1.20),None,.02,96); [ (bar((.09*cos(a),-.10+.09*sin(a),1.16),(.13*cos(a),-.10+.13*sin(a),1.16-l),.042,'alu',40), bar((.125*cos(a),-.10+.125*sin(a),1.19-l),(.135*cos(a),-.10+.135*sin(a),1.13-l),.036,m,36)) for a,l,m in((-pi/2,.24,'ember'),(pi/6,.16,'slate'),(5*pi/6,.16,'slate'))]
    block(.36,.42,.20,.09,'shell',(0,-.03,1.36),.05,5); B=Vector((0,.02,1.44)); u=Vector((0,-.62,.78)).normalized(); [ (bar(tuple(B+Vector((s*.10,0,0))),tuple(B+Vector((s*.12,0,0))+u*.34),.062,'shell',48), bar(tuple(B+Vector((s*.12,0,0))+u*.32),tuple(B+Vector((s*.12,0,0))+u*.46),.074,'dark',48), bar(tuple(B+Vector((s*.12,0,0))+u*.30),tuple(B+Vector((s*.12,0,0))+u*.325),.070,'ember',48)) for s in(-1,1)]
    for s in(-1,1): cyl(.17,.09,'slate',(s*.17,.40,.62),YR,.018,96); cyl(.15,.05,'alu',(s*.215,.40,.62),YR,.01,96); spun(.14,lambda x,y,o,s=s:(s*(.241+o),.40+x,.62+y),o0=.003); knurled((s*.27,.40,.62),.075,.07,'slate',YR,36)

# ---------------------------------------------------------------- impact
def bee():
    z=.80; R_=lambda x:.40*math.sqrt(max(0,1-((x-.12)/.72)**2))**.9; cuts=[(-.52,-.30,'shell'),(-.30,-.10,'ember'),(-.10,.12,'dark'),(.12,.34,'ember'),(.34,.54,'dark'),(.54,.835,'ember')]
    for a,b_,m in cuts:
        P=[(max(.002,R_(a+(b_-a)*i/12)),a+(b_-a)*i/12) for i in range(13)]; vs=[];N=96; e=.008
        P=[(max(.002,P[0][0]-.03),a+.002)]+[(r-(.006 if i in(0,12) else 0),x+(.003 if i==0 else -.003 if i==12 else 0)) for i,(r,x) in enumerate(P)]+[(max(.001,P[-1][0]-.03),b_-.002)]
        for r,x in P: vs+=[(x,r*cos(2*pi*j/N),z+r*sin(2*pi*j/N)) for j in range(N)]
        mesh(vs,[(i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j) for i in range(len(P)-1) for j in range(N)]+[tuple(range(N))[::-1],tuple((len(P)-1)*N+j for j in range(N))],m)
    cyl(.035,.14,'alu',(.87,0,z),YR,.004,32,r2=.006); h=sph(.31,'shell',(-.66,0,z+.04),(.92,1,.98),u=96,v=60); X=proj(h,'x',-1); g=cover(lambda x,y,o:X(-x,z+.05+y,o),.40,.25,.08); face(g,.72)
    for s in(-1,1): pipe([(-.72,s*.12,z+.31),(-.80,s*.16,z+.48),(-.93,s*.20,z+.56)],.014,'slate'); sph(.042,'ember',(-.945,s*.205,z+.565)); cyl(.075,.05,'alu',(-.62,s*.30,z+.06),X9,.012,56); [pipe([(x,s*.24,z-.30),(x+.02,s*.34,z-.42),(x-.03,s*.36,z-.56)],.024,'slate') for x in(-.18,.06,.30)]; [sph(.034,'dark',(x-.035,s*.362,z-.575)) for x in(-.18,.06,.30)]
    for s in(-1,1):
        for (x,L,Wd,sw) in((-.10,.92,.24,18),(.16,.66,.18,42)):
            a=R(sw); rt=Vector((x,s*.10,z+.38)); d=Vector((sin(a),s*cos(a)*.86,.55)).normalized(); c=Vector((cos(a),-s*sin(a),0)); c=(c-d*c.dot(d)).normalized(); nn=d.cross(c); f=lambda p,q,o: tuple(rt+d*p+c*q+nn*o); vs=[];n=30;M=20
            for i in range(n+1): t=i/n; w=Wd*max(.05,sin(pi*min(1,t**.62)))**.7*(.35+.65*min(1,t*2)); vs+=[f(L*t,w*cos(2*pi*j/M),.012*sin(2*pi*j/M)) for j in range(M)]
            mesh(vs,[(i*M+j,i*M+(j+1)%M,(i+1)*M+(j+1)%M,(i+1)*M+j) for i in range(n) for j in range(M)]+[tuple(range(M))[::-1],tuple(n*M+j for j in range(M))],'shell'); [seam(lambda x,y,o:f(x,y,k*(o+.0125)),[(L*(.1+.75*i/16),q*Wd*.55*sin(pi*(.1+.8*i/16))) for i in range(17)],.007,'slate') for q in(-1,0,1) for k in(1,-1)]
        cyl(.05,.05,'slate',(-.10,s*.10,z+.38),None,.01,40)
    b_=lambda x,y,o:(.01+x,-(.405+o)*cos(y/.4),z+(.405+o)*sin(y/.4)); wave(b_,0,0,.17,12,.20)

def pump():
    top=plinth(1.30,.86,.20,.24,scr=False); F=flat(0,-.43,top-.10); digits(glass(F,-.34,0,.40,.13,.028),-.15,0,'0420',.085); [key(F,.0+i*.11,0,.085,.085) for i in range(2)]; grid(F,.38,0,.28,.10); x0=.16; cyl(.24,.06,'slate',(x0,0,top+.02),None,.014,96); [cyl(.02,.03,'alu',(x0+.19*cos(a),.19*sin(a),top+.06),None,.005,6) for a in[2*pi*i/8 for i in range(8)]]
    cyl(.14,.70,'shell',(x0,0,top+.38),None,.02,96); [cyl(.152,.03,'slate',(x0,0,top+q),None,.006,96) for q in(.20,.56)]; cyl(.20,.30,'shell',(x0,0,top+.86),None,.045,112,seg=5); cyl(.215,.04,'slate',(x0,0,top+1.02),None,.01,112); ring(smooth([(.001,.0),(.18,.0),(.17,.06),(.10,.12),(.05,.15),(.001,.15)],6),'shell',loc=(x0,0,top+1.04),v=96)
    f=lambda x,y,o:(x0+(.20+o)*sin(x/.2),-(.20+o)*cos(x/.2),top+.86+y); wave(cover(f,.26,.14,.026),0,0,.20,14,.10); pipe([(x0-.10,0,top+.88),(x0-.34,0,top+.90),(x0-.50,0,top+.84),(x0-.54,0,top+.68)],.075,'shell'); cyl(.095,.05,'ember',(x0-.543,0,top+.66),None,.012,72); cyl(.06,.03,'dark',(x0-.543,0,top+.635),None,.003,48)
    [box((.05,.05,.30),'slate',(x0+.10,s*.07,top+1.22),.014) for s in(-1,1)]; cyl(.04,.22,'alu',(x0+.10,0,top+1.32),X9,.008,48); bar((x0,0,top+1.14),(x0-.0,0,top+1.36),.018,'alu'); sweep(smooth([(x0-.06,0,top+1.37),(x0+.10,0,top+1.33),(x0+.40,0,top+1.18),(x0+.62,0,top+.90),(x0+.70,0,top+.62)],14,False),lambda k,L:.036 if k<.72 else .052,'ember',28)
    c=(x0-.543,0); ring(smooth([(.001,.02),(.17,.02),(.185,.03),(.235,.30),(.25,.315),(.235,.33),(.222,.31),(.172,.05),(.001,.05)],6)[:-6],'shell',loc=(*c,top),v=112); cyl(.212,.01,'glass',(*c,top+.22),None,.002,96); sweep([(*c,top+.62),(*c,top+.22)],lambda k,L:.026,'alu',20); [seam(lambda x,y,o,r=r:(c[0]+x,c[1]+y,top+.226+o),circ(0,0,r),.006,'ember',.001,True) for r in(.06,.11,.16)]; pipe([(c[0]-.235,0,top+.29),(c[0]-.20,-.20,top+.22),(c[0],-.29,top+.18),(c[0]+.20,-.20,top+.22),(c[0]+.235,0,top+.29)],.012,'alu')

def plant():
    b=loft([(.05,.72,.72,.20),(.4,.82,.82,.23),(.78,.94,.94,.26)],'shell',.05); cyl(.30,.05,'dark',(0,0,.03),None,.01,72); F=proj(b,'y',-1); wave(cover(lambda x,y,o:F(x,.56+y,o),.48,.17),0,0,.39,28,.12); [key(lambda x,y,o:F(x,.385+y,o),(i-1)*.13,0,.10,.09) for i in range(3)]; grid(lambda x,y,o:F(x,.21+y,o),0,0,.42,.14); block(.90,.90,.10,.25,'slate',(0,0,.80),.025); cyl(.35,.03,'dark',(0,0,.845),None,.004,96); import random; rd=random.Random(3); [sph(rd.uniform(.02,.04),'dark' if i%3 else 'slate',(rd.uniform(-.24,.24),rd.uniform(-.24,.24),.86)) for i in range(26)]
    st=[(0,0,.84),(.02,0,1.10),(-.01,.01,1.38),(.02,0,1.64),(.0,0,1.84)]; pipe(st,.030,'slate')
    for i,(h,az,L,W,m) in enumerate(((1.00,200,.62,.17,'shell'),(1.08,330,.64,.17,'shell'),(1.16,80,.58,.16,'shell'),(1.32,250,.60,.16,'shell'),(1.40,20,.60,.16,'shell'),(1.48,140,.54,.15,'shell'),(1.64,300,.50,.13,'shell'),(1.70,185,.46,.12,'shell'),(1.80,60,.40,.10,'shell'))): leaf((0.01,0,h),R(az),L*1.08,W*1.15,m,34,112)
    leaf((0,0,1.82),R(255),.34,.10,'ember',84,30); led(lambda x,y,o:F(x,.56+y,o),.32,0,.018) if False else None

def lighthouse():
    top=plinth(1.10,1.02,.16,.3,scr=False); F=flat(0,-.51,top-.08); wave(glass(F,-.16,0,.40,.09,.022),0,0,.32,24,.07); [key(F,.16+i*.095,0,.074,.074) for i in range(2)]; r=lambda z:.36-.145*(z/1.30); S=lambda a,z,o:((r(z)+o)*sin(a),-(r(z)+o)*cos(a),top+z)
    B=[(0,.30,'shell'),(.30,.55,'ember'),(.55,.80,'shell'),(.80,1.05,'ember'),(1.05,1.30,'shell')]; cyl(.42,.08,'slate',(0,0,top+.03),None,.02,120); [ring([(.001,a),(r(a),a+.002),(r((a+b_)/2),(a+b_)/2),(r(b_),b_-.002),(.001,b_)],m,loc=(0,0,top),v=144) for a,b_,m in B]; [seam(lambda x,y,o,a=a:S(x,a+y,o),[(2*pi*i/120,0) for i in range(120)],.005,cyc=True) for a in(.30,.55,.80,1.05)]
    slab(lambda x,y,o:S(x/.34,.19+y,o),.17,.27,.05,.022,'slate',.007); slab(lambda x,y,o:S(x/.34,.18+y,o+.022),.12,.21,.035,.01,'shell',.004); sph(.012,'alu',S(.04/.34,.18,.04)); [slab(lambda x,y,o,a=a,z=z:S(a+x/.28,z+y,o),.075,.12,.036,.012,'glass',.004) for a,z in((0,.675),(.0,1.17),(1.6,.42),(-1.6,.92),(3.1,.675))]
    z=top+1.30; cyl(.32,.06,'slate',(0,0,z+.02),None,.016,120); tor(.295,.012,'alu',(0,0,z+.20),a=96); tor(.295,.009,'alu',(0,0,z+.13),a=96); [bar((.295*cos(a),.295*sin(a),z+.04),(.295*cos(a),.295*sin(a),z+.20),.009,'alu',10) for a in[2*pi*i/16 for i in range(16)]]
    cyl(.19,.05,'shell',(0,0,z+.07),None,.01,96); cyl(.10,.24,'ember',(0,0,z+.21),None,.03,64); [cyl(.112,.014,'alu',(0,0,z+q),None,.003,64) for q in(.13,.21,.29)]; [bar((.175*cos(a),.175*sin(a),z+.08),(.175*cos(a),.175*sin(a),z+.36),.013,'slate',16) for a in[2*pi*i/8+.39 for i in range(8)]]; ring(smooth([(.001,.0),(.235,.0),(.24,.02),(.20,.09),(.11,.17),(.035,.21),(.001,.215)],6),'shell',loc=(0,0,z+.36),v=112); sph(.04,'alu',(0,0,z+.60)); bar((0,0,z+.62),(0,0,z+.78),.007,'alu',12); sph(.016,'ember',(0,0,z+.785))

def menu(): # burger, fries and a drink on one tray
    for fn,sc,loc in((burger,.72,(-.42,-.22,.10)),(fries,.72,(.44,.02,.10)),(cup,.66,(.02,.42,.10))):
        k=len(parts); fn(); bpy.context.view_layer.update(); T=Matrix.Translation(loc)@Matrix.Scale(sc,4)
        for o in parts[k:]: o.matrix_world=T@o.matrix_world
    block(2.0,1.42,.07,.22,'slate',(0,.02,.06),.025); block(1.86,1.28,.012,.18,'shell',(0,.02,.098),.004); tr=[(x,y+.02,.11) for x,y in rr(1.98,1.40,.21,10)]; sweep(tr+tr[:1],lambda k,L:.028,'shell',14)

# ---------------------------------------------------------------- the logo as a machine, for the contact page: every part is its own piece
GROUPS=[]
def machine():
    k=1.3/128; D_=.30; z0=.05; GROUPS.clear(); G=lambda n:GROUPS.append((n,len(parts))); W=32*k; H=24*k
    def seg(b,q,back_=False): # one slope of one fold: a along, c up, o out
        xc=(q*32+16-64)*k; zc=(112-(24+32*b))*k+z0; sl=.75 if q%2==0 else -.75
        return (lambda a,c,o:(xc-a,D_/2+o,zc+c-sl*a)) if back_ else (lambda a,c,o:(xc+a,-(D_/2+o),zc+c+sl*a))
    def body(b,p):
        x0=p*64; P=[(x0,48),(x0,24),(x0+32,0),(x0+64,24),(x0+64,48),(x0+32,24)]; ext([((x-64)*k,(112-(y+32*b))*k+z0) for x,y in P],D_,'shell',(0,0,0),X9,.016,4)
        for q in(2*p,2*p+1):
            B=seg(b,q,True); slab(B,W*.80,H*.66,.03,.012,'slate',.005); [slab(lambda a,c,o,j=j:B(a,(j-1)*.045+c,o+.012),W*.64,.014,.007,.006,'slate',.0025) for j in range(3)]
            xc=(q*32+16-64)*k; zc=(112-(24+32*b))*k+z0
            if b<2: [cyl(.026,8*k+.05,'slate',(xc+dx,dy,zc+(.75 if q%2==0 else -.75)*dx-H/2-4*k),None,.004,28) for dx in(-.07,.07) for dy in(-.08,.08)]
        if b==2: [box((.075,.24,.05),'dark',((x-64)*k,0,.022),.01) for x in((4,58) if p==0 else (70,124))]
    for p in(0,1): # eight keys
        G(f'b{p}'); body(2,p)
        for q in(2*p,2*p+1): f=seg(2,q); [slab(lambda a,c,o,a0=a0:f(a0+a,c,o),.132,.150,.030,.002,'dark',.0006) for a0 in(-.076,.076)]
    G('m0'); body(1,0) # the screen follows the fold
    P=[(0,48),(0,24),(32,0),(64,24),(64,48),(32,24)]; ins=[(3.0,42.6),(3.0,25.6),(32,3.85),(61,25.6),(61,42.6),(32,20.85)]; ext([((x-64)*k,(112-(y+32))*k+z0) for x,y in ins],.012,'glass',(0,-(D_/2+.002),0),X9,.005,3)
    G('m1'); body(1,1) # the speaker
    for q in(2,3): f=seg(1,q); dots(f,[((i-4.5)*.029,(j-2.5)*.029) for i in range(10) for j in range(6)],.0088,v=14)
    G('t0'); body(0,0) # six switches
    for q in(0,1): f=seg(0,q); [slab(lambda a,c,o,a0=a0:f(a0+a,c,o),.058,.158,.029,.002,'dark',.0006) for a0 in(-.095,0,.095)]
    G('t1'); body(0,1) # the dial and five lights
    f=seg(0,2); c0=f(0,0,0); FL=lambda x,y,o:(c0[0]+x,c0[1]-o,c0[2]+y); dots(FL,[(.112*cos(R(a)),.112*sin(R(a))) for a in range(-40,221,65)],.0065,'ember',.0022,16); seam(FL,circ(0,0,.094),.006,cyc=True)
    f=seg(0,3); [slab(lambda a,c,o,i=i:f((i-2)*.054+a,c,o),.040,.150,.012,.003,'dark',.001) for i in range(5)]
    for i in range(8): # movable from here on
        G(f'key{i}'); f=seg(2,i//2); a0=(-.076,.076)[i%2]; dish(lambda a,c,o:f(a0+a,c,o),.118,.136,.028,.034,'shell',.010)
    for i in range(6): G(f'sw{i}'); f=seg(0,i//3); a0=(-.095,0,.095)[i%3]; dish(lambda a,c,o:f(a0+a,c-.046,o),.050,.056,.022,.034,'shell',.006)
    G('dial'); cyl(.086,.052,'alu',tuple(FL(0,0,.024)),X9,.010,120); spun(.078,FL,o0=.0465); slab(lambda x,y,o:FL(x,.056+y,o+.047),.010,.040,.004,.004,'dark',.001)
    for i in range(5): G(f'led{i}'); f=seg(0,3); slab(lambda a,c,o:f((i-2)*.054+a,c,o),.030,.138,.009,.007,'ember',.002)
    G('pole'); top=112*k+z0; x=32*k; cyl(.009,.46,'alu',(x,0,top+.19),None,.002,24); sph(.020,'ember',(x,0,top+.43)); cyl(.026,.03,'slate',(x,0,top-.004),None,.006,32)

# ---------------------------------------------------------------- the line: how a project runs, five stations along one belt. Every moving part is its own piece.
LINE=[0,4.2,8.4,12.6,16.3]; TOP=.46
def line_():
    GROUPS.clear(); G=lambda n:GROUPS.append((n,len(parts))); feet=lambda x,y,w,d:[cyl(.07,.06,'dark',(x+sx*w,y+sy*d,.03),None,.01,36) for sx in(-1,1) for sy in(-1,1)]
    # one length of belt, 1.4 long
    G('belt'); x=-6
    for s in(-1,1):
        block(1.388,.11,.24,.05,'shell',(x,s*.565,.39),.022,4); f=(lambda a,b,o:(x+a,-.62-o,.39+b)) if s<0 else (lambda a,b,o:(x-a,.62+o,.39+b))
        slab(f,1.22,.085,.02,.008,'slate',.003); [slab(lambda a,b,o,i=i:f(-.52+i*.04+a,b,o+.008),.014,.05,.005,.003,'dark',.001) for i in range(27)]
        cyl(.045,.30,'slate',(x,s*.47,.15),None,.006,40); cyl(.10,.03,'dark',(x,s*.47,.015),None,.008,48)
    cyl(.03,.92,'alu',(x,0,.17),X9,.004,32); box((1.38,1.0,.10),'dark',(x,0,.33),.01)
    G('end'); cyl(.075,1.02,'slate',(-8,0,.385),X9,.01,72); [cyl(.085,.05,'alu',(-8,s*.64,.385),X9,.01,72) for s in(-1,1)]
    # 1 audit: the reader
    X=LINE[0]; G('reader'); block(1.5,.62,2.62,.16,'shell',(X,1.12,1.31+.05),.06,6); feet(X,1.12,.58,.2); F=flat(X,.81,1.80); f=glass(F,0,.0,1.22,.62,.06); seam(F,outline(1.26,.66,.07),.006,cyc=True)
    grid(F,-.30,-.60,.62,.30); dial(F,.38,-.60,.13); [key(F,-.52+i*.17,-.98,.13,.11,'ember' if i==0 else 'shell') for i in range(4)]; seam(F,line((-.72,.46),(.72,.46)),.005); F2=flat(X,.81,2.44); [slab(lambda a,b,o,i=i:F2((i-9)*.06+a,b,o),.024,.12,.011,.003,'dark',.001) for i in range(19)]
    [block(.16,1.2,.16,.05,'slate',(X+s*.62,.42,2.62),.03,4) for s in(-1,1)]; block(2.3,.26,.20,.08,'shell',(X,-.12,2.62),.04,5); [cyl(.032,2.2,'alu',(X,-.12+dy,2.49),YR,.004,32) for dy in(-.07,.07)]
    G('scan'); block(.26,.98,.17,.07,'shell',(X,-.05,2.38),.04,5); block(.12,.90,.07,.03,'slate',(X,-.05,2.275),.012,3); block(.05,.84,.03,.012,'ember',(X,-.05,2.235),.006,3); H=flat(X,-.54,2.38); led(H,.07,0,.018); slab(lambda a,b,o:H(-.04+a,b,o),.09,.05,.012,.004,'glass',.002)
    # 2 position: the press
    X=LINE[1]; G('press'); [block(.40,1.86,.30,.10,'shell',(X+s*.98,.12,.17),.05,5) for s in(-1,1)]; feet(X,.12,.98,.72)
    for s in(-1,1):
        cyl(.095,2.4,'alu',(X+s*.98,.72,1.40),None,.01,72); cyl(.15,.14,'slate',(X+s*.98,.72,.37),None,.02,72); cyl(.15,.12,'slate',(X+s*.98,.72,2.26),None,.02,72)
    block(2.44,1.50,.62,.20,'shell',(X,.12,2.62),.07,6); cyl(.30,.50,'slate',(X,.0,3.12),None,.03,120); cyl(.235,.06,'alu',(X,.0,3.38),None,.012,96); [cyl(.306,.012,'dark',(X,.0,3.02+i*.07),None,.002,120) for i in range(4)]
    F=flat(X,-.63,2.62); seam(F,line((-1.12,-.21),(1.12,-.21)),.005); cyl(.215,.06,'slate',tuple(F(-.62,.04,.01)),X9,.014,120); cyl(.19,.08,'glass',tuple(F(-.62,.04,.015)),X9,.006,120); g=lambda a,b,o:F(-.62+a,.04+b,o+.055); dots(g,[(.155*cos(R(a)),.155*sin(R(a))) for a in range(-40,221,20)],.0075,'ember',.0015,12)
    grid(F,.02,.04,.52,.32); [key(F,.52+i*.19,.04,.15,.22,'ember' if i==2 else 'shell') for i in range(3)]; [screw(F,sx*1.10,.24,.022) for sx in(-1,1)]
    G('needle1'); slab(lambda a,b,o:g(a,.055+b,o+.002),.012,.13,.005,.005,'paper' if False else 'ember',.002)
    G('ram'); cyl(.135,1.80,'alu',(X,.0,2.89),None,.01,96); cyl(.21,.10,'slate',(X,.0,2.05),None,.02,96); block(1.12,.98,.17,.12,'slate',(X,.0,1.93),.05,6); block(1.02,.88,.05,.10,'dark',(X,.0,1.835),.015,4); H=flat(X,-.49,1.93); [slab(lambda a,b,o,i=i:H((i-7)*.06+a,b,o),.03,.06,.008,.003,'ember',.001) for i in range(15)]
    # 3 build: one arm, standing straight up; there are two of them on the line
    X=22; Z=0; G('arm0'); block(.92,.92,.24,.22,'shell',(X,0,.17),.06,6); feet(X,0,.30,.30); cyl(.33,.12,'slate',(X,0,.34),None,.02,120); H=flat(X,-.46,.17); wave(glass(H,-.10,0,.42,.10,.02),0,0,.36,24,.07); led(H,.28,0,.022)
    def joint(z,r,w): cyl(r,w,'slate',(X,0,z),X9,.02,120); cyl(r*.86,w+.05,'shell',(X,0,z),X9,.018,120); f=lambda a,b,o:(X+a,-w/2-.025-o,z+b); cyl(r*.6,w+.075,'alu',(X,0,z),X9,.01,96); spun(r*.52,f,o0=.017); seam(f,circ(0,0,r*.73),.005,cyc=True)
    G('arm1'); cyl(.27,.16,'shell',(X,0,.47),None,.03,120); [block(.34,.09,.42,.04,'shell',(X,s*.20,.70),.03,4) for s in(-1,1)]; joint(.86,.20,.46)
    G('arm2'); block(.23,.26,.96,.10,'shell',(X,0,1.34),.045,5); joint(1.82,.165,.38); H=flat(X,-.13,1.36); slab(H,.10,.44,.03,.008,'glass',.003); wave(lambda a,b,o:H(-b,a,o+.008),0,0,.36,26,.07); hose([(X+.10,.17,.98),(X+.24,.19,1.2),(X+.24,.19,1.6),(X+.10,.17,1.84)],.032,'slate',.03)
    G('arm3'); block(.18,.22,.80,.08,'shell',(X,0,2.24),.04,5); joint(2.62,.115,.29); H=flat(X,-.11,2.22); seam(H,outline(.10,.42,.03),.005,cyc=True)
    G('arm4'); cyl(.085,.16,'slate',(X,0,2.78),None,.015,72); cyl(.10,.05,'alu',(X,0,2.86),None,.01,72); ring([(.0,2.88),(.085,2.88),(.07,2.96),(.028,3.05),(.0,3.05)],'slate',loc=(X,0,0)); cyl(.022,.05,'ember',(X,0,3.07),None,.004,32)
    # 4 place: the stage
    X=LINE[3]; G('stage'); cyl(1.40,.22,'shell',(X,0,.11),None,.04,180,seg=5); cyl(1.12,.24,'shell',(X,0,.31),None,.03,180,seg=5); cyl(1.405,.02,'dark',(X,0,.05),None,.003,180); cyl(1.125,.022,'ember',(X,0,.345),None,.004,180)
    block(2.5,.26,2.30,.10,'shell',(X,1.42,1.20),.05,6); F=flat(X,1.29,1.30); dots(F,[((i-17)*.062,(j-13)*.062) for i in range(35) for j in range(27)],.017,'dark',.0022,12); seam(F,outline(2.24,1.76,.07),.006,cyc=True); [cyl(.09,.10,'dark',(X+s*1.05,1.42,.05),None,.01,36) for s in(-1,1)]
    for s in(-1,1): cyl(.035,2.7,'slate',(X+s*1.62,.75,1.35),None,.006,40); cyl(.24,.06,'dark',(X+s*1.62,.75,.03),None,.015,96)
    G('turn'); cyl(.72,.045,'slate',(X,0,.4425),None,.01,150); cyl(.66,.05,'alu',(X,0,.4445),None,.006,150); [slab(lambda a,b,o,i=i:(X+(.69)*cos(2*pi*i/24)+a,.69*sin(2*pi*i/24)+b,.465+o),.016,.016,.006,.003,'ember',.001) for i in range(24)]
    for s,n in((-1,'lampL'),(1,'lampR')): G(n); lx=X+s*1.62; cyl(.17,.36,'shell',(lx,.62,2.66),X9,.04,96); cyl(.185,.05,'slate',(lx,.46,2.66),X9,.01,96); cyl(.15,.03,'glass',(lx,.435,2.66),X9,.006,96); block(.06,.10,.34,.02,'slate',(lx-.21,.66,2.66),.01,3); block(.06,.10,.34,.02,'slate',(lx+.21,.66,2.66),.01,3); block(.48,.10,.05,.02,'slate',(lx,.70,2.49),.01,3)
    # 5 measure: the scale
    X=LINE[4]; G('scale'); block(1.78,1.50,.34,.22,'shell',(X,.06,.21),.06,6); feet(X,.06,.66,.5); H=flat(X,-.69,.21); digits(glass(H,.0,.0,.62,.17,.03),-.215,.0,'00000',.10,.8,'dark') if False else glass(H,0,0,.62,.17,.03); [key(H,-.60+i*.16,0,.12,.12,'ember' if i==0 else 'shell') for i in range(2)]; grid(H,.56,0,.34,.13)
    block(.44,.34,1.6,.10,'shell',(X,.86,1.1),.05,5); c=(X,.74,2.30); cyl(.84,.30,'shell',c,X9,.06,180,seg=6); cyl(.75,.34,'slate',c,X9,.016,180); cyl(.70,.36,'glass',c,X9,.006,180); f=lambda a,b,o:(c[0]+a,c[1]-.18-o,c[2]+b); A=lambda t:R(220-260*t)
    dots(f,[(.62*cos(A(i/40)),.62*sin(A(i/40))) for i in range(41)],.007,'shell',.002,12); [slab(lambda a,b,o,i=i:f(.575*cos(A(i/8))+a*sin(A(i/8))+b*cos(A(i/8)),.575*sin(A(i/8))-a*cos(A(i/8))+b*sin(A(i/8)),o),.014,.10,.005,.003,'shell',.001) for i in range(9)]
    G('needle'); slab(lambda a,b,o:f(a,.21+b,o+.006),.026,.52,.012,.008,'ember',.003); cyl(.06,.03,'alu',tuple(f(0,0,.014)),X9,.006,72)
    G('plate'); block(1.38,1.06,.07,.16,'slate',(X,0,.425),.03,5); block(1.30,.98,.016,.13,'dark',(X,0,.455),.004,2)

ALL=['line_','machine','menu','helmet','radar','car','steering','seat','carkey','headphones','robot','computer','camera','stethoscope','monitor','pillbottle','heart','fries','tractor','cup','burger','engine','radio','terminal','safe','piggy','letter','robotarm','gearbox','drill','hardhat','turbine','meter','charger','solar','cart','gift','shop','register','spray','can','perfume','parcel','heel','glasses','bag','sewing','suitcase','plane','backpack','compass','mask','projector','gramophone','piano','bear','joystick','train','abacus','globe','bus','megaphone','microscope','bee','pump','plant','lighthouse']
if __name__=='__main__':
    import traceback
    for n in NAMES or ALL:
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        parts.clear()
        try: globals()[n]()
        except Exception: print('FAIL',n,traceback.format_exc()[-500:]); continue
        for o in parts:
            k=o.data.materials[0].name; o.data.materials[0]=M['paper' if k=='ash' and n not in('radio','engine') else DEV.get(k,k)]
            b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()
        if n in('machine','line_'):
            ob=[]
            for (g,i),(_,j) in zip(GROUPS,GROUPS[1:]+[('',len(parts))]):
                bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parts[i:j]]; bpy.context.view_layer.objects.active=parts[i]; j-i>1 and bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; o.name=g; o.data.name=g; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); ob.append(o)
            bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ob]; print('OK',n,len(ob),sum(len(o.data.polygons) for o in ob),flush=True)
            bpy.ops.export_scene.gltf(filepath='/home/claude/obj/d-%s.glb'%n.strip('_'),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_texcoords=False); continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in parts: o.select_set(True)
        bpy.context.view_layer.objects.active=parts[0]; bpy.ops.object.join(); o=bpy.context.object; o.name=n; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); o.rotation_euler=(0,0,R(ROT.get(n,0))); bpy.ops.object.transform_apply(location=False,rotation=True,scale=False)
        print('OK',n,len(o.data.polygons),[round(x,2) for x in o.dimensions],flush=True)
        bpy.ops.export_scene.gltf(filepath=f'/home/claude/obj/d-{n}.glb',export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_texcoords=False)
