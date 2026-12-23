# Стройка: участок, четыре этажа и крыша по отдельности, башенный кран
import sys; sys.path.insert(0,'/home/claude/t/b')
from run import *
import kit
from models import *
G.tag=''
_face=G.face
def face(s,pts,m,uv=None,smooth=False): _face(s,pts,m+s.tag if '@' not in m else m,uv,smooth)
G.face=face
FH=2.95;Z=[-9]+[k*FH-.15 for k in range(1,5)]
lev=lambda z:max(k for k in range(5) if z>=Z[k]-1e-4)
def done(s,depth=.3):
    us=sorted({0,s.W,*[o[0] for o in s.op],*[o[0]+o[2] for o in s.op]});vs=sorted({0,s.H,*Z[1:],*[o[1] for o in s.op],*[o[1]+o[3] for o in s.op]});g=s.g;P=s.p;t=s.t
    for a,b in zip(us,us[1:]):
        for c,d in zip(vs,vs[1:]):
            mu,mv=(a+b)/2,(c+d)/2
            if any(o[0]<mu<o[0]+o[2] and o[1]<mv<o[1]+o[3] for o in s.op): continue
            k=lev(mv);g.tag=f'@F{k}';s.q(a,b,c,d,0,s.m)
            if k<4: g.face([P(b,c,t),P(a,c,t),P(a,d,t),P(b,d,t)],f'concrete@F{k}!',[(b,c),(a,c),(a,d),(b,d)])
    for u,v,w,h in s.op:
        g.tag=f'@F{lev(v+h/2)}';m='white';D=t
        g.face([P(u,v,0),P(u,v,D),P(u,v+h,D),P(u,v+h,0)][::-1],m,[(0,v),(D,v),(D,v+h),(0,v+h)][::-1]);g.face([P(u+w,v,0),P(u+w,v,D),P(u+w,v+h,D),P(u+w,v+h,0)],m,[(0,v),(D,v),(D,v+h),(0,v+h)])
        g.face([P(u,v+h,0),P(u+w,v+h,0),P(u+w,v+h,D),P(u,v+h,D)][::-1],m,[(u,0),(u+w,0),(u+w,D),(u,D)][::-1]);g.face([P(u,v,0),P(u+w,v,0),P(u+w,v,D),P(u,v,D)],m,[(u,0),(u+w,0),(u+w,D),(u,D)])
    g.tag=''
def ground():
    g=G(5);y=plot(g,32,25);cy=3
    g.box(-6.3,y+1.6,-.02,1.9,6,.035,'paver');g.box(4.2,y+1.6,-.02,1.9,6,.035,'paver');bench(g,-3,y+1.3);bench(g,7.2,y+1.3);lampp(g,-9.5,y+.3);lampp(g,1.3,y+.3)
    g.box(0,cy,-.02,21.6,11.1,.1,'concrete');g.box(13.3,8.6,-.02,4.2,4.2,.5,'concrete')
    g.prop('tree',-12.8,y+3.6,0,.3,1.05);g.prop('tree2',-13.2,8,0,2,1.1);g.prop('tree',13.4,y+3,0,2.2,.95);g.prop('tree',.4,y+2.3,0,4,.62)
    for i,x in enumerate((-10,-8.9,-1.2,7.8,8.9,10)): g.prop('shrub',x,cy-5.25-1.1,0,i,1+.2*(i%2))
    g.prop('car',6.5,-10.6,-.14,pi/2,1);return g
def tower4():
    g=G(5);W,D,F=21,10.5,4;cy=3;H=F*FH+.6;ws=four(g,W,D,H,'brick',0,cy);f,r,b,l=ws
    def T(k): g.tag=f'@F{k}'
    T(0)
    for w in ws: w.b(-.06 if w in(f,b) else 0,w.W+(.06 if w in(f,b) else 0),0,.55,-.06,0,'concrete')
    for k in range(F):
        v=.75+k*FH;T(k)
        for i in range(8):
            u=.75+i*2.55+(.45 if i>=4 else 0);ent=i in(1,5)
            if ent:
                if k==0: f.door(u,1.5,2.35,'dwood',False,.02);w=f;w.b(u-.35,u+1.85,2.55,2.7,-1.6,0,'concrete');[w.b(x,x+.08,0,2.55,-1.48,-1.4,'frame_d') for x in(u-.25,u+1.67)];w.b(u-.55,u+2.05,-.12,.06,-1.8,0,'paver')
                else: f.win(u+.15,v-.3,1.2,1.3)
            elif i in(2,6,3,7) and k and i%2==0: f.hole(u,v-.68,1.5,2.18);f.win(u,v-.68,1.5,2.18,'frame_w',2,False,False);balcony(f,u-.35,v-.7,2.5,1.1,'bars' if (k+i)%3 else 'metal',1.05,(k*3+i)%4==1)
            else: f.win(u,v+.1,1.5,1.5,'frame_w' if (i+k)%5 else 'frame_d')
            b.win(u,v+.1,1.5,1.5)
            if (i*7+k*3)%5==0 and not ent: (ac(f,u+1.75,v+.6) if i in(2,6) else ac(f,u+.3,v-.65))
            if (i*3+k*5)%4==0: ac(b,u+.3,v-.6)
        for w in(r,l): w.win(2.2,v+.1,1.5,1.5);w.win(6.8,v+.1,1.5,1.5)
        z0=0 if k==0 else Z[k];z1=Z[k+1];T(k)
        for x in(-9.8,-1.2,1.6,9.9): g.cyl(x,cy-D/2-.09,max(.1,z0),.055,.055,z1-max(.1,z0),'alu',10,cap=False)
        # перекрытие, перегородки и торец стен: видны, пока этаж открыт сверху
        q=f'@F{k}!';g.tag='';z=z0+.02;g.box(0,cy,z,W-.62,D-.62,.2,'concrete'+q)
        for x in(-5.25,0,5.25): g.box(x,cy,z+.2,.16,D-.62,z1-z-.22,'concrete'+q)
        for x,w in((-7.95,4.9),(-2.62,5),(2.62,5),(7.95,4.9)): g.box(x-.6,cy+.4,z+.2,w-1.2,.14,z1-z-.22,'white'+q)
        for a,c,w,d in((0,cy-D/2+.15,W,.3),(0,cy+D/2-.15,W,.3),(-W/2+.15,cy,.3,D-.6),(W/2-.15,cy,.3,D-.6)): g.box(a,c,z1-.012,w-.01,d,.012,'concrete'+q)
        for x in(-10.3,-5.25,0,5.25,10.3):
            for yy in(cy-D/2+.15,cy+D/2-.15): g.cyl(x,yy,z1,.022,.022,.16,'frame_d'+q,6)
    for w in ws: done(w)
    T(4)
    for w in ws: w.b(-.12,w.W+.12,H-.32,H-.14,-.16,0,'concrete')
    flatroof(g,W,D,H,'brick',0,cy,.5);g.box(-4,cy,H+.05,3,2.6,2,'brick');g.box(-4,cy,H+2.05,3.3,2.9,.1,'seam')
    for x in(3,5,7): g.box(x,cy+1,H,.7,.7,.9,'brick');g.box(x,cy+1,H+.9,.9,.9,.08,'concrete')
    for x in(-9.8,-1.2,1.6,9.9): g.cyl(x,cy-D/2-.09,Z[4],.055,.055,.4,'alu',10)
    g.tag='';g.box(0,cy,Z[4]+.02,W-.62,D-.62,.2,'concrete@F4!');return g
def beam(g,a,b,r,m):
    a,b=V(a),V(b);d=b-a;L=d.length;q=d.to_track_quat('X','Z');c=[q@V(p) for p in((0,-r,-r),(0,r,-r),(0,r,r),(0,-r,r))]
    for i in range(4): p,n=c[i],c[(i+1)%4];g.face([a+p,a+n,b+n,b+p][::-1],m,[(0,0),(r*2,0),(r*2,L),(0,L)])
def lattice(g,n,step,pt,m,r=.045,rd=.028): # пояса и раскосы по четырём граням
    for i in range(n):
        A,B=pt(i*step),pt((i+1)*step);k=len(A)
        for j in range(k):
            beam(g,A[j],B[j],r*1.6,m);beam(g,B[j],B[(j+1)%k],rd,m);beam(g,*((A[j],B[(j+1)%k]) if i%2 else (A[(j+1)%k],B[j])),rd,m)
def crane():
    g=G(7);g.tag='@M!';M='sign';h=.75;HT=27;g.box(0,0,.3,3.6,3.6,.7,'concrete');[g.box(x,y,1,1,1,.6,'concrete') for x in(-1.2,1.2) for y in(-1.2,1.2)]
    lattice(g,18,1.5,lambda z:[(-h,-h,z+.9),(h,-h,z+.9),(h,h,z+.9),(-h,h,z+.9)],M)
    for i in range(54): g.box(.0,-h+.1,1.1+i*.5,.45,.03,.03,'alu')
    g.tag='@J!';z=28.1;g.cyl(0,0,27.8,1.1,1.1,.4,'frame_d',28);g.box(0,0,28.2,1.7,1.7,.25,M)
    lattice(g,17,1.55,lambda x:[(x+.9,-.55,z+.35),(x+.9,.55,z+.35),(x+.9,0,z+1.45-.35*x/27)],M,.04,.024)
    lattice(g,5,1.55,lambda x:[(-x-.9,.55,z+.35),(-x-.9,-.55,z+.35),(-x-.9,-.55,z+1.05),(-x-.9,.55,z+1.05)],M,.04,.024)
    [g.box(-7.6+i*.62,0,z-1.15,.55,1.5,1.9,'concrete') for i in range(3)];g.rbox(-4.6,0,z+.5,1.6,1.0,.9,'frame_d',.05)
    A=(0,0,z+5.6);[beam(g,(x,y,z+.3),A,.07,M) for x in(-.7,.7) for y in(-.7,.7)];beam(g,(-.35,-.35,z+3),(.35,.35,z+3),.03,M)
    [beam(g,A,p,.028,'alu') for p in((12,0,z+1.3),(22.5,0,z+1.15),(-8,.5,z+1.05),(-8,-.5,z+1.05))];g.box(0,0,z+5.6,.12,.12,.3,'red')
    g.rbox(1.0,-1.35,z-1.35,1.7,1.2,1.75,'lacq',.08,3);g.box(1.55,-1.35,z-.75,.64,1.08,.95,'screen');g.box(1.0,-1.96,z-.75,1.2,.02,.9,'screen');g.box(27.4,0,z+.5,.16,.16,.16,'red')
    g.tag='@T!';g.box(0,0,28.2,1.5,1.25,.16,'frame_d');[g.cyl(x,y,28.36,.12,.12,.1,'alu',12,'y') for x in(-.55,.55) for y in(-.6,.5)]
    g.tag='@K!';g.rbox(0,0,0,.42,.6,.62,'sign',.06,3);[g.cyl(0,y,.3,.24,.24,.05,'frame_d',20,'y') for y in(-.34,.29)];g.cyl(0,0,-.35,.05,.05,.36,'chrome',10)
    W,D=21,10.5
    g.tag='@S!';[beam(g,(0,0,-.35),(x,y,-4.2),.02,'alu') for x in(-5.25,5.25) for y in(-3.9,3.9)];[beam(g,(x,-3.9,-4.2),(x,3.9,-4.2),.09,'sign') for x in(-5.25,5.25)];[beam(g,(-5.25,y,-4.2),(5.25,y,-4.2),.09,'sign') for y in(-3.9,3.9)];[beam(g,(x,y,-4.2),(x,y,-4.95),.02,'alu') for x in(-5.25,5.25) for y in(-3.9,3.9)]
    return g
def split(g,name): # запекаемые грани и грани с пометкой «!»
    a=G();b=G();k=0
    for f,m,sm in zip(g.f,g.mi,g.sm): n=len(f);_face(b if m.endswith('!') else a,[g.v[i] for i in f],m,g.u[k:k+n],sm);k+=n
    return (mesh(a,name) if a.f else None),(mesh(b,name+'_n') if b.f else None)
def save(o,name):
    plain(o);bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.export_scene.gltf(filepath=f'{OUT}{name}.glb',use_selection=True,export_format='GLB',export_materials='EXPORT',export_yup=True,export_animations=False)
if __name__=='__main__':
    P=lambda q:[[n,[round(p[0],3),round(p[2],3),round(-p[1],3)],round(rz,4),round(k,3)] for n,p,rz,k in q.P]
    for step in sys.argv[1:]:
        s=reset(H0,1.0,math.radians(20),SUN);gg=ground();tt=tower4();go,_=split(gg,'siteg');to,tn=split(tt,'site');pr=place(gg)
        print(step,len(tt.f),len(gg.f),flush=True)
        if step=='view':
            cg=crane();_,co=split(cg,'crane');co.location=(13.3,8.6,0);c=context(17);camera((-20,-44,15),(2,3,12),30);render(OUT+'../site.jpg',spp=16,exp=.35)
        if step=='tower': bake(to,'site',1536,20);save(to,'site');save(tn,'site_n')
        if step=='g1': bake(go,'siteg',1024,24);save(go,'siteg');json.dump(dict(P=P(gg)),open(OUT+'site_p.json','w'))
        if step=='g0':
            for o in(to,tn): bpy.data.objects.remove(o)
            bake(go,'siteg0',1024,24)
        if step=='crane': _,co=split(crane(),'crane');save(co,'crane')
