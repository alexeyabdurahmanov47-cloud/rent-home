# Фасады для города: 8 видов, плитка 12.8 × 12 м (4 окна × 4 этажа, нижний ряд — первый этаж). Цвет × затенение, нормали, маска стекла
import sys; sys.path.insert(0,'/home/claude/t/b')
from run import *
from models import ac,balcony
import OpenEXR,cv2
B,FH=3.2,3.0;W,H=4*B,4*FH;pi=math.pi
def wall(m,seed): g=G(seed);return g,Wall(g,(0,0,0),0,W,H,m,.3)
def shop(f,i,fr='frame_d',sg='sign_v'):
    f.hole(i*B+.2,.12,B-.4,2.35);f.b(i*B+.2,i*B+B-.2,.12,.2,.1,.2,fr)
    for x in(.2,B/2-.04,B-.28): f.b(i*B+x,i*B+x+.08,.12,2.47,.1,.2,fr)
    f.q(i*B+.28,i*B+B-.28,.2,2.4,.16,'cwall');f.b(i*B+.1,i*B+B-.1,2.5,2.92,-.14,0,sg)
def brick():
    g,f=wall('brick',3);f.b(0,W,0,.5,-.06,0,'concrete')
    for k in range(4):
        v=k*FH
        for i in range(4):
            u=i*B+.85
            if k==0 and i==1: f.door(u,1.5,2.3,'dwood',False,.02);f.b(u-.4,u+1.9,2.5,2.66,-1.3,0,'concrete')
            elif i==2 and k: f.hole(u,v+.12,1.5,2.25);f.win(u,v+.12,1.5,2.25,'frame_w',2,False,False);balcony(f,u-.4,v+.1,2.3,1.1,['bars','metal','lacq'][k-1],1.05,k==2)
            else: f.win(u,v+.95,1.5,1.5,'frame_w',2)
            if (i,k) in((0,1),(3,2),(3,0),(0,3)): ac(f,u+.3,v+.2)
    g.cyl(3.18,-.09,0,.055,.055,H,'alu',10,cap=False);return g,f
def panel():
    g,f=wall('concrete',5);f.b(0,W,0,.45,-.05,0,'stone')
    for k in range(4):
        v=k*FH
        for i in range(4):
            u=i*B+.75
            if k==0 and i==2: f.door(u,1.6,2.3,'metal',False,.02);f.b(u-.5,u+2.1,2.5,2.68,-1.4,0,'concrete')
            elif i in(0,1) and k: f.hole(i*B+.12,v+.1,B-.24,2.7);f.b(i*B+.12,i*B+B-.12,v+.1,v+1.12,-.35,-.22,['white','sand','metal'][(i+k)%3]);f.win(i*B+.12,v+1.12,B-.24,1.65,'frame_w',4,False,False,-.3);f.b(i*B+.12,i*B+B-.12,v+2.78,v+2.9,-.4,0,'concrete')
            else: f.win(u,v+.9,1.7,1.5,'frame_w',3)
            if (i,k) in((2,1),(3,2),(3,3)): ac(f,u+.4,v+.15)
        f.b(0,W,v-.025,v+.025,-.012,0,'frame_d')
    for i in range(5): f.b(max(0,i*B-.02),min(W,i*B+.02),0,H,-.012,0,'frame_d')
    return g,f
def classic(m,trim,seed,ar):
    g,f=wall(m,seed);f.b(0,W,0,.6,-.1,0,'stone')
    for k in range(4):
        v=k*FH
        for i in range(4):
            u=i*B+.9;hh=1.9 if k else 1.75
            if k==0 and i==(1 if ar else 3): f.door(u-.05,1.5,2.4,'dwood',False,.02);f.b(u-.35,u+1.75,2.45,2.65,-.35,0,trim)
            else:
                f.win(u,v+.7,1.4,hh,'frame_w',2,False,tr=.68);f.b(u-.16,u,v+.6,v+.7+hh+.1,-.07,0,trim);f.b(u+1.4,u+1.56,v+.6,v+.7+hh+.1,-.07,0,trim);f.b(u-.26,u+1.66,v+.7+hh,v+.7+hh+.18,-.16,0,trim);f.b(u-.2,u+1.6,v+.55,v+.7,-.13,0,trim)
                if k==2 and i in(1,2) and ar: balcony(f,u-.35,v+.35,2.1,.8,'bars',1.0)
        f.b(0,W,v+2.86,v+3.0,-.13 if k in(0,3) else -.06,0,trim)
    if ar:
        for i in range(4): f.b(i*B,i*B+.3,FH,H-.14,-.09,0,trim)
    return g,f
def modern():
    g,f=wall('white',9);
    for i in range(4): shop(f,i,'frame_d',['frame_d','sign_v','frame_d','sign'][i])
    for k in range(1,4):
        v=k*FH
        for i in range(4):
            if i%2==0: f.hole(i*B+.3,v+.15,B-.6,2.5);f.win(i*B+.3,v+.15,B-.6,2.5,'frame_d',3,False,False);balcony(f,i*B+.15,v+.12,B-.3,1.2,'rail',1.05)
            else: f.win(i*B+.5,v+.55,2.0,2.0,'frame_d',2,False);f.b(i*B+2.55,i*B+3.05,v+.1,v+2.9,-.05,0,'oak')
        f.b(0,W,v-.1,v+.06,-.1,0,'concrete')
    return g,f
def glass():
    g,f=wall('cwall',11)
    for k in range(4):
        v=k*FH;f.b(0,W,v,v+.62,-.03,0,'metal' if k else 'stone')
        for j in range(8): 
            if (j*5+k*3)%7==0: f.q(j*1.6+.05,j*1.6+1.55,v+.65,v+2.95,-.01,'pane',[(.02,.02),(.23,.02),(.23,.48),(.02,.48)])
        f.b(0,W,v+.6,v+.68,-.1,0,'alu');f.b(0,W,v+2.94,v+3.,-.1,0,'alu')
    for j in range(9): f.b(max(0,j*1.6-.04),min(W,j*1.6+.04),0,H,-.14,0,'alu')
    return g,f
def lattice(): # солнцезащитная решётка — ташкентский модернизм
    g,f=wall('sand',13)
    for i in range(4): shop(f,i,'alu',['concrete','concrete','sign_v','concrete'][i])
    for k in range(1,4):
        v=k*FH;f.hole(.3,v+.35,W-.6,2.3);f.q(.3,W-.3,v+.35,v+2.65,.5,'cwall')
        f.b(0,W,v-.05,v+.35,-.55,0,'white');n=16;a=(W-.6)/n
        for j in range(n+1): x=.3+j*a;f.b(x-.045,x+.045,v+.35,v+2.95,-.5,-.12,'white')
        for j in range(n):
            x=.3+j*a+a/2
            for q in range(3): 
                y=v+.35+.43+q*.87
                for s in range(8):
                    t=s*pi/4;r=.27;x0,y0,x1,y1=x+r*math.cos(t),y+r*1.2*math.sin(t),x+r*math.cos(t+pi/4),y+r*1.2*math.sin(t+pi/4);d=V((x1-x0,y1-y0)).normalized();p=(-d[1]*.045,d[0]*.045)
                    g.face([f.p(x0-p[0],y0-p[1],-.42),f.p(x1-p[0],y1-p[1],-.42),f.p(x1+p[0],y1+p[1],-.42),f.p(x0+p[0],y0+p[1],-.42)][::-1],'white')
                f.b(x-a/2,x+a/2,y+.40,y+.46,-.46,-.2,'white')
    return g,f
def small():
    g,f=wall('ochre',15);f.b(0,W,0,.45,-.08,0,'stone')
    for k in range(4):
        v=k*FH
        for i in(0,2,3): 
            u=i*B+.9
            if k==0 and i==2: f.door(u,1.2,2.15,'dwood',False,.1)
            else: f.win(u,v+.9,1.3,1.4,'frame_w' if i else 'dwood',2);f.b(u-.12,u,v+.85,v+2.35,-.05,0,'white');f.b(u+1.3,u+1.42,v+.85,v+2.35,-.05,0,'white');f.b(u-.2,u+1.5,v+2.3,v+2.45,-.08,0,'white')
        if k==1: ac(f,1*B+.9,v+1.6)
    return g,f
L=[brick,panel,lambda:classic('white','lacq',7,True),lambda:classic('ochre','white',8,False),modern,glass,lattice,small]
def passes(f,w,h,spp,nrm=True):
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.cycles.samples=spp;s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=2;s.cycles.transparent_max_bounces=24;s.render.film_transparent=True
    v=s.view_layers[0];v.use_pass_diffuse_color=True;v.use_pass_ambient_occlusion=True;v.use_pass_normal=nrm;v.use_pass_material_index=True;v.cycles.denoising_store_passes=False
    im=s.render.image_settings
    if hasattr(im,'media_type'): im.media_type='MULTI_LAYER_IMAGE'
    im.file_format='OPEN_EXR_MULTILAYER';im.color_depth='16';s.render.filepath=f;bpy.ops.render.render(write_still=True)
    F=OpenEXR.File(f,separate_channels=True);D={c:np.asarray(p.channels[c].pixels,np.float32) for p in F.parts for c in p.channels}
    return lambda n,k:np.stack([next(D[c] for c in D if (('.'+n+'.') in c or c.startswith(n+'.')) and c.endswith('.'+x)) for x in k],-1)
SR=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055)
if __name__=='__main__':
    n=512;col=np.zeros((2*n,4*n,3),np.uint8);aux=col.copy()
    for li,fn in enumerate(L):
        s=reset(None,1.0);s.world.light_settings.distance=1.6;g,f=fn();f.done(depth=.16);o=mesh(g,'f')
        for m in o.data.materials:
            b=m.node_tree.nodes['Principled BSDF'];b.inputs['Metallic'].default_value=0;m.pass_index=100 if m.name in('pane','cwall','screen') else 60 if m.name=='rail' else 0
        for i in(-1,0,1):
            for k in(-1,0,1):
                if i or k: q=bpy.data.objects.new('c',o.data);q.location=(i*W,0,k*H);s.collection.objects.link(q)
        c=camera((W/2,-30,H/2),(W/2,0,H/2),50);c.data.type='ORTHO';c.data.ortho_scale=W
        N=passes(f'/tmp/f{li}.exr',1024,960,40);C=N('Diffuse Color','RGB');A=N('Ambient Occlusion','RGB')[...,:1];Nn=N('Normal','XYZ');M=N('Material Index','X') if 0 else None
        try: M=N('Material Index','X')
        except StopIteration: M=N('IndexMA','X')
        R=lambda a:cv2.resize(a,(n,n),interpolation=cv2.INTER_AREA).reshape(n,n,-1)
        gl=R((M>50).astype(np.float32));A=cv2.GaussianBlur(A,(0,0),1.2).reshape(960,1024,1);lit=R(C*(.25+.75*A));nn=np.stack([Nn[...,0],Nn[...,2],-Nn[...,1]],-1);nn=R(nn);nn/=np.linalg.norm(nn,axis=-1,keepdims=True)+1e-6
        y,x=(li//4)*n,(li%4)*n;col[y:y+n,x:x+n]=np.clip(SR(lit)*255,0,255);aux[y:y+n,x:x+n]=np.clip(np.concatenate([nn[...,:2]*.5+.5,gl],-1)*255,0,255);print('F',li,flush=True)
    cv2.imwrite('/home/claude/t/b/city_f.png',col[...,::-1]);cv2.imwrite('/home/claude/t/b/city_n.png',aux[...,::-1])
