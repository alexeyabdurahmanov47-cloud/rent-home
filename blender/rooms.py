from kit import *
pi=math.pi
class L:
    def __init__(s,g,x,y,rz=0,z=0): s.g,s.x,s.y,s.r,s.z=g,x,y,rz,z
    def _(s,x,y): c,n=math.cos(s.r),math.sin(s.r);return s.x+x*c-y*n,s.y+x*n+y*c
    def box(s,x,y,z,w,d,h,m): a,b=s._(x,y);s.g.box(a,b,s.z+z,w,d,h,m,s.r)
    def rbox(s,x,y,z,w,d,h,m,r=.03,seg=2,puff=0,rx=0,rz=0): a,b=s._(x,y);s.g.rbox(a,b,s.z+z,w,d,h,m,r,seg,s.r+rz,rx,puff)
    def cyl(s,x,y,z,r1,r2,h,m,n=20): a,b=s._(x,y);s.g.cyl(a,b,s.z+z,r1,r2,h,m,n)
    def prop(s,n,x,y,z=0,rz=0,k=1): a,b=s._(x,y);s.g.prop(n,a,b,s.z+z,s.r+rz,k)
# мебель: спинкой к стене (+y), лицом к -y
def bed(g,x,y,rz=0,w=1.6,c='fab_violet',nt=True):
    k=L(g,x,y,rz);k.rbox(0,-1.05,.08,w+.12,2.1,.24,'walnut',.02);[k.box(a,b,0,.07,.07,.1,'black') for a in(-w/2+.1,w/2-.1) for b in(-1.95,-.15)];k.rbox(0,-1.05,.3,w,2.02,.24,'linen',.07,3,.015);k.rbox(0,.0,.05,w+.2,.12,1.05,'fab_grey',.04,3)
    k.rbox(0,-1.42,.42,w+.12,1.36,.2,c,.09,4,.035);k.rbox(0,-.8,.5,w+.1,.34,.15,'linen',.06,3,.01)
    for a in((-w/4,w/4) if w>1.3 else (0,)): k.rbox(a,-.33,.52,.66 if w>1.3 else .7,.42,.17,'linen',.07,4,.05)
    if w>1.3: [k.rbox(a,-.6,.6,.42,.14,.34,'fab_must',.05,3,0,-.35) for a in(-.28,.28)]
    if nt:
        for a in((-w/2-.38,w/2+.38) if w>1.3 else (w/2+.36,)): k.rbox(a,-.24,.1,.44,.4,.4,'oak',.015);k.box(a,-.445,.28,.4,.01,.012,'black');k.cyl(a,-.24,.5,.07,.07,.02,'black');k.cyl(a,-.24,.52,.012,.012,.22,'chrome',8);k.cyl(a,-.24,.7,.13,.09,.19,'lamp',24)
def rug(g,x,y,w,d,c='carpet',rz=0): g.rbox(x,y,.002,w,d,.018,c,.006,1,rz)
def tv(g,x,y,rz=0,W=1.9):
    k=L(g,x,y,rz);k.rbox(0,-.22,.12,W,.4,.38,'oak',.012);[k.box(a,-.425,.14,.006,.01,.34,'black') for a in(-W/6,W/6)];k.box(0,-.22,0,W-.3,.3,.12,'black');k.rbox(0,-.05,.85,1.35,.05,.78,'black',.01);k.box(0,-.078,.87,1.31,.004,.74,'screen');k.cyl(W/2-.2,-.22,.5,.06,.08,.22,'ceramic',16);[k.box(-W/2+.2+i*.045,-.2,.5,.035,.17,.2+.03*(i%3),['kraft','lacq_g','sign','sign_v'][i%4]) for i in range(5)]
def table(g,x,y,r=.55,h=.74,n=4,a0=.4,m='walnut'):
    g.cyl(x,y,h-.035,r,r,.035,m,40);g.cyl(x,y,0,.26,.05,.05,'black',24);g.cyl(x,y,.04,.035,.035,h-.07,'black',12);g.cyl(x+.08,y,h,.045,.07,.2,'ceramic',16)
    for i in range(n): a=a0+2*pi*i/n;g.prop('chair',x+math.cos(a)*(r+.32),y+math.sin(a)*(r+.32),0,a-pi/2,1)
def coffee(g,x,y): g.cyl(x,y,.34,.42,.42,.03,'marble',40);g.cyl(x,y,0,.03,.03,.34,'black',10);g.cyl(x,y,0,.24,.24,.015,'black',24);g.cyl(x+.12,y+.05,.37,.05,.06,.08,'ceramic',16);g.box(x-.14,y-.06,.37,.2,.27,.03,'sign_v',.3)
def desk(g,x,y,rz=0,w=1.3,mon=True):
    k=L(g,x,y,rz);k.rbox(0,-.33,.72,w,.62,.035,'oak',.008);[k.box(a,b,0,.04,.04,.72,'black') for a in(-w/2+.05,w/2-.05) for b in(-.6,-.06)]
    if mon: k.rbox(0,-.16,.9,.62,.025,.37,'black',.008);k.box(0,-.174,.915,.59,.002,.34,'screen');k.cyl(0,-.14,.755,.015,.015,.2,'alu',10);k.cyl(0,-.16,.755,.11,.11,.012,'alu',20);k.box(0,-.45,.756,.42,.13,.015,'lacq');k.cyl(w/2-.15,-.2,.755,.04,.035,.09,'fab_violet' if 0 else 'ceramic',14)
    k.rbox(0,-.98,.44,.48,.48,.09,'fab_grey',.035,3,.01);k.rbox(0,-1.24,.56,.46,.07,.5,'fab_grey',.03,3,0,.1);k.cyl(0,-.98,.1,.03,.03,.34,'alu',10);[k.box(math.cos(i*1.257)*.15,-.98+math.sin(i*1.257)*.15,.05,.3 if abs(math.cos(i*1.257))>.7 else .05,.05 if abs(math.cos(i*1.257))>.7 else .3,.03,'black') for i in range(5)]
def wardrobe(g,x,y,rz=0,w=1.8,m='lacq'):
    k=L(g,x,y,rz);k.box(0,-.31,0,w,.6,.08,'black');k.rbox(0,-.31,.08,w,.6,2.2,m,.008);n=max(2,round(w/.6))
    for i in range(1,n): k.box(-w/2+w*i/n,-.612,.1,.006,.006,2.16,'black')
    for i in range(n): k.box(-w/2+w*(i+.5)/n+(.2 if i%2==0 else -.2),-.63,.95,.012,.02,.35,'black')
def shelf(g,x,y,rz=0,w=1.2,h=1.9,dense=.85,m='oak'):
    k=L(g,x,y,rz);n=int(h/.36);[k.box(a,-.15,0,.025,.3,h,m) for a in(-w/2,w/2)];r=g.r
    for i in range(n+1):
        z=.05+i*(h-.08)/n;k.box(0,-.15,z,w,.3,.024,m)
        if i<n:
            a=-w/2+.06
            while a<w/2-.1:
                q=r.random()
                if q<dense*.7: t=r.uniform(.022,.05);k.box(a+t/2,-.14,z+.024,t,.2,r.uniform(.18,.28),r.choice(['kraft','lacq_g','sign','sign_v','lacq','red','walnut','black']));a+=t+.003
                elif q<dense*.76: k.cyl(a+.07,-.15,z+.024,.05,.07,.16,'ceramic',16);a+=.2
                else: a+=.12
def kitchen(g,x,y,rz=0,W=2.7,m='lacq_g',fr=True,up=True):
    k=L(g,x,y,rz);n=round(W/.6);s=W/n;k.box(0,-.33,0,W,.5,.1,'black');k.box(0,-.3,.1,W,.56,.76,m)
    for i in range(n):
        a=-W/2+s*(i+.5)
        if i==n//2: k.rbox(a,-.595,.14,s-.02,.02,.6,'black',.006);k.box(a,-.61,.68,s-.12,.02,.015,'chrome');k.box(a,-.607,.2,s-.14,.004,.4,'screen')
        else: k.rbox(a,-.595,.12,s-.008,.02,.72,m,.004,1);k.box(a,-.607,.79,s-.1,.012,.012,'alu')
    k.rbox(0,-.31,.86,W+.02,.64,.035,'marble',.006,1);k.box(-W/2+s*(n//2+.5),-.31,.896,.56,.48,.006,'screen');k.box(-W/2+s*.95,-.31,.885,.5,.38,.012,'black');k.cyl(-W/2+s*.95,-.08,.895,.014,.014,.28,'chrome',12);k.box(-W/2+s*.95,-.17,1.165,.022,.2,.02,'chrome');k.box(0,-.008,.895,W,.012,.56,'tile')
    if up: 
        for i in range(n):
            a=-W/2+s*(i+.5)
            if i==n//2: k.box(a,-.22,1.6,s-.04,.42,.06,'alu');k.box(a,-.14,1.66,.25,.24,.75,'alu')
            else: k.box(a,-.17,1.46,s,.32,.72,m);k.rbox(a,-.34,1.465,s-.008,.018,.71,m,.004,1)
        k.box(0,-.2,1.448,W-.1,.03,.012,'lamp')
    if fr: k.rbox(W/2+.36,-.34,.02,.66,.66,1.9,'alu',.02,2);k.box(W/2+.36,-.672,.72,.655,.004,.008,'black');k.box(W/2+.12,-.69,.9,.018,.03,.6,'chrome');k.box(W/2+.12,-.69,.35,.018,.03,.3,'chrome')
    k.rbox(W/2-.25,-.3,.895,.2,.28,.16,'kraft',.03) ;k.cyl(-W/2+.2,-.2,.895,.05,.05,.2,'ceramic',16)
def bath(g,x0,x1,y0,y1):
    w=x1-x0;g.rbox(x0+w/2,y1-.42,0,w-.06,.76,.56,'ceramic',.06,4);g.rbox(x0+w/2,y1-.42,.45,w-.26,.58,.115,'pane' if 0 else 'tile',.04,3);g.cyl(x0+.12,y1-.42,.9,.02,.02,1.1,'chrome',10);g.cyl(x0+.24,y1-.42,1.98,.12,.12,.02,'chrome',24);g.box(x0+.18,y1-.42,1.99,.14,.02,.02,'chrome')
    X=x1-.24;g.rbox(X,y0+.55,0,.36,.52,.4,'ceramic',.1,4);g.rbox(X-.0,y0+.55,.4,.38,.5,.04,'lacq',.015);g.rbox(x1-.1,y0+.55,.4,.16,.4,.42,'ceramic',.04)
    g.rbox(x0+.27,y0+.75,.45,.5,.8,.32,'oak',.01);g.rbox(x0+.27,y0+.75,.77,.52,.82,.1,'ceramic',.03,3);g.cyl(x0+.1,y0+.75,.87,.015,.015,.2,'chrome',10);g.box(x0+.17,y0+.75,1.06,.16,.02,.018,'chrome');g.box(x0+.03,y0+.75,1.15,.02,.7,.9,'chrome');g.box(x0+.035,y0+.75,2.1,.05,.6,.05,'lamp')
def curtain(w,u,v,W,h,c='linen',s='',side=2):
    g=w.g;n=30
    for a0,a1 in(((u-.35,u+.28),(u+W-.28,u+W+.35)) if side==2 else ((u-.35,u+.4),)):
        for i in range(n):
            f=lambda t:(a0+(a1-a0)*t,-.10-.045*math.sin(t*2*pi*6));(p,d),(q,e)=f(i/n),f((i+1)/n);T=w.t;P=[w.p(p,v,T-d),w.p(q,v,T-e),w.p(q,v+h,T-e),w.p(p,v+h,T-d)];uv=[(p,v),(q,v),(q,v+h),(p,v+h)];g.face(P,c+s,uv,True);g.face(P[::-1],c+s,uv[::-1],True)
    z=v+h;a,b=w.p(u-.45,z,w.t+.1),w.p(u+W+.45,z,w.t+.1);g.box((a[0]+b[0])/2,(a[1]+b[1])/2,z,abs(b[0]-a[0])+.02,abs(b[1]-a[1])+.02,.02,'black'+s)
class Shell:
    """коробка комнаты: стены видны только изнутри, метка @N/@S/@E/@W скрывает ближнюю к камере"""
    def __init__(s,g,W,D,H,floor,wall='paint',acc={}):
        s.g,s.W,s.D,s.H=g,W,D,H;t=.28;g.box(0,0,-.25,W+2*t,D+2*t,.25,'concrete',skip='t');g.face([(-W/2,-D/2,0),(W/2,-D/2,0),(W/2,D/2,0),(-W/2,D/2,0)],floor)
        T=t;s.w={};S={'S':((-W/2-T,-D/2-T,0),0,W+2*T),'E':((W/2+T,-D/2-T,0),pi/2,D+2*T),'N':((W/2+T,D/2+T,0),pi,W+2*T),'W':((-W/2-T,D/2+T,0),-pi/2,D+2*T)}
        for k,(o,a,l) in S.items(): s.w[k]=Wall(g,o,a,l,H,acc.get(k,wall)+'@'+k,T)
    def win(s,k,u,v,w,h,fr='frame_w',div=2,cur=None,rad=True):
        if k=='N': u=s.W-u-w
        W=s.w[k];o=u+W.t;x=W;x.hole(o,v,w,h);sf='@'+k;W.win(o,v,w,h,fr+sf,div,False,False,.1,0,True)
        g=s.g;a,b=W.p(o-.06,v-.03,W.t-.14),W.p(o+w+.06,v-.03,W.t+.14);g.box((a[0]+b[0])/2,(a[1]+b[1])/2,v-.03,max(.28,abs(a[0]-b[0])),max(.28,abs(a[1]-b[1])),.03,'lacq'+sf)
        if not hasattr(g,'V'): g.V=[]
        q=W.p(o+w/2,v+h/2,.02);g.V.append([k,round(q[0],3),round(q[2],3),round(-q[1],3),round(w,3),round(h,3)])
        if rad and v>.5: [W.b(o+w/2-.6+i*.1,o+w/2-.6+i*.1+.085,.12,.62,W.t+.03,W.t+.11,'lacq'+sf) for i in range(12)]
        if cur: curtain(W,o,.04,w,s.H-.22,cur,sf)
    def door(s,k,u,w=.95,h=2.1,m='walnut'): W=s.w[k];o=u+W.t;sf='@'+k;W.b(o,o+w,0,h,W.t-.02,W.t+.02,m+sf);[W.b(a,b,0,h+.07,W.t,W.t+.035,'lacq'+sf) for a,b in((o-.08,o),(o+w,o+w+.08))];W.b(o-.08,o+w+.08,h,h+.08,W.t,W.t+.035,'lacq'+sf);W.b(o+w-.16,o+w-.06,1.0,1.03,W.t+.02,W.t+.07,'chrome'+sf)
    def art(s,k,u,v,w,h,m):
        if k=='N': u=s.W-u-w
        W=s.w[k];o=u+W.t;sf='@'+k;W.b(o,o+w,v,v+h,W.t,W.t+.03,'black'+sf);W.b(o+.03,o+w-.03,v+.03,v+h-.03,W.t+.03,W.t+.033,'lacq'+sf);W.b(o+w*.22,o+w*.78,v+h*.22,v+h*.78,W.t+.033,W.t+.035,m+sf)
    def done(s,base='lacq'):
        for k,W in s.w.items():
            f=W.g.f;n0=len(f);inner=W.m;W.m='concrete@X';W.done(inner,.2);W.m=inner
            W.b(W.t,W.W-W.t,0,.09,W.t,W.t+.015,base+'@'+k)
        # крыша комнаты и наружные грани не экспортируются (@X)
        g=s.g;q=[(-s.W/2-.3,-s.D/2-.3,s.H),(s.W/2+.3,-s.D/2-.3,s.H),(s.W/2+.3,s.D/2+.3,s.H),(-s.W/2-.3,s.D/2+.3,s.H)];g.face(q[::-1],'paint@X')
    def part(s,x0,y0,x1,y1,m='paint',m2=None,doors=()):
        """перегородка с проёмами"""
        g=s.g;h=s.H;t=.1;vert=abs(x1-x0)<.01;Ln=abs(y1-y0) if vert else abs(x1-x0);cuts=[0];[cuts.extend((d,d+.9)) for d in doors];cuts.append(Ln)
        for i in range(0,len(cuts),2):
            a,b=cuts[i],cuts[i+1]
            if b-a<.02: continue
            c=(a+b)/2;(g.box(x0,y0+c,0,t,b-a,h,m) if vert else g.box(x0+c,y0,0,b-a,t,h,m))
        for d in doors: c=d+.45;(g.box(x0,y0+c,2.1,t,.9,h-2.1,m),[g.box(x0,y0+d+e,0,t+.03,.05,2.14,'lacq') for e in(.0,.9)]) if vert else (g.box(x0+c,y0,2.1,.9,t,h-2.1,m),[g.box(x0+d+e,y0,0,.05,t+.03,2.14,'lacq') for e in(0,.9)])
        (g.box(x0,(y0+y1)/2,h,t+.004,Ln,.012,'black') if vert else g.box((x0+x1)/2,y0,h,Ln,t+.004,.012,'black'))
def ceil(g,x,y,H,k='disc'):
    if k=='disc': g.cyl(x,y,H-.07,.2,.2,.05,'lamp@X',28)
    elif k=='pend': g.cyl(x,y,1.62,.2,.07,.2,'black@X',28,cap=False);g.cyl(x,y,1.6,.05,.05,.06,'lamp@X',14);g.cyl(x,y,1.8,.006,.006,H-1.8,'black@X',6)
    else: g.box(x,y,H-.05,k[0],k[1],.03,'lamp@X')
H=2.75
def room():
    g=G(1);s=Shell(g,4.4,3.9,H,'oak',acc={'N':'paint_v'});s.win('N',1.5,.85,1.6,1.55,cur='linen');s.door('S',.4);s.done()
    bed(g,-1.32,1.93,0,1.2,'fab_violet',True);desk(g,1.35,1.93,0,1.25);wardrobe(g,2.17,-.8,-pi/2,1.7);shelf(g,-2.17,-.9,pi/2,1.0,1.8);rug(g,.0,-.25,2.0,1.5,'carpet');g.prop('plant',.35,1.55,0,.4,.8);s.art('W',.35,1.25,.55,.75,'sign');ceil(g,0,0,H);return g,dict(R=3.4,H=H,cam=(1.15,-1.85,1.5),at=(-.4,1.2,.95),lens=15.5,clip=.05,exp=1.15)
def dorm():
    g=G(2);s=Shell(g,5.2,4.4,H,'oak',acc={'N':'paint_g'});s.win('N',1.7,.85,1.8,1.6,cur='linen');s.door('S',2.1);s.done()
    bed(g,-1.95,2.18,0,1.0,'fab_green',False);bed(g,1.95,2.18,0,1.0,'fab_must',False);desk(g,-2.57,-.85,pi/2,1.2);desk(g,2.57,-.85,-pi/2,1.2);g.rbox(0,1.8,.02,.8,.45,.5,'oak',.01);g.cyl(0,1.8,.52,.12,.08,.2,'lamp',24);rug(g,0,-.1,1.9,1.8,'carpet_g');s.art('W',.5,1.4,.5,.65,'fab_green');s.art('E',3.2,1.4,.5,.65,'sign');g.prop('plant',-.95,1.9,0,.4,.75);ceil(g,0,0,H);return g,dict(R=3.9,H=H,cam=(0,-2.1,1.55),at=(0,1.6,.95),lens=15,clip=.05,exp=1.15)
def int1():
    g=G(3);s=Shell(g,7,5.4,H,'oak',acc={'W':'paint_g'});s.win('N',1.9,.5,2.3,1.95,cur='linen');s.door('S',2.6)
    s.part(1.5,-2.7,1.5,-.75,'paint');s.part(1.5,-.75,3.5,-.75,'paint',doors=(.9,));s.done();g.box(2.5,-1.72,.0,1.95,1.9,.006,'tile');bath(g,1.55,3.5,-2.7,-.82)
    bed(g,-3.47,.95,pi/2,1.5,'fab_green');g.prop('sofa',-1.15,-2.1,0,pi,.92);coffee(g,-1.15,-1.0);tv(g,.1,2.68,0,1.5) if 0 else None;rug(g,-1.3,-1.1,2.6,1.9);kitchen(g,1.95,2.68,0,2.4,'lacq_g',True);table(g,.55,.85,.42,n=2,a0=0);wardrobe(g,-2.75,-2.68,pi,1.4);g.prop('plant',-3.05,2.3,0,.3,1);s.art('W',2.9,1.35,.6,.8,'sign');ceil(g,-1.2,.2,H);ceil(g,1.6,1.2,H,(1.2,.1));ceil(g,2.5,-1.7,H);return g,dict(R=5,H=H,cam=(1.35,-.55,1.55),at=(-2.4,.9,.95),lens=15.5,clip=.05,exp=1.25)
def int2():
    g=G(4);s=Shell(g,9.4,7,H,'oak',acc={'E':'paint_v'});s.win('N',.8,.45,2.6,2.0,cur='linen');s.win('N',6.3,.8,1.8,1.6,cur='fab_grey');s.win('W',.9,.9,1.5,1.5);s.door('S',4.1)
    s.part(1.0,-.6,1.0,3.5);s.part(1.0,-.6,4.7,-.6,doors=(.25,));s.part(2.2,-3.5,2.2,-.6,doors=(1.7,));s.done();g.box(3.45,-2.05,0,2.4,2.8,.006,'tile');bath(g,2.26,4.7,-3.5,-.66)
    bed(g,4.67,1.7,-pi/2,1.6,'fab_violet');wardrobe(g,1.95,3.48,0,1.4) if 0 else wardrobe(g,2.3,-.54,pi,1.5) if 0 else None;wardrobe(g,1.06,2.3,pi/2,1.9);rug(g,2.9,1.6,1.8,2.3,'carpet_v')
    g.prop('sofa',-2.5,.2,0,pi,1);coffee(g,-2.5,1.35);tv(g,-2.5,3.48) if 0 else None;rug(g,-2.5,1.4,3,2.2);kitchen(g,-4.67,-1.6,pi/2,2.4,'lacq',True);table(g,-1.9,-2.0,.52,n=4);tv(g,.94,1.6,-pi/2,1.9);shelf(g,-.2,-3.47,pi,1.1,1.9);g.prop('plant',-4.2,3.0,0,.3,1.1);g.prop('plant',.5,3.05,0,1.3,.9);s.art('W',2.9,1.3,.7,.9,'sign_v')
    ceil(g,-2.5,1.4,H);ceil(g,-1.9,-2,H,'pend');ceil(g,2.9,1.6,H);ceil(g,3.4,-2,H);ceil(g,1.3,-2.2,H);return g,dict(R=6.4,H=H,cam=(.4,-.75,1.6),at=(-3.3,1.6,.9),lens=16,clip=.05,exp=1.6)
def int3():
    g=G(5);s=Shell(g,12,7.6,H,'oak',acc={'W':'paint_o'});s.win('N',.9,.35,2.9,2.1,cur='linen');s.win('N',5.6,.85,1.7,1.6,cur='linen');s.win('N',9.3,.85,1.7,1.6,cur='fab_grey');s.door('S',4.6)
    s.part(-1.2,.2,-1.2,3.8);s.part(2.5,.2,2.5,3.8);s.part(-1.2,.2,6,.2,doors=(1.3,5.2));s.part(3.4,-3.8,3.4,.2,doors=(1.9,));s.done();g.box(4.7,-1.8,0,2.55,3.9,.006,'tile');bath(g,3.46,6,-3.8,.14)
    bed(g,.65,3.77,0,1.6,'fab_green');wardrobe(g,-1.14,1.15,pi/2,1.5);rug(g,.7,1.9,2.5,1.6,'carpet');bed(g,3.35,3.77,0,1.1,'fab_must',False);desk(g,5.97,2.3,-pi/2,1.2);shelf(g,4.7,3.77,0,.8,1.8);rug(g,4.2,1.6,1.8,1.4,'carpet_g')
    g.prop('sofa',-3.9,.35,0,pi,1.05);coffee(g,-3.9,1.5);rug(g,-3.9,1.6,3.3,2.4,'carpet');tv(g,-1.26,2.1,-pi/2,2.0);kitchen(g,-5.97,-1.9,pi/2,3.0,'lacq_g',True);table(g,-2.7,-2.1,.6,n=4);wardrobe(g,1.9,-3.78,pi,2.2);g.prop('plant',-5.4,3.2,0,.3,1.15);g.prop('plant',-1.7,-.2,0,1.3,1);s.art('E',5.6,1.3,.7,.9,'sign_v')
    [ceil(g,*p,H) for p in((-3.9,1.6),(.6,1.9),(4.3,1.9),(4.7,-1.8),(1.2,-1.8))];ceil(g,-2.7,-2.1,H,'pend');return g,dict(R=8,H=H,cam=(-1.45,-.4,1.6),at=(-4.6,2.3,.9),lens=16,clip=.05,exp=1.7)
def igarage():
    g=G(6);s=Shell(g,4.6,6.6,2.9,'floorc','paint',{'N':'brick'});s.win('E',2.2,1.7,1.6,.7,'frame_d',2,rad=False);[s.w['S'].b(.28+.7,.28+3.9,.24*i,.24*(i+1)-.012,.24,.29,'metal@S') for i in range(10)];s.done('concrete')
    g.prop('car',-.35,-.5,0,pi,1);k=L(g,0,3.28);k.rbox(.2,-.35,.82,3.6,.65,.06,'oak',.01);[k.box(a,-.35,0,.07,.6,.82,'frame_d') for a in(-1.5,.2,1.9)];k.rbox(-1,-.35,.1,.9,.55,.7,'red',.02);[k.box(-1,-.635,.2+i*.2,.8,.02,.01,'chrome') for i in range(4)];k.box(.3,-.02,1.15,2.6,.02,1.0,'sign_v');[k.box(-.7+i*.28,-.05,1.3+.12*(i%3),.04,.03,.45,'chrome' if i%2 else 'black') for i in range(8)];[k.rbox(1.2+i*.32,-.35,.88,.28,.3,.22,['sign','red','black'][i],.02) for i in range(2)]
    [g.cyl(-1.9,2.1-.0,.02+i*.23,.33,.33,.22,'rubber',24) for i in range(4)];shelf(g,2.27,-1.6,-pi/2,1.8,2.0,.25,'alu');[g.rbox(2.08,-2.2+i*.55,.95,.36,.45,.3,'kraft',.01) for i in range(3)];ceil(g,-.9,0,2.9,(.14,3.4));ceil(g,1.1,0,2.9,(.14,3.4));return g,dict(R=4.6,H=2.9,cam=(-2.1,-3.1,1.75),at=(.7,.9,.7),lens=16,clip=.05,exp=1.1)
def ioffice():
    g=G(7);s=Shell(g,11,7.4,3.1,'carpet_g',acc={'W':'paint_v'});[s.win('N',.4+i*2.65,.25,2.4,2.6,'frame_d',2,rad=False) for i in range(4)];s.door('S',4.8,1.1,2.3)
    h=3.1;s.done('black');x=2.2 # переговорная за стеклом
    for a,b,vert in((x,(-3.7,3.7),1),):
        for i in range(6): yy=-3.7+7.4*i/5;g.box(x,yy,0,.05,.05,h,'frame_d')
        g.box(x,0,h-.05,.06,7.4,.06,'frame_d');g.box(x,0,0,.06,7.4,.05,'frame_d')
    g.rbox(3.85,.4,.72,1.2,3.4,.04,'walnut',.01);[g.box(3.85,y,0,.7,.08,.72,'black') for y in(-.8,1.6)];[g.prop('chair',3.85+a*1.0,y,0,pi/2 if a<0 else -pi/2,1) for a in(-1,1) for y in(-.8,.4,1.6)];g.rbox(5.44,.4,1.1,.05,1.7,.98,'black',.01);g.box(5.41,.4,1.13,.004,1.64,.92,'screen');rug(g,3.85,.4,2.6,4.6,'carpet_v')
    for i in range(3):
        for j in range(2): desk(g,-4.1+i*2.0,1.5-j*2.6+(.0),0 if j==0 else 0,1.5)
    shelf(g,-5.47,-2.4,pi/2,2.0,1.9);g.prop('sofa',-1.5,-3.1,0,pi,.9);g.prop('plant',-5,3.2,0,0,1.2);g.prop('plant',1.7,3.2,0,1,1.2);g.prop('plant',1.6,-3.2,0,2,1.1);[ceil(g,-4+i*2.6,j,h,(1.6,.12)) for i in range(4) for j in(-1.4,1.4)];return g,dict(R=7.4,H=3.1,cam=(1.9,-3.3,1.75),at=(-3,.9,.95),lens=16.5,clip=.05,exp=1.0)
def ishop():
    g=G(8);s=Shell(g,9.4,6.4,3.3,'tile',acc={'N':'paint_o','W':'brick'});h=3.3;s.win('S',.4,.4,3.4,2.4,'frame_d',2,rad=False);s.win('S',5.6,.4,3.4,2.4,'frame_d',2,rad=False);s.door('S',4.1,1.2,2.5,'black');s.done('black')
    [shelf(g,-3.6+i*1.75,3.18,0,1.65,2.3,.95) for i in range(5)];[shelf(g,4.67,1.2-i*1.7,-pi/2,1.6,2.0,.95) for i in range(2)]
    g.rbox(-3.2,.4,0,.75,2.7,1,'walnut',.02);g.rbox(-3.2,.4,1,.85,2.8,.05,'marble',.008);g.rbox(-3.15,-.4,1.05,.3,.38,.28,'black',.03)
    for x in(-.6,1.8): g.rbox(x,-.2,0,1.5,.95,.72,'oak',.015);g.rbox(x,-.2,.72,1.6,1.05,.04,'walnut',.008);[g.rbox(x-.6+(i%5)*.3,-.5+(i//5)*.32,.76,.2,.2,.1+.1*g.r.random(),g.r.choice(['kraft','sign','sign_v','lacq_g','red','ceramic']),.012) for i in range(15)]
    g.prop('plant',-4.2,-2.6,0,0,1.1);g.prop('plant',4.2,-2.6,0,0,1.1);[ceil(g,x,0,h,(.1,4.6)) for x in(-3.2,-.6,1.8,4)];return g,dict(R=6,H=h,cam=(3.6,-2.6,1.75),at=(-1.4,.9,1),lens=16.5,clip=.05,exp=1.0)
def iwarehouse():
    g=G(9);h=5.2;s=Shell(g,16,11,h,'floorc','metal');[s.win('N',.6+i*3.9,3.7,3.2,.9,'frame_d',3,rad=False) for i in range(4)];[s.w['S'].b(.28+a,.28+a+3.4,.3*i,.3*(i+1)-.014,.24,.29,'lacq@S') for a in(1.4,11.2) for i in range(12)];s.done('concrete')
    def rack(x,y,n):
        for i in range(n+1): [g.box(x+i*2.5,y+d,0,.1,.1,4.2,'sign_v') for d in(-.5,.5)]
        for z in(.12,1.5,2.9):
            [g.box(x+n*1.25,y+d,z,n*2.5,.05,.13,'sign') for d in(-.5,.5)];g.box(x+n*1.25,y,z+.13,n*2.5,1,.03,'oak')
            for i in range(n):
                for j in range(2):
                    if g.r.random()<.86: q=g.r.uniform(.6,1.1);g.box(x+.65+i*2.5+j*1.15,y,z+.17,1.0,.95,.11,'oak');g.box(x+.65+i*2.5+j*1.15,y,z+.28,.98,.92,q,g.r.choice(['kraft','kraft','kraft','lacq','linen']))
    rack(-7,4.6,5);rack(-7,1.2,4);rack(-7,-.0,4);k=L(g,4.4,-1.4,.5)
    k.rbox(0,0,.25,1.15,1.9,.75,'sign',.08,3);k.rbox(0,.85,.4,1.1,.5,.85,'black',.1,3);[k.box(a,b,.9,.06,.06,1.25,'black') for a in(-.5,.5) for b in(-.65,.75)];k.box(0,.05,2.13,1.12,1.6,.06,'black');k.rbox(0,.2,.95,.5,.5,.12,'black',.04);k.rbox(0,.45,1.05,.48,.1,.5,'black',.04);[k.box(a,-1.05,.1,.1,.1,2.4,'frame_d') for a in(-.32,.32)];[k.box(a,-1.7,.1,.12,1.2,.05,'alu') for a in(-.28,.28)];[g.cyl(k._(a-.0,b)[0]-.1,k._(a,b)[1],.27,.27,.27,.22,'rubber',20,'x') for a in(-.55,.55) for b in(-.7,.7)]
    [g.box(5.6+(i%2)*1.15,2.6+(i//2%2)*1.1,.13+(i//4)*.9,1.05,1,.86,'kraft') for i in range(7)];[g.box(5.6+(i%2)*1.15,2.6+(i//2)*1.1,0,1.1,1.05,.13,'oak') for i in range(4)];g.box(1.8,-2.6,.002,.1,5,.003,'sign');g.box(-3,-2,.002,9.5,.1,.003,'sign');[ceil(g,x,y,h,(.3,2.2)) for x in(-5.4,-1.8,1.8,5.4) for y in(-2.6,2.6)];return g,dict(R=10.5,H=h,cam=(7,-4.9,2.3),at=(-2,1.2,1.5),lens=17,clip=.05,exp=1.3)
INT=dict(room=room,dorm=dorm,int1=int1,int2=int2,int3=int3,igarage=igarage,ioffice=ioffice,ishop=ishop,iwarehouse=iwarehouse)
