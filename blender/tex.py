import numpy as np, cv2, os
R='/home/claude/t/ext/raw/'; O='/home/claude/t/b/tex/'; rs=np.random.RandomState(4)
def noise(n=1024,beta=1.6,lo=1,hi=512,ax=1.,ay=1.,seed=None):
    r=np.random.RandomState(seed) if seed is not None else rs
    f=np.fft.fft2(r.randn(n,n));k=np.fft.fftfreq(n)*n;kx,ky=np.meshgrid(k*ax,k*ay);q=np.hypot(kx,ky);q[0,0]=1
    a=np.where((q>=lo)&(q<=hi),q**-beta,0);x=np.real(np.fft.ifft2(f*a));x-=x.mean();return x/x.std()
def save(n,rgb,q=86): cv2.imwrite(O+n+'.jpg',np.clip(rgb,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,q])
def nrm(n,h,s): # height in px units
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*s;dy=(np.roll(h,-1,0)-np.roll(h,1,0))/2*s;z=np.ones_like(h);l=np.sqrt(dx*dx+dy*dy+1);save(n+'_n',np.stack([(-dx/l+1)*127.5,(dy/l+1)*127.5,(z/l+1)*127.5],-1),88)
col=lambda c:np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
def mix(a,b,k): return a[None,None]*(1-k[...,None])+b[None,None]*k[...,None]
S=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
# photo
def ph(src,dst,size,f=lambda x:x): im=cv2.imread(R+src)[...,::-1].astype(float);im=cv2.resize(im,size,interpolation=cv2.INTER_AREA);im=f(im);save(dst,im);return im
def desat(im,k,g=1.): m=im.mean(-1,keepdims=True);return (m+(im-m)*k)*g
b=ph('brick.jpg','brick',(1024,1024),lambda x:desat(x,.72,.86)); hb=cv2.resize(cv2.imread(R+'brick_b.jpg',0),(1024,1024)).astype(float);nrm('brick',cv2.GaussianBlur(hb,(0,0),1),.035)
g=b.mean(-1);t=S(g,60,170);sand=mix(col('#8f7a58'),col('#dcc79c'),t);m=S(hb,150,60);sand=sand*(1-m[...,None])+col('#a69d8c')*m[...,None];save('sand',sand+rs.randn(1024,1024,1)*4)
ph('wood.jpg','oak',(2048,1024),lambda x:desat(x,.62,.78)); hw=cv2.resize(cv2.imread(R+'wood_b.jpg',0),(2048,1024)).astype(float)
dx=(np.roll(hw,-1,1)-np.roll(hw,1,1))/2*.02;dy=(np.roll(hw,-1,0)-np.roll(hw,1,0))/2*.02;l=np.sqrt(dx*dx+dy*dy+1);save('oak_n',np.stack([(-dx/l+1)*127.5,(dy/l+1)*127.5,(1/l+1)*127.5],-1))
ph('grass.jpg','grass',(1024,1024),lambda x:desat(x,.62,.78)); gh=cv2.cvtColor(cv2.resize(cv2.imread(R+'grass.jpg'),(1024,1024)),cv2.COLOR_BGR2GRAY).astype(float);nrm('grass',cv2.GaussianBlur(gh,(0,0),1),.03)
# asphalt without the big crack: take crackless noise patch
a=cv2.imread(R+'asphalt.jpg')[...,::-1].astype(float)[560:1000,200:640];a=cv2.resize(a,(512,512));w=np.minimum(np.minimum(np.arange(512),511-np.arange(512))/80.,1);w=np.outer(w,w)[...,None];a=a*w+np.roll(a,(256,256),(0,1))*(1-w);save('asphalt',desat(a,.8,.95));nrm('asphalt',a.mean(-1),.04)
p=cv2.imread(R+'floor.png')[...,::-1].astype(float);p=cv2.resize(p,(1024,1024),interpolation=cv2.INTER_CUBIC);save('stone',desat(p,.6,1.15));nrm('stone',cv2.GaussianBlur(p.mean(-1),(0,0),1.2),.04)
# plaster
n1=noise(1024,1.0,1,30);n2=noise(1024,.35,60,512);h=n2*.6+noise(1024,.8,20,200)*.6
for nme,c in(('white','#dcd8cd'),('ochre','#c9a25c')): c=col(c);save(nme,c*(1+.035*n1+.022*n2)[...,None])
nrm('plaster',h,.35)
# concrete
n3=noise(1024,1.3,1,40);pits=S(noise(1024,.2,80,400),2.6,3.4);v=noise(1024,1.2,1,60,ax=1,ay=.15);c=col('#a19f98')*(1+.06*n3+.03*n2+.03*v)[...,None]*(1-.35*pits)[...,None];save('concrete',c);nrm('concrete',noise(1024,.7,10,300)*.8-pits*4,.28)
# clay roof tiles: 8 x 8 (pantile)
N=1024;y,x=np.mgrid[0:N,0:N]/N;cols,rows=8,6;u=x*cols%1;vv=y*rows%1;ro=np.floor(y*rows).astype(int);co=np.floor(x*cols).astype(int);wave=np.sin(np.pi*np.clip(u/.72,0,1))*.9*(u<.72)-.35*np.sin(np.pi*np.clip((u-.72)/.28,0,1))*(u>=.72);H=wave*34+vv*26;rc=np.random.RandomState(2).rand(rows,cols);tint=rc[ro%rows,co%cols]
c=mix(col('#7c3a26'),col('#b8663f'),np.clip(tint*.8+.12*n1+.2,0,1));sh=.45+.55*S(vv,0,.10);c=c*sh[...,None]*(1+.05*n2)[...,None]*(1-.25*S(n3,1,2.4))[...,None];save('clay',c);nrm('clay',cv2.GaussianBlur(H,(0,0),1.2),.09)
# profiled metal
for nme,c in(('metal','#8b9196'),): 
    u=x*10%1;pr=S(u,.1,.2)-S(u,.55,.65);c=col(c)*(1+.02*n1+.012*n2)[...,None]*(1-.10*S(v,1,2.5))[...,None];save(nme,c);nrm(nme,cv2.GaussianBlur(pr*22,(0,0),1.5),.12)
# seam metal dark
u=x*4%1;pr=((u<.03)|(u>.97))*1.;c=col('#3d4144')*(1+.03*n1)[...,None];save('seam',c);nrm('seam',cv2.GaussianBlur(pr*14,(0,0),1.4),.2)
# ceramic tiles
def tiles(nme,k,c,gr,var,nn=.12):
    u=x*k%1;w=y*k%1;e=.018;gm=((u<e)|(u>1-e)|(w<e)|(w>1-e))*1.;t=np.random.RandomState(5).rand(k,k)[(y*k).astype(int)%k,(x*k).astype(int)%k];c=col(c)*(1+var*(t-.5)+.03*n1)[...,None];gm=cv2.GaussianBlur(gm,(0,0),1);c=c*(1-gm[...,None])+col(gr)*gm[...,None];save(nme,c);nrm(nme,-gm*6,nn)
tiles('tile',5,'#c9c8c2','#8e8c86',.05);tiles('paver',6,'#9d978b','#5d584f',.22,.2)
# marble top
mv=np.abs(noise(1024,1.9,1,80));ve=S(mv,.12,0)*S(noise(1024,1.5,1,10),-.3,1);save('marble',mix(col('#e9e7e2'),col('#83807c'),ve*.6)*(1+.012*n3)[...,None])
# fabric + carpet
xx,yy=np.mgrid[0:512,0:512];wv=(np.sin(xx*2*np.pi/8)*np.sin(yy*2*np.pi/8)+.5*np.sin((xx+yy)*2*np.pi/4));nz=noise(512,.4,20,256);save('fabric',np.repeat((190+wv*14+nz*9)[...,None],3,-1));nrm('fabric',wv*2+nz*.6,.25)
cz=noise(512,.15,40,256);save('carpet',np.repeat((188+cz*20)[...,None],3,-1));nrm('carpet',cz*2,.4)
# bark
bk=cv2.resize(cv2.imread(R+'bark.jpg'),(512,1024));cv2.imwrite(O+'bark.jpg',(bk*.75).astype(np.uint8),[1,82])
# window atlas 4x2 cells of 256x256: rooms behind glass
A=np.zeros((512,1024,3));r=np.random.RandomState(8);yy,xx=np.mgrid[0:256,0:256]/256.
for i in range(8):
    base=mix(col('#0c1013'),col('#1d242a'),np.clip(1-yy,0,1));
    ceil=S(yy,.22,.0)[...,None];base=base+ceil*18
    if i in(0,1,4,6): # curtains
        cc=col(['#d9d2c2','#b9b2a6','','','#9c8f7c','','#cfd3d4',''][i]);wd=[.32,.5,0,0,.24,0,.42,0][i];f=.72+.28*np.sin(xx*2*np.pi*(14+i))*np.clip(1.2-yy*.2,0,1)
        k=((xx<wd)|((xx>1-wd) if i!=1 else (xx>1)))*1.;k=cv2.GaussianBlur(k,(0,0),1.2);cur=cc[None,None]*(f*(.50+.2*(1-yy)))[...,None];base=base*(1-k[...,None])+cur*k[...,None]
    if i==2: k=((yy*22%1)<.72)*(yy<.7);base=base*(1-k[...,None]*.8)+col('#a9aaa6')*.62*k[...,None]*.8
    if i in(3,6): gl=np.exp(-((xx-.55)**2+(yy-.35)**2)/.07);base=base+gl[...,None]*col('#ffcf87')*.75
    if i in(5,3): k=(yy>.78)&(xx>.15)&(xx<.45);base[k]=col('#2b3a2c')
    A[(i//4)*256:(i//4)*256+256,(i%4)*256:(i%4)*256+256]=base
save('panes',A,88)
# leaves atlas
lf=cv2.imread(R+'leaf.png',cv2.IMREAD_UNCHANGED);lf=cv2.resize(lf,(1024,1024),interpolation=cv2.INTER_AREA);
bg=cv2.inpaint(lf[...,:3],(lf[...,3]<40).astype(np.uint8),3,cv2.INPAINT_TELEA) if 0 else np.where(lf[...,3:]>30,lf[...,:3],np.array([35,75,55],np.uint8));cv2.imwrite(O+'leaf.png',np.dstack([(bg*.9).astype(np.uint8),lf[...,3]]))
