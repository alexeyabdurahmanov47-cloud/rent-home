# Деревья для города: 4 дерева × 4 угла высоты (6°, 32°, 58°, 88°); цвет × затенение + прозрачность
import sys; sys.path.insert(0,'/home/claude/t/b')
from facade import *
n=256;A4=np.zeros((4*n,4*n,4),np.uint8);AN=np.zeros((4*n,4*n,3),np.uint8)
V4=[('tree',0,1,1),('tree2',.7,1,1),('tree',2.4,.86,1.12),('tree2',3.4,.62,1.2)]
for j,(nm,rz,kx,kz) in enumerate(V4):
    s=reset(None,1.0);s.world.light_settings.distance=2.2;o=bpy.data.objects.new('t',bpy.data.objects[nm].data);s.collection.objects.link(o);H0_=bpy.data.objects[nm].dimensions.z;k=9.4/(H0_*kz);o.scale=(k*kx,k*kx,k*kz);o.rotation_euler=(0,0,rz)
    for i,e in enumerate((6,32,58,88)):
        a=math.radians(e);at=V((0,0,4.8));c=camera(at+V((0,-math.cos(a),math.sin(a)))*40,at,50);c.data.type='ORTHO';c.data.ortho_scale=10.4
        if e==88: c.rotation_euler=(math.radians(2),0,0)
        N=passes(f'/tmp/t.exr',512,512,36,False);C=N('Diffuse Color','RGB');O=N('Ambient Occlusion','RGB')[...,:1];al=N('Combined','A')
        w=np.clip(al,0,1);q=np.concatenate([C*(.3+.7*O/np.maximum(w,.05)),w],-1);q=cv2.resize(q,(n,n),interpolation=cv2.INTER_AREA);rgb=q[...,:3]/np.maximum(q[...,3:],.02)
        m=(q[...,3:]>.05).astype(np.float32);f=rgb*m;wt=m.copy()
        for r in(2,6,20): b=cv2.GaussianBlur(f,(0,0),r);bw=cv2.GaussianBlur(wt,(0,0),r).reshape(n,n,1);h=wt<.5;f=np.where(h&(bw>.004),b/np.maximum(bw,1e-4),f);wt=np.where(h&(bw>.004),1,wt).astype(np.float32)
        A4[i*n:i*n+n,j*n:j*n+n]=np.concatenate([np.clip(SR(f)*255,0,255),np.clip(q[...,3:]*255,0,255)],-1);print('T',j,i,al.mean(),flush=True)
cv2.imwrite('/home/claude/t/b/city_t.png',A4[...,[2,1,0,3]]);bg=A4[...,3:]/255.;cv2.imwrite('/tmp/tprev.png',(A4[...,2::-1]*bg+np.array([120,150,170])*(1-bg)).astype(np.uint8))
