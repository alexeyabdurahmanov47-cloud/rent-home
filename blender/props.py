# реквизит: дерево, куст, машина, диван, кресло, растение
import sys; sys.path.insert(0,'/home/claude/t/b')
from kit import *
RAW='/home/claude/t/ext/raw/'
def leafmat():
    m=bpy.data.materials.new('leaf');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(TEX+'leaf.png',check_existing=True);nt.links.new(t.outputs[0],b.inputs['Base Color']);nt.links.new(t.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.7
    try: b.inputs['Transmission Weight'].default_value=0
    except: pass
    return m
def tree(name,H=7,R=2.6,cards=330,seed=3,shrub=False):
    r=random.Random(seed);bm=bmesh.new();uv=bm.loops.layers.uv.new('UV');bk=[];C=V((0,0,H*.66 if not shrub else H*.45))
    def tube(a,b,r1,r2,n=7):
        d=(b-a);q=d.to_track_quat('Z','Y');L=d.length;ring=[]
        for p,rr in((a,r1),(b,r2)): ring.append([bm.verts.new(p+q@V((rr*math.cos(2*math.pi*i/n),rr*math.sin(2*math.pi*i/n),0))) for i in range(n)])
        for i in range(n):
            f=bm.faces.new((ring[0][i],ring[0][(i+1)%n],ring[1][(i+1)%n],ring[1][i]));f.smooth=True;f.material_index=0
            for l,(x,y) in zip(f.loops,((i/n,a.z*.4),((i+1)/n,a.z*.4),((i+1)/n,a.z*.4+L*.4),(i/n,a.z*.4+L*.4))): l[uv].uv=(x,y)
    ends=[]
    if not shrub:
        p=V((0,0,0));pr=.035*H/1.6
        for i in range(4): q=p+V((r.uniform(-.12,.12),r.uniform(-.12,.12),H*.13));tube(p,q,pr,pr*.86);p=q;pr*=.86
        def br(p,d,L,rr,dep):
            q=p+d*L;tube(p,q,rr,rr*.6);ends.append(q)
            if dep:
                for _ in range(3): br(q,(d+V((r.uniform(-.8,.8),r.uniform(-.8,.8),r.uniform(-.15,.6)))).normalized(),L*.68,rr*.58,dep-1)
        for k in range(5): a=k*1.26+r.random();br(p,V((math.cos(a)*.75,math.sin(a)*.75,.8)).normalized(),H*.17,pr*.62,2)
        br(p,V((.05,0,1)),H*.2,pr*.7,2)
    for i in range(cards):
        z=1-2*r.random();a=r.random()*6.283;rad=(.55+.45*r.random()**.5);d=V((math.sqrt(1-z*z)*math.cos(a),math.sqrt(1-z*z)*math.sin(a),z));lump=1+.16*math.sin(3*a+seed)+.12*math.sin(5*z+a);c=C+V((d.x*R*rad*lump,d.y*R*rad*lump,d.z*(H*.33 if not shrub else H*.45)*rad));s=(R*.42 if not shrub else R*.55)*r.uniform(.75,1.25);ro=Euler((r.uniform(-.7,.7)+math.pi/2*(1-abs(z)*.6),r.uniform(-.6,.6),a+math.pi/2+r.uniform(-.7,.7))).to_matrix()
        k=r.random()<.5;U=(.03,.47,1-.95,1-.59) if k else (.08,.41,1-.5,1-.04)
        vs=[bm.verts.new(c+ro@V((x*s,(y-.35)*s*(.8 if k else 1.1),0))) for x,y in((-.5,0),(.5,0),(.5,1),(-.5,1))];f=bm.faces.new(vs);f.material_index=1
        for l,t in zip(f.loops,((U[0],U[2]),(U[1],U[2]),(U[1],U[3]),(U[0],U[3]))): l[uv].uv=t
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();b=bpy.data.materials.get('bark')
    if not b: MT['bark']=('bark',None,1,.95,0,1);b=mat('bark')
    me.materials.append(b);me.materials.append(bpy.data.materials.get('leaf') or leafmat())
    # нормали кроны — от центра: мягкий свет, как у настоящей листвы
    ns=[]
    for p in me.polygons:
        for li in p.loop_indices: co=me.vertices[me.loops[li].vertex_index].co;ns.append(((co-C).normalized()+V((0,0,.25))).normalized() if p.material_index==1 else me.vertices[me.loops[li].vertex_index].normal)
    me.normals_split_custom_set(ns);o=bpy.data.objects.new(name,me);return o
def glb(name,file,size,dec=1.,rot=0,keep=None):
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=RAW+file);new=[o for o in bpy.data.objects if o not in before];ms=[o for o in new if o.type=='MESH' and (keep is None or keep(o))]
    bpy.context.view_layer.update();deps=[]
    for o in ms:
        m=o.matrix_world.copy();o.data=o.data.copy();o.parent=None;o.matrix_world=m
        if o.data.shape_keys: o.shape_key_clear()
        if len(o.data.uv_layers)>1:
            pass
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0];bpy.ops.object.join();o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if dec<1: d=o.modifiers.new('d','DECIMATE');d.ratio=dec;bpy.ops.object.modifier_apply(modifier='d')
    co=np.array([v.co for v in o.data.vertices]);lo,hi=co.min(0),co.max(0);k=size/max(hi[0]-lo[0],hi[1]-lo[1]) if size>0 else -size/(hi[2]-lo[2]);c=(lo+hi)/2;M=Matrix.Rotation(rot,4,'Z')@Matrix.Scale(k,4)@Matrix.Translation((-c[0],-c[1],-lo[2]));o.data.transform(M);o.name=name;o.data.name=name
    for x in new:
        try:
            if x!=o: bpy.data.objects.remove(x)
        except ReferenceError: pass
    for c in list(o.users_collection): c.objects.unlink(o)
    print(name,len(o.data.polygons),[m.name for m in o.data.materials]);return o
def make():
    bpy.ops.wm.read_factory_settings(use_empty=True);P={}
    P['tree']=tree('tree');P['tree2']=tree('tree2',9,2.5,340,8);P['shrub']=tree('shrub',1.1,.75,90,5,True)
    P['sofa']=glb('sofa','GlamVelvetSofa.glb',2.1);P['chair']=glb('chair','SheenChair.glb',-.86,.16);P['plant']=glb('plant','DiffuseTransmissionPlant.glb',-1.05,.2);P['car']=glb('car','CarConcept.glb',4.6,.07)
    for o in P.values(): o.use_fake_user=True
    for i in bpy.data.images:
        if i.size[0]>768 and 'leaf' not in i.name and 'bark' not in i.name: i.scale(768 if i.size[0]>768 else i.size[0],768)
    bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=OUT+'../props.blend')
if __name__=='__main__': make()
