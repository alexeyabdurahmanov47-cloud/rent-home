from kit import *
pi=math.pi
def plot(g,W,D,walk=None):
    """участок: газон, тротуар, дорога спереди"""
    h=.18;g.box(0,0,-h-.5,W,D,.5,'soil',skip='t')
    g.box(0,D/2-(D-6)/2-0,-h,W,D-6,h,'grass',skip='b');y=-D/2+6
    g.box(0,y-.9,-h,W,1.8,h-.03,'paver',skip='b');g.box(0,y-1.9,-h,W,.22,h+.02,'concrete',skip='b');g.box(0,-D/2+2,-h,W,4,h-.14,'asphalt',skip='b')
    for i in range(int(W//3)): g.box(-W/2+1.5+i*3,-D/2+1.1,-.04,1.5,.12,.006,'lacq',skip='b')
    return y
def ac(w,u,v): w.b(u,u+.8,v,v+.56,-.34,-.04,'lacq');g=w.g;c=w.p(u+.3,v+.28,-.345);n=w.n;w.b(u+.06,u+.56,v+.05,v+.51,-.352,-.34,'black');w.b(u+.1,u+.13,v-.12,v,-.3,0,'alu');w.b(u+.67,u+.7,v-.12,v,-.3,0,'alu')
def balcony(w,u,v,W,dep=1.15,st='rail',H=1.05,glaze=False):
    w.b(u,u+W,v-.16,v,-dep,0,'concrete')
    if st=='rail': 
        w.b(u,u+W,v+.08,v+H,-dep,-dep+.02,'rail');w.b(u,u+.02,v+.08,v+H,-dep,0,'rail');w.b(u+W-.02,u+W,v+.08,v+H,-dep,0,'rail')
        for a,b,c,d in((u,u+W,-dep-.02,-dep+.05),(u,u+.05,-dep,0),(u+W-.05,u+W,-dep,0)): w.b(a,b,v+H,v+H+.05,c,d,'alu')
        for i in range(int(W/1.1)+1): x=u+min(W-.04,i*1.1);w.b(x,x+.04,v,v+H,-dep+.02,-dep+.06,'alu')
    elif st=='bars':
        w.b(u,u+W,v+H,v+H+.05,-dep,-dep+.05,'frame_d');w.b(u,u+W,v+.1,v+.14,-dep+.01,-dep+.04,'frame_d')
        for i in range(int(W/.12)+1): x=u+min(W-.02,i*.12);w.b(x,x+.018,v+.1,v+H,-dep+.016,-dep+.034,'frame_d')
        for x in(u,u+W-.04): w.b(x,x+.04,v+H,v+H+.05,-dep,0,'frame_d');[w.b(x+.01,x+.03,v+.1,v+H,-dep+j*.12,-dep+j*.12+.018,'frame_d') for j in range(1,int(dep/.12))]
    else: w.b(u,u+W,v,v+H,-dep,-dep+.08,st);w.b(u,u+.08,v,v+H,-dep+.08,0,st);w.b(u+W-.08,u+W,v,v+H,-dep+.08,0,st)
    if glaze: # остеклённый балкон
        w.win(u,v+H,W,1.5,'frame_w',4,False,False,-dep+.05)
def four(g,W,D,H,m,cx=0,cy=0,z=0,t=.3): return [Wall(g,(cx-W/2,cy-D/2,z),0,W,H,m,t),Wall(g,(cx+W/2,cy-D/2,z),pi/2,D,H,m,t),Wall(g,(cx+W/2,cy+D/2,z),pi,W,H,m,t),Wall(g,(cx-W/2,cy+D/2,z),-pi/2,D,H,m,t)]
def flatroof(g,W,D,H,m,cx=0,cy=0,par=.7):
    g.box(cx,cy,H,W-.5,D-.5,.05,'asphalt',skip='b')
    for a,b,w,d in((0,-D/2+.13,W,.26),(0,D/2-.13,W,.26),(-W/2+.13,0,.26,D-.52),(W/2-.13,0,.26,D-.52)): g.box(cx+a,cy+b,H,w,d,par,m,skip='b');g.box(cx+a,cy+b,H+par,w+.1,d+.1,.05,'seam')
def lampp(g,x,y): g.cyl(x,y,0,.07,.05,4.4,'frame_d',10);g.box(x,y-.45,4.35,.12,1.1,.06,'frame_d');g.box(x,y-.85,4.31,.2,.5,.045,'lamp')
def bench(g,x,y,rz=0):
    c,s=math.cos(rz),math.sin(rz)
    for i in range(4): g.box(x-s*(i*.12-.2),y+c*(i*.12-.2),.44,1.8,.1,.04,'oak',rz)
    for i in range(2): g.box(x-s*.27,y+c*.27,.58+i*.16,1.8,.035,.11,'oak',rz)
    for a in(-.7,.7): g.box(x+c*a,y+s*a,0,.06,.5,.44,'frame_d',rz)
def canopy(w,u,W,v=2.75,dep=1.6): w.b(u,u+W,v,v+.16,-dep,0,'concrete');w.b(u,u+W,v-.02,v,-dep+.1,-.1,'lamp') if 0 else None;[w.b(x,x+.08,0,v,-dep+.12,-dep+.2,'frame_d') for x in(u+.1,u+W-.18)];w.b(u-.2,u+W+.2,-.12,.06,-dep-.2,0,'paver')
def apt5():
    g=G(5);W,D,F,fh=21,10.5,5,2.95;y=plot(g,32,25);cy=3;ws=four(g,W,D,F*fh+.6,'WALL',0,cy);f,r,b,l=ws
    for w in ws: w.b(-.06 if w in(f,b) else 0,w.W+(.06 if w in(f,b) else 0),0,.55,-.06,0,'concrete')
    for k in range(F):
        v=.75+k*fh
        for i in range(8):
            u=.75+i*2.55+(.45 if i>=4 else 0)
            ent=i in(1,5)
            if ent:
                if k==0: f.door(u,1.5,2.35,'dwood',False,.02);canopy(f,u-.35,2.2);f.win(u+.05,2.55+.35,1.4,.6,'frame_w',1,False)
                else: f.win(u+.15,v-.3,1.2,1.3)
            elif i in(2,6,3,7) and k and i%2==0:
                f.hole(u,v-.7+.02,1.5,2.2);f.win(u,v-.68,1.5,2.18,'frame_w',2,False,False,tr=0);balcony(f,u-.35,v-.7,2.5,1.1,'bars' if (k+i)%3 else 'metal',1.05,(k*3+i)%4==1)
            else: f.win(u,v+.1,1.5,1.5,'frame_w' if (i+k)%5 else 'frame_d')
            b.win(u,v+.1,1.5,1.5)
            if (i*7+k*3)%5==0 and not ent: ac(f,u+.3,v-.65) if not(i in(2,6)) else ac(f,u+1.75,v+.6)
            if (i*3+k*5)%4==0: ac(b,u+.3,v-.6)
        for w in(r,l): 
            w.win(2.2,v+.1,1.5,1.5);w.win(6.8,v+.1,1.5,1.5)
    for w in ws: w.done(depth=.16);w.b(-.12,w.W+.12,w.H-.32,w.H-.14,-.16,0,'concrete')
    flatroof(g,W,D,F*fh+.6,'WALL',0,cy,.5);g.box(-4,cy,F*fh+.65,3,2.6,2,'WALL');g.box(-4,cy,F*fh+2.65,3.3,2.9,.1,'seam')
    for x in(-9.8,-1.2,1.6,9.9): g.cyl(x,cy-D/2-.09,.1,.055,.055,F*fh+.4,'alu',10)
    for x in(3,5,7): g.box(x,cy+1,F*fh+.6,.7,.7,.9,'brick');g.box(x,cy+1,F*fh+1.5,.9,.9,.08,'concrete')
    g.box(-6.3,y+1.6,-.02,1.9,6,.035,'paver');g.box(4.2,y+1.6,-.02,1.9,6,.035,'paver');bench(g,-3,y+1.3);bench(g,7.2,y+1.3);lampp(g,-9.5,y+.3);lampp(g,1.3,y+.3)
    g.prop('tree',-12.8,y+3.6,0,.3,1.05);g.prop('tree2',-13.2,8,0,2,1.1);g.prop('tree',13.4,y+3,0,2.2,.95);g.prop('tree2',13.3,7.5,0,1,1);g.prop('tree',.4,y+2.3,0,4,.62)
    for i,x in enumerate((-10,-8.9,-1.2,7.8,8.9,10)): g.prop('shrub',x,cy-D/2-1.1,0,i,1+.2*(i%2))
    g.prop('car',6.5,-10.6,-.14,pi/2,1);return g,dict(R=17,H=15,cam=(-21,-33,8.5),at=(-.5,1,6.2),lens=34,walls=['brick','sand','ochre'])
def apt9():
    g=G(9);W,D,F,fh=20,12,9,3.0;y=plot(g,32,26);cy=3.2;Ht=F*fh+.8;ws=four(g,W,D,Ht,'WALL',0,cy);f,r,b,l=ws
    for k in range(F):
        v=.9+k*fh
        for i in range(4):
            u0=i*5.0
            if k==0 and i==1: f.door(u0+1.7,1.7,2.4,'dwood',True,.02);canopy(f,u0+1.2,2.7,2.8,2);f.win(u0+.2,v+.1,1.1,1.4,'frame_w',1);continue
            f.win(u0+.45,v,1.35,1.55,'frame_w' if (i+k)%4 else 'frame_d',2)
            if k: f.win(u0+2.35,v-.85,2.0,2.35,'frame_w',2,False);balcony(f,u0+2.05,v-.88,2.75,1.2,'rail' if i in(0,3) else 'white',1.05,(k+i)%3==0)
            else: f.win(u0+2.7,v,1.6,1.55)
            if (i*5+k*3)%6==1: ac(f,u0+.65,v-.68)
            b.win(u0+.6,v,1.35,1.55);b.win(u0+3,v,1.35,1.55)
        for w in(r,l):
            w.win(2.6,v,1.35,1.55);w.win(8.2,v,1.35,1.55)
            if (k*3)%4==1: ac(w,4.4,v+.1)
        for w in ws: w.b(0,w.W,k*fh-.015+.0,k*fh+.02,-.012,0,'frame_d') if k else None
    for w in ws:
        w.done(depth=.16);w.b(-.08,w.W+.08,0,.5,-.08,0,'stone')
        for i in range(1,int(w.W//5)): w.b(i*5-.018,i*5+.018,.5,Ht,-.01,0,'frame_d')
    flatroof(g,W,D,Ht,'WALL',0,cy,.8);g.box(2,cy+1,Ht,5,4,2.7,'WALL');g.box(2,cy+1,Ht+2.7,5.4,4.4,.15,'seam')
    for i in range(3): g.cyl(-6+i*1.6,cy+2,Ht,.35,.35,1,'alu',14)
    g.cyl(4,cy+1,Ht+2.8,.03,.02,3,'alu',6);g.box(-2.6,y+1.4,-.02,2.6,7,.035,'paver');bench(g,-5.6,y+2.1);bench(g,1,y+2.1);lampp(g,-7.5,y+.3);lampp(g,6,y+.3)
    g.prop('tree2',-13,y+4,0,.3,1.05);g.prop('tree',-13.3,9,0,2,1.2);g.prop('tree2',13.2,y+3.4,0,2.2,1.05);g.prop('tree',13.3,9,0,1,1.1);g.prop('tree',7.6,y+2.2,0,4,.6)
    for i,x in enumerate((-9,-8,-6.8,2.5,3.6,8.8)): g.prop('shrub',x,cy-D/2-1.2,0,i,1.1)
    g.prop('car',-7,-11.2,-.14,pi/2,1);g.prop('car',4.6,-11.2,-.14,-pi/2,1);return g,dict(R=17,H=27,cam=(-25,-41,8),at=(0,2,11.5),lens=31,walls=['white','concrete','ochre'])
def apt16():
    g=G(16);W,D,F,fh=17,15,16,3.1;y=plot(g,32,28);cy=3.4;Ht=F*fh+4.2
    ws=four(g,W,D,F*fh,'WALL',0,cy,4.2);f,r,b,l=ws;po=four(g,W-.8,D-.8,4.2,'stone',0,cy)
    for w in po:
        for i in range(int((w.W-1)//3)): w.win(.8+i*3.1,.25,2.8,3.4,'frame_d',2,False)
        w.done(depth=.16)
    g.box(0,cy,4.0,W+1.6,D+1.6,.3,'frame_d')
    for k in range(F):
        v=k*fh
        for w,n in((f,W),(b,W),(r,D),(l,D)):
            st=(k//2)%2
            w.win(.5,v+.45,2.2,2.3,'frame_d',2,False);w.win(n-2.7,v+.45,2.2,2.3,'frame_d',2,False)
            m=n/2;w.win(m-3.9,v+.08,3.4,2.72,'frame_d',3,False);w.win(m+.5,v+.08,3.4,2.72,'frame_d',3,False);balcony(w,m-4.3+(.5 if st else 0),v,8.1,1.35,'rail')
            w.b(0,n,v-.06,v+.06,-.04,0,'frame_d') if k else None
            if (k*3+int(n))%5==0: w.b(m-.35,m+.35,v+.1,v+2.7,-.05,0,'walnut')
            else: w.b(m-.35,m+.35,v+.1,v+2.7,-.05,0,'seam')
    for w in ws: w.done(depth=.16)
    flatroof(g,W,D,Ht,'WALL',0,cy,1.1);g.box(0,cy,Ht,7,6,3.2,'seam');g.box(5,cy-3,Ht,2,2,1.2,'alu')
    g.box(0,y+1.2,-.02,9,7,.035,'paver');lampp(g,-7,y+.4);lampp(g,7,y+.4);bench(g,-9.5,y+2);bench(g,9.5,y+2)
    for i,(x,yy) in enumerate(((-13,y+4),(-13.2,9),(13,y+4),(13.2,9))): g.prop('tree2' if i%2 else 'tree',x,yy,0,i*1.7,1.15)
    for i in range(6): g.prop('shrub',-13+i*1.1+(15 if i>2 else 0)+(0 if i<3 else 6),y+1,0,i,1)
    g.prop('car',5,-12.2,-.14,pi/2,1);return g,dict(R=18,H=54,cam=(-37,-58,9),at=(0,3,24),lens=27,walls=['white','concrete'])
def gable(g,W,D,z,h,m,cy=0,ov=.55,wall='WALL',t=.14):
    for s in(-1,1):
        a=math.atan2(h,D/2);L=(D/2+ov)/math.cos(a);ex=ov*math.tan(a);y0=cy+s*(D/2+ov);A=[(-W/2-ov,y0,z-ex),(W/2+ov,y0,z-ex),(W/2+ov,cy,z+h),(-W/2-ov,cy,z+h)]
        uv=[(0,0),(W+2*ov,0),(W+2*ov,L),(0,L)];up=[(p[0],p[1],p[2]+t) for p in A]
        if s<0: g.face(up,m,uv);g.face(A[::-1],'oak',uv[::-1])
        else: g.face(up[::-1],m,uv[::-1]);g.face(A,'oak',uv)
        g.box(0,y0-s*.0,z-ex-.02,W+2*ov,.04,t+.05,'frame_w');g.cyl(-W/2-ov,y0+s*.09,z-ex+.03,.075,.075,W+2*ov,'frame_w',10,'x')
    for x in(-W/2-ov,W/2+ov):
        for s in(-1,1): 
            q=[(x,cy+s*(D/2+ov),z-ex),(x,cy,z+h),(x,cy,z+h+t+.02),(x,cy+s*(D/2+ov),z-ex+t+.02)];g.face(q,'frame_w');g.face(q[::-1],'frame_w')
    for x,s in((-W/2,-1),(W/2,1)):
        q=[(x,cy-D/2,z),(x,cy+D/2,z),(x,cy,z+h)];uv=[(cy-D/2,z),(cy+D/2,z),(cy,z+h)];g.face(q if s>0 else q[::-1],wall,uv if s>0 else uv[::-1])
    g.cyl(-W/2-ov,cy,z+h+t-.02,.1,.1,W+2*ov,m,10,'x')
def fence(g,x0,x1,y,gate=None):
    n=int((x1-x0)/2.4)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n
        if gate and gate[0]-.2<x<gate[1]+.2: continue
        g.box(x,y,0,.38,.38,1.75,'brick');g.box(x,y,1.75,.46,.46,.07,'concrete')
        if i<n and not(gate and gate[0]-2.3<x<gate[1]):
            m=x+(x1-x0)/n/2;w=(x1-x0)/n-.38;g.box(m,y,0,w,.22,.45,'brick')
            for j in range(5): g.box(m,y,.55+j*.22,w,.03,.17,'walnut')
def house1():
    g=G(21);y=plot(g,26,24);W,D,H=12,8.5,3.3;cy=3.2;ws=four(g,W,D,H+.45,'WALL',0,cy);f,r,b,l=ws
    f.win(1,1.15,1.9,1.55,'frame_w',2,tr=.7);f.win(3.6,1.15,1.3,1.55,'frame_w',1);f.door(5.6,1.15,2.3,'dwood',v=.45);f.win(7.7,1.15,1.3,1.55,'frame_w',1);f.win(9.4,1.15,1.7,1.55,'frame_w',2,tr=.7)
    for w in(r,l): w.win(1.6,1.15,1.6,1.5);w.win(5,1.15,1.6,1.5)
    for u in(1.2,4.8,8.8): b.win(u,1.15,1.6,1.5)
    for w in ws: w.done(depth=.18);w.b(-.08,w.W+.08,0,.45,-.08,0,'stone')
    gable(g,W,D,H+.45,3.0,'clay',cy);g.box(2.8,cy+1.2,H+1.4,.75,.75,3.1,'brick');g.box(2.8,cy+1.2,H+4.5,.95,.95,.12,'concrete')
    px=.2;yy=cy-D/2;g.box(px,yy-1.25,0,3.6,2.5,.45,'stone');[g.box(px,yy-2.65-i*.3,0,2,.3,.32-i*.14,'stone') for i in range(2)]
    for x in(px-1.6,px+1.6): g.box(x,yy-2.3,.45,.16,.16,2.45,'walnut')
    g.box(px,yy-2.3,2.9,3.6,.16,.2,'walnut')
    a=[(px-2.1,yy-2.8,2.95),(px+2.1,yy-2.8,2.95),(px+2.1,yy+.0,3.75),(px-2.1,yy+.0,3.75)];g.face([(p[0],p[1],p[2]+.12) for p in a],'clay',[(0,0),(4.2,0),(4.2,2.9),(0,2.9)]);g.face(a[::-1],'oak');g.box(px,yy-2.8,2.93,4.2,.05,.2,'frame_w')
    g.box(px,y+1.5,-.02,1.6,5,.035,'paver');g.box(8.6,y+4.5,-.02,3.8,9,.035,'paver');fence(g,-12.6,12.6,y+.5,(6.6,10.6));fence
    g.prop('car',8.6,y+5.2,.02,pi,1);g.prop('tree',-9.6,y+3.6,0,1,.95);g.prop('tree2',-10,9,0,2,.95);g.prop('tree',10.5,9.8,0,3,1)
    for i,x in enumerate((-5.6,-4.4,-3.2,3.2,4.4)): g.prop('shrub',x,yy-.9,0,i,.85)
    bench(g,-4.5,y+1.8);return g,dict(R=14,H=8,cam=(-12.5,-21,7.4),at=(0,1.2,2.2),lens=32,walls=['brick','white','sand'])
def house2():
    g=G(22);y=plot(g,26,24);cy=3.4;W,D=11,8.5;ws=four(g,W,D,6.6,'WALL',-.5,cy);f,r,b,l=ws
    f.win(.7,.15,4.6,2.6,'frame_d',3,False);f.door(6.6,1.2,2.5,'walnut',v=.1);f.win(8.4,.9,1.9,1.7,'frame_d',2,False);f.win(.7,3.6,2.6,2.3,'frame_d',2,False);f.win(4.3,4,1.5,1.6,'frame_d',1,False);f.win(7.2,3.6,3.1,2.3,'frame_d',2,False)
    for w in(r,l): w.win(1,.9,1.8,1.7,'frame_d',2,False);w.win(5.4,3.9,1.8,1.7,'frame_d',2,False);w.win(1.2,3.9,1.2,1.7,'frame_d',1,False)
    for u in(1,4.6,8.2): b.win(u,.9,1.8,1.7,'frame_d');b.win(u,3.9,1.8,1.7,'frame_d')
    for w in ws: w.done(depth=.2)
    f.b(5.95,8.15,0,3.1,-.04,0,'walnut');f.op=[];balcony(f,6.6,3.3,4.2,1.5,'rail');f.b(5.8,11,3.1,3.32,-1.9,0,'frame_d');flatroof(g,W,D,6.6,'WALL',-.5,cy,.45)
    gx=8;ga=four(g,5,7,3.1,'stone',gx-.0,cy-.2);ga[0].hole(.6,0,3.8,2.5);ga[0].b(.6,4.4,0,2.5,.12,.16,'walnut');[ga[0].b(.6,4.4,.5*i-.012,.5*i+.012,.105,.12,'frame_d') for i in range(1,5)];ga[1].win(2.4,1.4,2,.8,'frame_d',2,False)
    for w in ga: w.done(depth=.18)
    flatroof(g,5,7,3.1,'stone',gx,cy-.2,.3);g.box(8,y+2.6,-.02,5,6.5,.035,'paver');g.box(1.6,y+2,-.02,2.2,6,.035,'stone');g.box(-3.4,cy-D/2-1.7,0,6.2,3.4,.14,'oak')
    g.prop('car',8,y+2.9,.02,pi,1);g.prop('chair',-4.4,cy-D/2-1.6,.14,.5,1);g.prop('chair',-2.6,cy-D/2-1.8,.14,-.5,1);g.cyl(-3.5,cy-D/2-2.2,.14,.35,.35,.45,'walnut',24)
    g.prop('tree2',-10.6,y+3.4,0,1,.95);g.prop('tree',-10.8,9.4,0,2,1.05);g.prop('tree2',11,10.4,0,3,1);[g.prop('shrub',-12+i*1.15,y+.8,0,i,1.05) for i in range(11)];lampp(g,4.2,y+.5)
    return g,dict(R=14,H=7,cam=(-13,-21,4.2),at=(.6,1.2,2.9),lens=31,walls=['white','sand','concrete'])
def garage():
    g=G(31);y=plot(g,17,17);cy=2.4;W,D,H=7.6,6.6,3;ws=four(g,W,D,H,'WALL',0,cy);f,r,b,l=ws
    for u,op in((.55,0),(4.05,1)):
        f.hole(u,0,3,2.45);
        if op:
            for i in range(3): f.b(u,u+3,2.45-.22*(i+1),2.45-.22*i-.012,.1,.14,'metal')
        else:
            for i in range(11): f.b(u,u+3,.222*i,.222*(i+1)-.012,.1,.14,'metal')
            f.b(u+1.35,u+1.65,.7,.76,.06,.1,'chrome')
        f.b(u-.06,u+3.06,2.45,2.52,-.03,.12,'frame_d')
    r.win(2.4,1.6,1.5,.7,'frame_d',2);l.win(2.4,1.6,1.5,.7,'frame_d',2)
    for w in ws: w.done('paint' if w is f else None,depth=.25);w.b(-.06,w.W+.06,0,.3,-.06,0,'concrete') if w is not f else None
    g.box(1.75,cy,0,3.4,D-.5,.03,'floorc');g.face([(.1,cy+D/2-.3,0),(3.5,cy+D/2-.3,0),(3.5,cy+D/2-.3,3),(.1,cy+D/2-.3,3)],'paint');g.face([(.05,cy-D/2+.3,0),(.05,cy+D/2-.3,0),(.05,cy+D/2-.3,3),(.05,cy-D/2+.3,3)],'paint');g.face([(3.5,cy+D/2-.3,0),(3.5,cy-D/2+.3,0),(3.5,cy-D/2+.3,3),(3.5,cy+D/2-.3,3)],'paint');g.box(1.8,cy,2.9,.16,2.4,.06,'lamp')
    g.box(0,cy,H,W+.7,D+.7,.16,'seam');g.box(0,cy-D/2-.36,H-.08,W+.8,.05,.32,'frame_d');[g.cyl(x,cy-D/2-.1,0,.045,.045,H,'alu',8) for x in(-3.75,3.75)]
    g.box(0,y+2,-.02,8,5.2,.03,'asphalt');g.box(-.05,cy-D/2-.02,2.62,.5,.12,.1,'lamp');[g.cyl(-5,cy-2+0*i,.02+i*.23,.34,.34,.22,'rubber',22) for i in range(4)]
    g.prop('car',1.8,cy+.1,.03,pi,1);g.prop('tree',-6.6,6,0,1,.85);g.prop('tree2',6.7,6.6,0,2,.8);[g.prop('shrub',5.2,cy-2+i*1.2,0,i,.8) for i in range(4)];return g,dict(R=9.5,H=3.4,cam=(-7.2,-13.2,2.9),at=(.2,.6,1.45),lens=33,walls=['brick','concrete','white'])
def office():
    g=G(41);y=plot(g,32,28);cy=3.4;W,D,F,fh=18,14,10,3.6;Ht=F*fh+4.6;ws=four(g,W,D,Ht,'cwall',0,cy);f,r,b,l=ws
    for w in ws:
        n=int(w.W//1.5);s=w.W/n
        for k in range(F+1):
            v=4.6+(k-1)*fh if k else 0;h=fh if k else 4.6
            for i in range(n):
                q=g.r.random();w.q(i*s,i*s+s,v+(.85 if k else 0),v+h,-.0 if q>.3 else -.004,'cwall') if 1 else 0
                if k and q<.34: c=g.r.choice([0,1,2,4,7]);cx,c2=(c%4)/4,1-(c//4+1)/2;w.q(i*s+.03,i*s+s-.03,v+.88,v+h-.05,-.01,'pane',[(cx+.01,c2+.01),(cx+.24,c2+.01),(cx+.24,c2+.49),(cx+.01,c2+.49)])
            if k: w.b(0,w.W,v-.02,v+.86,-.035,0,'WALL')
            w.b(0,w.W,v+h-.05,v+h+.03,-.1,0,'alu')
        for i in range(n+1): x=min(w.W-.06,i*s);w.b(x,x+.06,0,Ht,-.16,0,'alu')
    f.b(6.6,11.4,0,3.3,-.2,-.16,'frame_d');f.q(6.9,11.1,.05,3.1,-.21,'pane',[(.27,.02),(.48,.02),(.48,.4),(.27,.4)]);[f.b(u,u+.07,0,3.1,-.24,-.2,'alu') for u in(6.9,8.3,9.65,11.05)]
    f.b(5.4,12.6,3.5,3.75,-3,0,'frame_d');[f.b(u,u+.2,0,3.5,-2.8,-2.6,'alu') for u in(5.7,12.1)];f.b(5.8,12.2,3.35,3.42,-2.6,-.4,'lamp')
    flatroof(g,W,D,Ht,'frame_d',0,cy,1.2);g.box(-2,cy+1,Ht,8,5,2.6,'metal');[g.box(5+i*1.6,cy-2,Ht,1.2,1.2,1.1,'alu') for i in range(2)];g.cyl(-4,cy+1,Ht+2.6,.06,.03,7,'alu',8)
    g.box(0,y+2.0,-.02,30,4.4,.035,'stone');[lampp(g,x,y+.5) for x in(-11,11)];[ (g.rbox(x,y+1.4,0,3,1,.55,'concrete',.05),[g.prop('shrub',x-.9+j*.9,y+1.4,.45,j,.8) for j in range(3)]) for x in(-8,8)]
    [g.prop('tree2' if i%2 else 'tree',x,yy,0,i,1.1) for i,(x,yy) in enumerate(((-13,3),(-13,10),(13,3),(13,10)))];g.prop('car',-5,-12.2,-.14,pi/2,1);return g,dict(R=18,H=41,cam=(-31,-47,7),at=(0,2,17),lens=27,walls=['seam','lacq'])
def shop():
    g=G(51);y=plot(g,20,18);cy=2.6;W,D,H=11,7.5,4.2;ws=four(g,W,D,H,'WALL',0,cy);f,r,b,l=ws
    f.hole(.5,.35,4,2.7);f.hole(6.5,.35,4,2.7);f.door(4.75,1.5,2.75,glass=True,v=.05)
    for u in(.5,6.5):
        for a,c,d,e in((u,u+4,.35,.42),(u,u+4,2.98,3.05),(u,u+.07,.35,3.05),(u+3.93,u+4,.35,3.05),(u+1.97,u+2.03,.35,3.05)): f.b(a,c,d,e,.1,.2,'frame_d')
    r.win(2.4,1.3,2.4,1.3,'frame_d',2);l.win(2.4,1.3,2.4,1.3,'frame_d',2)
    for w in ws: w.done('paint' if w is f else None,.22)
    g.box(0,cy,0,W-.5,D-.5,.06,'tile')
    for p,q in(((-W/2+.3,cy+D/2-1.4),(W/2-.3,cy+D/2-1.4)),): g.face([(p[0],p[1],0),(q[0],q[1],0),(q[0],q[1],3.4),(p[0],p[1],3.4)],'paint_o')
    for i in range(4): # витрина и полки
        x=-4+i*2.65
        for k in range(5): g.box(x,cy+D/2-1.65,.3+k*.52,2,.4,.03,'oak');[g.box(x-.85+j*.24,cy+D/2-1.65,.33+k*.52,.17,.2,.2+.12*g.r.random(),g.r.choice(['kraft','lacq_g','sign','lacq','sign_v','red'])) for j in range(8)]
    g.rbox(2.6,cy-.3,.06,2.6,.7,1,'walnut',.03);g.box(2.6,cy-.3,1.06,2.7,.8,.05,'marble');[g.box(x,cy-1+j*2,3.3,1.4,.16,.05,'lamp') for x in(-3.4,0,3.4) for j in range(2)];g.face([(-W/2+.2,cy-D/2+.2,3.42),(-W/2+.2,cy+D/2-.2,3.42),(W/2-.2,cy+D/2-.2,3.42),(W/2-.2,cy-D/2+.2,3.42)],'paint')
    for u in(.35,6.35): # маркизы
        for i in range(12): a=[f.p(u+i*.36,3.55,0),f.p(u+i*.36,3.0,-1.3),f.p(u+(i+1)*.36,3.0,-1.3),f.p(u+(i+1)*.36,3.55,0)];m='linen' if i%2 else 'fab_violet';g.face(a,m,[(0,0),(0,1.4),(.36,1.4),(.36,0)]);g.face(a[::-1],m);f.b(u+i*.36,u+(i+1)*.36,2.82,3.0,-1.31,-1.3,m)
    f.b(3.6,7.4,3.45,4.05,-.12,0,'frame_d');f.b(3.75,7.25,3.6,3.9,-.14,-.12,'sign');flatroof(g,W,D,H,'WALL',0,cy,.55);f.b(-.08,W+.08,H-.02,H+.12,-.12,0,'concrete');g.box(3,cy+1,H,1.4,1.2,.9,'alu');g.box(0,y+1.2,-.02,20,3,.035,'stone')
    for x in(-6.8,6.6): g.rbox(x,y+1.4,0,1,.9,.6,'concrete',.05);g.prop('shrub',x,y+1.4,.5,x,.95)
    bench(g,-3,y+.9);lampp(g,8.6,y+.6);g.prop('tree',-8.4,6,0,1,.9);g.prop('tree2',8.5,6.6,0,2,.85);g.prop('car',7.6,-7.2,-.14,pi/2,1);return g,dict(R=11.5,H=5,cam=(-8.2,-15.6,2.7),at=(.1,.4,2.05),lens=31,walls=['brick','white','sand'])
def warehouse():
    g=G(61);y=plot(g,34,26);cy=3;W,D,H=24,13,6.5;ws=four(g,W,D,H,'WALL',0,cy);f,r,b,l=ws
    for i in range(4):
        u=1.6+i*5.8;f.hole(u,1.1,3.6,3.7);o=i==1
        for k in range(2 if o else 9): f.b(u,u+3.6,4.8-.41*(k+1),4.8-.41*k-.02,.1,.15,'lacq' if i%2 else 'metal')
        f.b(u-.35,u,1.0,5.0,-.35,0,'rubber');f.b(u+3.6,u+3.95,1.0,5.0,-.35,0,'rubber');f.b(u-.35,u+3.95,4.8,5.15,-.35,0,'rubber');[f.b(a,a+.25,.45,1.0,-.2,0,'rubber') for a in(u+.2,u+3.1)];f.b(u-.6,u+4.2,5.35,5.45,-1.2,0,'frame_d')
        if o: g.face([f.p(u,1.1,3),f.p(u+3.6,1.1,3),f.p(u+3.6,4.8,3),f.p(u,4.8,3)],'black');g.face([f.p(u,1.1,.2),f.p(u+3.6,1.1,.2),f.p(u+3.6,1.1,3),f.p(u,1.1,3)],'floorc');[g.box(*(f.p(u+.7+j*1.05,1.1,1.1+.5*(j%2))),.9,.9,.8+.35*(j%2),'kraft') for j in range(3)]
    f.door(22.6,1,2.2,v=.05)
    for w in(r,l): w.win(1.2,4.6,10.6,.9,'frame_d',7,False)
    b.win(2,4.6,20,.9,'frame_d',12,False)
    for w in ws: w.done(depth=.2);w.b(-.05,w.W+.05,0,.9,-.05,0,'concrete');w.b(-.05,w.W+.05,H-.5,H+.02,-.06,0,'sign_v')
    gable(g,W,D,H,1.5,'seam',cy,.25);[g.cyl(-8+i*5.4,cy+1,H+1.1,.4,.4,.9,'alu',16) for i in range(4)];f.b(9.2,14.8,5.55,6.35,-.12,-.06,'lacq')
    g.box(0,y+1.8,-.02,33,5.6,.035,'asphalt');[g.box(-9.4+i*5.8-2.4,y+2.2,.016,.12,4.4,.004,'sign') for i in range(5)]
    x=6.55;z=0;t=y+1.2 # фургон
    g.rbox(x,t+1.1,.95,2.35,5.2,2.45,'lacq',.05);g.box(x,t+1,.6,1,6.4,.3,'frame_d');g.rbox(x,t-2.55,.55,2.2,1.75,2.1,'sign_v',.22,4);g.box(x,t-3.4,1.6,1.95,.1,.75,'screen');[g.box(x+s*1.1,t-2.75,1.65,.02,.9,.6,'screen') for s in(-1,1)];[g.cyl(x+s*1.08-.14,t+a,.46,.46,.46,.28,'rubber',22,'x') for s in(-.92,.92) for a in(-2.4,1.6,2.8)];[g.cyl(x+s*1.12-.15,t+a,.46,.24,.24,.3,'alu',16,'x') for s in(-.92,.92) for a in(-2.4,1.6,2.8)];[g.box(x+s*.8,t-3.44,.85,.3,.06,.2,'lamp') for s in(-1,1)]
    for i in range(6): g.box(-13.6+(i%3)*1.1,y+4.2,.15+(i//3)*.95,1,1,.85,'kraft');g.box(-13.6+(i%3)*1.1,y+4.2,0,1,1,.13,'oak')
    g.prop('tree',-15,10,0,1,1);g.prop('tree2',15.3,10,0,2,1);g.prop('car',-1,-11.2,-.14,pi/2,1);return g,dict(R=18,H=8,cam=(-16,-27,5.2),at=(.5,0,2.8),lens=30,walls=['metal','white'])
def building():
    g=G(71);y=plot(g,34,27);cy=3.4;W,D,F,fh=26,12,4,3.7;H=F*fh+1;ws=four(g,W,D,H,'WALL',0,cy);f,r,b,l=ws
    for k in range(F):
        v=1+k*fh+.75
        for i in range(10):
            u=.75+i*2.5
            if 4<=i<=5 and k==0: continue
            f.win(u,v,1.35,2.15,'frame_w',2,tr=.7);f.b(u-.14,u+1.49,v+2.15,v+2.33,-.1,0,'lacq');f.b(u-.12,u,v-.05,v+2.15,-.05,0,'lacq');f.b(u+1.35,u+1.47,v-.05,v+2.15,-.05,0,'lacq');b.win(u,v,1.35,2.15,'frame_w',2,tr=.7)
        for w in(r,l): [w.win(1.6+j*3.6,v,1.35,2.15,'frame_w',2,tr=.7) for j in range(3)]
    f.door(11.4,3.2,3.1,glass=True,v=1.0)
    for w in ws:
        w.done(depth=.22);w.b(-.12,w.W+.12,0,1,-.12,0,'stone');w.b(-.1,w.W+.1,1+fh-.15,1+fh+.1,-.14,0,'lacq');w.b(-.35,w.W+.35,H-.1,H+.2,-.4,0,'lacq');w.b(-.2,w.W+.2,H-.45,H-.1,-.18,0,'lacq')
    x0=0;yy=cy-D/2;g.box(0,yy-2,0,9.4,4,1,'stone');[g.box(0,yy-4.15-i*.32,0,8.4,.32,.84-i*.16,'stone') for i in range(5)]
    for x in(-3.9,-1.35,1.35,3.9): g.cyl(x,yy-3.3,1.25,.34,.29,6.2,'lacq',24);g.box(x,yy-3.3,1,.95,.95,.26,'lacq');g.box(x,yy-3.3,7.45,.9,.9,.25,'lacq')
    g.box(0,yy-1.9,7.7,9.8,3.9,.9,'WALL');g.box(0,yy-1.95,8.55,10.3,4.3,.22,'lacq')
    q=[(-5.1,yy-4.05,8.77),(5.1,yy-4.05,8.77),(0,yy-4.05,10.6)];g.face(q,'WALL');[g.face(a,'seam') for a in([(-5.15,yy-4.1,8.77),(0,yy-4.1,10.65),(0,yy,10.65),(-5.15,yy,8.77)][::-1],[(5.15,yy-4.1,8.77),(0,yy-4.1,10.65),(0,yy,10.65),(5.15,yy,8.77)])]
    flatroof(g,W,D,H,'WALL',0,cy,.5);g.box(0,y+1.0,-.02,5,4.5,.035,'paver');[lampp(g,x,y+.4) for x in(-6.5,6.5)];[bench(g,x,y+1.8) for x in(-9.5,9.5)]
    [g.prop('tree2' if i%2 else 'tree',x,q,0,i,.95) for i,(x,q) in enumerate(((-14.8,y+3),(-15.2,9),(14.8,y+3),(15.2,9)))];[g.prop('shrub',s*(6.6+i*1.25),yy-1.2,0,i,1) for s in(-1,1) for i in range(5)];g.prop('car',9,-11.6,-.14,pi/2,1);return g,dict(R=19,H=17,cam=(-18,-33,6),at=(.2,1,6.3),lens=28,walls=['ochre','white','sand'])
EXT=dict(apt5=apt5,apt9=apt9,apt16=apt16,house1=house1,house2=house2,garage=garage,office=office,shop=shop,warehouse=warehouse,building=building)
