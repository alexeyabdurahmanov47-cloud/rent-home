import sys,time,os; sys.path.insert(0,'/home/claude/t/b')
from kit import *; import kit
import models
HD='/home/claude/t/ext/raw/'
def reset(hdr='kiara_1_dawn_1k',st=1.,rot=0.,sun=None):
    bpy.ops.wm.open_mainfile(filepath='/home/claude/t/b/props.blend');kit._m.clear();s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.render.threads_mode='AUTO'
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];e=nt.nodes.new('ShaderNodeTexEnvironment') if hdr else None
    if hdr: e.image=bpy.data.images.load(HD+hdr+'.hdr');m=nt.nodes.new('ShaderNodeMapping');m.inputs['Rotation'].default_value=(0,0,rot);t=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(t.outputs['Generated'],m.inputs[0]);nt.links.new(m.outputs[0],e.inputs[0]);nt.links.new(e.outputs[0],bg.inputs[0])
    bg.inputs[1].default_value=st
    if sun: l=bpy.data.lights.new('sun','SUN');l.energy=sun[0];l.angle=.012;l.color=sun[1];o=bpy.data.objects.new('sun',l);o.rotation_euler=sun[2];s.collection.objects.link(o)
    for m in bpy.data.materials:
        if m.name.startswith('fabric Mystere'): b=m.node_tree.nodes.get('Principled BSDF');[m.node_tree.links.remove(l) for l in list(b.inputs['Base Color'].links)];b.inputs['Base Color'].default_value=(.60,.33,.015,1)
        if m.name.startswith('Paint'): b=m.node_tree.nodes.get('Principled BSDF');[nt2.remove(l) for nt2 in [m.node_tree.links] for l in list(b.inputs['Base Color'].links)];b.inputs['Base Color'].default_value=(.55,.56,.57,1) if '1' in m.name else (.03,.03,.035,1);b.inputs['Metallic'].default_value=.6;b.inputs['Roughness'].default_value=.25
    return s
def place(g):
    out=[]
    for n,p,rz,k in g.P:
        o=bpy.data.objects.new('P_'+n,bpy.data.objects[n].data);o.location=p;o.rotation_euler=(0,0,rz);o.scale=(k,)*3;bpy.context.scene.collection.objects.link(o);out.append(o)
    return out
def camera(c,at,lens):
    cd=bpy.data.cameras.new('c');cd.lens=lens;o=bpy.data.objects.new('c',cd);o.location=c;o.rotation_euler=(V(at)-V(c)).to_track_quat('-Z','Y').to_euler();s=bpy.context.scene;s.collection.objects.link(o);s.camera=o;cd.clip_end=2000;return o
def render(f,w=768,h=640,spp=48,exp=0.):
    spp=min(spp,34)
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.cycles.samples=spp;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=6;s.cycles.transparent_max_bounces=24
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=exp;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=90;s.render.filepath=f;bpy.ops.render.render(write_still=True)
def setwall(o,w):
    for i,m in enumerate(o.data.materials):
        if m.name.startswith('WALL') or m.get('wall'): 
            q=mat(w).copy();q['wall']=1;q.name='WALL';o.data.materials[i]=q
kit.MT['WALL']=kit.MT['brick']
def context(R):
    """только для рендера: земля до горизонта и деревья вдали"""
    g=G(3);a=170;g.face([(-a,-a*.0-R*.0-13,-.2),(a,-13,-.2),(a,a,-.2),(-a,a,-.2)],'grass');g.face([(-a,-a,-.2),(a,-a,-.2),(a,-13,-.2),(-a,-13,-.2)],'asphalt')
    for i in range(46): x=-95+i*4.3+g.r.uniform(-1.5,1.5);g.prop('tree' if i%2 else 'tree2',x,g.r.uniform(34,48),-.2,i,g.r.uniform(1.1,1.7))
    o=mesh(g,'ctx');return [o]+place(g)
SUN=(3.6,(1,.9,.76),(math.radians(52),0,math.radians(-38)))
H0=os.environ.get('HDR','rooitou_park_1k')
def ext(name,do='rb',only=None,spp=48):
    s=reset(H0,1.0,math.radians(float(os.environ.get('ROT','20'))),SUN);g,i=models.EXT[name]();o=mesh(g,name);p=place(g);t=time.time()
    if 'r' in do:
        c=context(i['R']);camera(i['cam'],i['at'],i['lens'])
        for w in(only or i['walls']): setwall(o,w);render(f'{OUT}{name}_{w}.jpg',spp=spp,exp=.35);print('RENDER',name,w,round(time.time()-t),flush=True)
    return o,g,i
import rooms,oidn,cv2,struct
def bake(o,name,size,spp,go=True):
    spp=min(spp,28);s=bpy.context.scene;t=time.time();me=o.data;uv=me.uv_layers.new(name='LM');me.uv_layers.active=uv;uv.active_render=False;me.uv_layers['UV'].active_render=True
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0012,area_weight=0,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT');print('UV',round(time.time()-t),len(me.polygons),flush=True)
    if not go: return
    im=bpy.data.images.new('lm',size,size,float_buffer=True,is_data=True)
    for m in me.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;u=m.node_tree.nodes.new('ShaderNodeUVMap');u.uv_map='LM';m.node_tree.links.new(u.outputs[0],n.inputs[0]);[setattr(q,'select',False) for q in m.node_tree.nodes];n.select=True;m.node_tree.nodes.active=n
    s.cycles.samples=spp;s.cycles.use_adaptive_sampling=False;s.cycles.max_bounces=5;s.cycles.transparent_max_bounces=16;s.render.bake.margin=4;s.render.bake.use_pass_direct=True;s.render.bake.use_pass_indirect=True;s.render.bake.use_pass_color=False
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=4,use_clear=True)
    a=np.empty(size*size*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(size,size,4)[::-1];np.save(f'{OUT}{name}_lm.npy',a[...,:3]);print('BAKE',name,round(time.time()-t),float(np.percentile(a[...,:3],99.5)),flush=True)
def plain(o):
    for i,m in enumerate(o.data.materials): n=m.name;m.name='_'+n;q=bpy.data.materials.new(n);q.name=n;o.data.materials[i]=q
def export(o,g,name):
    plain(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.export_scene.gltf(filepath=f'{OUT}{name}.glb',use_selection=True,export_format='GLB',export_materials='EXPORT',export_yup=True,export_tangents=False,export_animations=False)
    return [[n,[round(p[0],3),round(p[2],3),round(-p[1],3)],round(rz,4),round(k,3)] for n,p,rz,k in g.P]
def inte(name,do='r',spp=48):
    s=reset(H0,1.6,math.radians(200),(5,(1,.9,.76),(math.radians(58),0,math.radians(155))));g,i=rooms.INT[name]();o=mesh(g,name,False);oX=mesh(g,name+'X',True);p=place(g);t=time.time()
    for m in oX.data.materials:
        if m.name.startswith('lamp@X'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=16
    if 'r' in do: c=camera(i['cam'],i['at'],i['lens']);c.data.clip_start=i['clip']/1.0;render(f'{OUT}{name}.jpg',spp=spp,exp=i['exp']);print('RENDER',name,round(time.time()-t),flush=True)
    return o,g,i
if __name__=='__main__' and sys.argv[1] in('bake','exp'):
    n=sys.argv[2];I=n in rooms.INT;o,g,i=(inte if I else ext)(n,'');bake(o,n,int(sys.argv[3]),int(sys.argv[4]),sys.argv[1]=='bake');J=json.load(open(f'{OUT}{n}.json')) if sys.argv[1]=='exp' else {};P=export(o,g,n);json.dump(dict(J,P=P,R=i['R'],H=i['H'],walls=i.get('walls'),I=I,V=getattr(g,'V',[])),open(f'{OUT}{n}.json','w'))
elif __name__=='__main__' and sys.argv[1] in rooms.INT: inte(sys.argv[1],'r',int(sys.argv[2]) if len(sys.argv)>2 else 32)
elif __name__=='__main__':
    a=sys.argv; ext(a[1],'r',[x for x in a[2:3] if x] or None,int(a[3]) if len(a)>3 else 24)
