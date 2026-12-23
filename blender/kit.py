import bpy, bmesh, math, json, random, numpy as np
from mathutils import Vector as V, Matrix, Euler
TEX='/home/claude/t/b/tex/'; OUT='/home/claude/t/b/out/'
# имя: текстура, нормаль, масштаб м, шероховатость, металл, оттенок
MT={'brick':('brick','brick',2.2,.92,0,1),'sand':('sand','brick',2.2,.92,0,1),'white':('white','plaster',3,.9,0,1),'ochre':('ochre','plaster',3,.9,0,1),'concrete':('concrete','concrete',3,.88,0,1),
'clay':('clay','clay',2,.85,0,'#cfc4bd'),'metal':('metal','metal',2,.45,.55,1),'seam':('seam','seam',2,.42,.6,1),'oak':('oak','oak',(2,1),.5,0,1),'walnut':('oak','oak',(2,1),.45,0,'#8a6248'),'dwood':('oak','oak',(2,1),.5,0,'#6e4a34'),
'grass':('grass','grass',3,1,0,1),'asphalt':('asphalt','asphalt',3,.93,0,1),'stone':('stone','stone',2.4,.9,0,1),'paver':('paver','paver',2.4,.88,0,1),'tile':('tile','tile',1.5,.25,0,1),'floorc':('concrete','concrete',5,.45,0,'#c9c7c2'),'marble':('marble',None,2,.12,0,1),
'fab_grey':('fabric','fabric',.45,.95,0,'#8b8a88'),'fab_violet':('fabric','fabric',.45,.95,0,'#6a4fae'),'fab_green':('fabric','fabric',.45,.95,0,'#3f7a5c'),'fab_must':('fabric','fabric',.45,.95,0,'#e0ae3a'),'linen':('fabric','fabric',.6,.95,0,'#ffffff'),
'carpet':('carpet','carpet',1.2,1,0,'#cfc6b8'),'carpet_v':('carpet','carpet',1.2,1,0,'#5a4a7c'),'carpet_g':('carpet','carpet',1.2,1,0,'#59605f'),'paint':(None,'plaster',4,.85,0,'#efece6'),'paint_g':(None,'plaster',4,.85,0,'#7f9a88'),'paint_o':(None,'plaster',4,.85,0,'#e8c67a'),'paint_v':(None,'plaster',4,.85,0,'#8e83ab'),
'frame_w':(None,None,1,.38,0,'#e9e8e4'),'frame_d':(None,None,1,.4,.2,'#26282a'),'alu':(None,None,1,.32,1,'#a9adb0'),'chrome':(None,None,1,.12,1,'#d5d8da'),'black':(None,None,1,.35,0,'#131416'),'rubber':(None,None,1,.8,0,'#1a1a1b'),'lacq':(None,None,1,.22,0,'#eeeeec'),'lacq_g':(None,None,1,.3,0,'#2f4a3f'),'screen':(None,None,1,.08,0,'#0a0c10'),'sign':(None,None,1,.4,0,'#e8b418'),'sign_v':(None,None,1,.4,0,'#5b34b5'),'kraft':('concrete',None,1,.9,0,'#d2a26a'),'red':(None,None,1,.35,.3,'#a3261f'),
'cwall':(None,None,1,.05,.35,'#25343d'),'rail':(None,None,1,.05,.2,'#4b5f66'),'pane':('panes',None,1,.06,0,1),'lamp':(None,None,1,.5,0,'#fff0d6'),'soil':('concrete','concrete',1.2,1,0,'#4a382b'),'ceramic':(None,None,1,.08,0,'#f3f3f0')}
lin=lambda c:tuple(((v/12.92) if v<=.04045 else ((v+.055)/1.055)**2.4) for v in (int(c[i:i+2],16)/255 for i in(1,3,5)))
_m={}
def mat(n):
    if n in _m: return _m[n]
    tx,nr,sc,ro,me,ti=MT[n.split('@')[0]];m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=ro;b.inputs['Metallic'].default_value=me
    sc=sc if isinstance(sc,tuple) else (sc,sc);uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='UV';mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/sc[0],1/sc[1],1);nt.links.new(uv.outputs[0],mp.inputs[0])
    c=(1,1,1) if ti==1 else lin(ti)
    if tx:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(TEX+tx+'.jpg',check_existing=True);nt.links.new(mp.outputs[0],t.inputs[0])
        if ti!=1:
            x=nt.nodes.new('ShaderNodeVectorMath');x.operation='MULTIPLY';x.inputs[1].default_value=c;nt.links.new(t.outputs[0],x.inputs[0]);nt.links.new(x.outputs[0],b.inputs['Base Color'])
        else: nt.links.new(t.outputs[0],b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(*c,1)
    if nr:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(TEX+nr+'_n.jpg',check_existing=True);t.image.colorspace_settings.name='Non-Color';nt.links.new(mp.outputs[0],t.inputs[0]);q=nt.nodes.new('ShaderNodeNormalMap');q.uv_map='UV';q.inputs[0].default_value=.35 if n.startswith('paint') else 1;nt.links.new(t.outputs[0],q.inputs[1]);nt.links.new(q.outputs[0],b.inputs['Normal'])
    if n.split('@')[0]=='lamp': b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=9
    _m[n]=m;return m
class G:
    def __init__(s,seed=1): s.v=[];s.f=[];s.u=[];s.mi=[];s.sm=[];s.P=[];s.r=random.Random(seed)
    def face(s,pts,m,uv=None,smooth=False):
        k=len(s.v);s.v+= [tuple(p) for p in pts];s.f.append(tuple(range(k,k+len(pts))))
        if uv is None:
            a,b,c=[V(p) for p in pts[:3]];n=(b-a).cross(c-a);ax=max(range(3),key=lambda i:abs(n[i]))
            uv=[((p[1],p[2]) if ax==0 else (p[0],p[2]) if ax==1 else (p[0],p[1])) for p in pts]
        s.u+=list(uv);s.mi.append(m);s.sm.append(smooth)
    def box(s,x,y,z,w,d,h,m,rz=0,skip=''):
        c,sn=math.cos(rz),math.sin(rz);R=lambda a,b,e:(x+a*c-b*sn,y+a*sn+b*c,z+e);W,D=w/2,d/2
        F={'b':[(-W,D,0),(W,D,0),(W,-D,0),(-W,-D,0)],'t':[(-W,-D,h),(W,-D,h),(W,D,h),(-W,D,h)],'f':[(-W,-D,0),(W,-D,0),(W,-D,h),(-W,-D,h)],'k':[(W,D,0),(-W,D,0),(-W,D,h),(W,D,h)],'l':[(-W,D,0),(-W,-D,0),(-W,-D,h),(-W,D,h)],'r':[(W,-D,0),(W,D,0),(W,D,h),(W,-D,h)]}
        for k,q in F.items():
            if k in skip: continue
            uv=[(p[0],p[1]) if k in'bt' else (p[0],p[2]) if k in'fk' else (p[1],p[2]) for p in q];s.face([R(*p) for p in q],m,uv)
    def rbox(s,x,y,z,w,d,h,m,r=.03,seg=2,rz=0,rx=0,puff=0): # скруглённый бокс
        bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts);r=min(r,.49*min(w,d,h));bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES')
        if puff:
            bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.25*min(w,d)],cuts=5,use_grid_fill=True)
            for v in bm.verts:
                if v.co.z>0: v.co.z+=puff*max(0,1-(2*v.co.x/w)**2)*max(0,1-(2*v.co.y/d)**2)
        M=Matrix.Translation((x,y,z+h/2))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')
        for f in bm.faces:
            n=f.normal;ax=max(range(3),key=lambda i:abs(n[i]));c=[v.co for v in f.verts];s.face([M@p for p in c],m,[((p[1],p[2]) if ax==0 else (p[0],p[2]) if ax==1 else (p[0],p[1])) for p in c],True)
        bm.free()
    def cyl(s,x,y,z,r1,r2,h,m,n=20,axis='z',cap=True):
        def T(a,b,c): return {'z':(x+a,y+b,z+c),'x':(x+c,y+a,z+b),'y':(x+a,y+c,z+b)}[axis]
        for i in range(n):
            a,b=2*math.pi*i/n,2*math.pi*(i+1)/n;q=[T(r1*math.cos(a),r1*math.sin(a),0),T(r1*math.cos(b),r1*math.sin(b),0),T(r2*math.cos(b),r2*math.sin(b),h),T(r2*math.cos(a),r2*math.sin(a),h)]
            if axis=='y': q=q[::-1]
            s.face(q,m,[(a*r1,0),(b*r1,0),(b*r1,h),(a*r1,h)] if axis!='y' else [(a*r1,h),(b*r1,h),(b*r1,0),(a*r1,0)],True)
        if cap:
            for hh,r,rev in((h,r2,0),(0,r1,1)):
                if r<1e-4: continue
                q=[T(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),hh) for i in range(n)]
                if rev!=(axis=='y'): q=q[::-1]
                s.face(q,m,[(p[0],p[1]) for p in q])
    def prop(s,name,x,y,z=0,rz=0,k=1): s.P.append((name,(x,y,z),rz,k))
class Wall:
    """Фасад: начало o, направление u (угол a), внешняя нормаль справа"""
    def __init__(s,g,o,a,W,H,mt,t=.3): s.g,s.o,s.W,s.H,s.m,s.t=g,V(o),W,H,mt,t;s.u=V((math.cos(a),math.sin(a),0));s.n=V((math.sin(a),-math.cos(a),0));s.op=[]
    def p(s,u,v,d=0): return s.o+s.u*u+V((0,0,v))-s.n*d
    def q(s,u0,u1,v0,v1,d,m,uv=None): s.g.face([s.p(u0,v0,d),s.p(u1,v0,d),s.p(u1,v1,d),s.p(u0,v1,d)],m,uv or [(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
    def b(s,u0,u1,v0,v1,d0,d1,m): # d0 ближе к улице
        P=s.p;s.q(u0,u1,v0,v1,d0,m);g=s.g
        g.face([P(u0,v1,d0),P(u1,v1,d0),P(u1,v1,d1),P(u0,v1,d1)],m,[(u0,d0),(u1,d0),(u1,d1),(u0,d1)]);g.face([P(u0,v0,d1),P(u1,v0,d1),P(u1,v0,d0),P(u0,v0,d0)],m,[(u0,d1),(u1,d1),(u1,d0),(u0,d0)])
        g.face([P(u0,v0,d1),P(u0,v0,d0),P(u0,v1,d0),P(u0,v1,d1)],m,[(d1,v0),(d0,v0),(d0,v1),(d1,v1)]);g.face([P(u1,v0,d0),P(u1,v0,d1),P(u1,v1,d1),P(u1,v1,d0)],m,[(d0,v0),(d1,v0),(d1,v1),(d0,v1)])
    def hole(s,u,v,w,h): s.op.append((u,v,w,h))
    def done(s,inner=None,depth=.2):
        us=sorted({0,s.W,*[o[0] for o in s.op],*[o[0]+o[2] for o in s.op]});vs=sorted({0,s.H,*[o[1] for o in s.op],*[o[1]+o[3] for o in s.op]})
        for a,b in zip(us,us[1:]):
            run=None
            for c,d in zip(vs,vs[1:]):
                mu,mv=(a+b)/2,(c+d)/2;hol=any(o[0]<mu<o[0]+o[2] and o[1]<mv<o[1]+o[3] for o in s.op)
                if hol:
                    if run: s._c(a,b,*run,inner);run=None
                else: run=(run[0],d) if run else (c,d)
            if run: s._c(a,b,*run,inner)
        D=s.t if inner else depth
        for u,v,w,h in s.op:
            P=s.p;m=inner or s.m;g=s.g
            g.face([P(u,v,0),P(u,v,D),P(u,v+h,D),P(u,v+h,0)][::-1],m,[(0,v),(D,v),(D,v+h),(0,v+h)][::-1]);g.face([P(u+w,v,0),P(u+w,v,D),P(u+w,v+h,D),P(u+w,v+h,0)],m,[(0,v),(D,v),(D,v+h),(0,v+h)])
            g.face([P(u,v+h,0),P(u+w,v+h,0),P(u+w,v+h,D),P(u,v+h,D)][::-1],m,[(u,0),(u+w,0),(u+w,D),(u,D)][::-1]);g.face([P(u,v,0),P(u+w,v,0),P(u+w,v,D),P(u,v,D)],m,[(u,0),(u+w,0),(u+w,D),(u,D)])
    def _c(s,a,b,c,d,inner):
        s.q(a,b,c,d,0,s.m)
        if inner: P=s.p;s.g.face([P(b,c,s.t),P(a,c,s.t),P(a,d,s.t),P(b,d,s.t)],inner,[(b,c),(a,c),(a,d),(b,d)])
    def win(s,u,v,w,h,fr='frame_w',div=2,sill=True,hole=True,d=.14,tr=0,clear=False,curt=None):
        if hole: s.hole(u,v,w,h)
        f=.055;s.b(u,u+w,v,v+f,d-.03,d+.05,fr);s.b(u,u+w,v+h-f,v+h,d-.03,d+.05,fr);s.b(u,u+f,v+f,v+h-f,d-.03,d+.05,fr);s.b(u+w-f,u+w,v+f,v+h-f,d-.03,d+.05,fr)
        for i in range(1,div): x=u+w*i/div;s.b(x-.035,x+.035,v+f,v+h-f,d-.035,d+.05,fr)
        if tr: s.b(u+f,u+w-f,v+h*tr-.03,v+h*tr+.03,d-.03,d+.05,fr)
        if not clear:
            k=s.g.r.choice([0,1,2,3,4,5,6,7,5,2,0,4]);cx,cy=(k%4)/4,1-(k//4+1)/2;e=.004;s.q(u+.02,u+w-.02,v+.02,v+h-.02,d+.03,'pane',[(cx+e,cy+e),(cx+.25-e,cy+e),(cx+.25-e,cy+.5-e),(cx+e,cy+.5-e)])
        if sill: s.b(u-.05,u+w+.05,v-.05,v,-.07,.1,'alu' if fr!='frame_d' else 'frame_d')
    def door(s,u,w,h,m='dwood',glass=False,v=0,hole=True):
        if hole: s.hole(u,v,w,h)
        d=.12;s.b(u,u+.07,v,v+h,d-.05,d+.06,'frame_d');s.b(u+w-.07,u+w,v,v+h,d-.05,d+.06,'frame_d');s.b(u,u+w,v+h-.07,v+h,d-.05,d+.06,'frame_d')
        if glass: s.q(u+.05,u+w-.05,v,v+h-.05,d+.02,'pane',[(.27,.02),(.48,.02),(.48,.48),(.27,.48)]);s.b(u+w/2-.04,u+w/2+.04,v,v+h,d-.03,d+.05,'frame_d');s.b(u+.07,u+w-.07,v,v+.18,d-.02,d+.04,'frame_d')
        else:
            s.b(u+.07,u+w-.07,v,v+h-.07,d,d+.05,m)
            for a,c in((.12,.45),(.52,.9)): s.b(u+.2,u+w-.2,v+h*a,v+h*c,d-.018,d,m)
        s.b(u+w-.2,u+w-.16,v+.95,v+1.2,d-.07,d-.02,'chrome')
def mesh(g,name,only=None):
    if only is not None:
        q=G();k=0
        for f,m,sm in zip(g.f,g.mi,g.sm):
            n=len(f)
            if m.endswith('@X')==only: q.face([g.v[i] for i in f],m,g.u[k:k+n],sm)
            k+=n
        g=q
    me=bpy.data.meshes.new(name);me.from_pydata(g.v,[],g.f);names=sorted(set(g.mi));ix={n:i for i,n in enumerate(names)}
    for n in names: me.materials.append(mat(n))
    me.polygons.foreach_set('material_index',[ix[n] for n in g.mi]);me.polygons.foreach_set('use_smooth',g.sm);uv=me.uv_layers.new(name='UV');uv.data.foreach_set('uv',np.array(g.u,dtype=np.float32).ravel());me.update()
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=[v for f in bm.faces if f.smooth for v in f.verts] and list({v for f in bm.faces if f.smooth for v in f.verts}),dist=1e-5);bm.to_mesh(me);bm.free();return o
