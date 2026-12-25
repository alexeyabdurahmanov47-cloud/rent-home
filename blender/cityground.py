# Карта участка: R — затенение у домов, G — плотность застройки, B — зелень; плюс места деревьев
import json,numpy as np,cv2
t=json.load(open('/home/claude/arbita/data/tashkent.json'));S=2800;N=4096;k=N/(2*S)
def dec(a,s):
    p=np.array(a[s:],float).reshape(-1,2);return np.cumsum(p,0)
px=lambda p:np.round((p+S)*k*16).astype(np.int32)
Hm=np.zeros((N,N),np.float32);road=np.zeros((N,N),np.uint8);wat=road.copy();gr=road.copy();foot=road.copy();cnt=[]
for b in t['b']: p=dec(b,1);cv2.fillPoly(Hm,[px(p)],float(b[0]),cv2.LINE_8,4);cv2.fillPoly(foot,[px(p)],255,cv2.LINE_AA,4);cnt.append((np.hypot(*(p.mean(0)-[950,1000])),b[0],len(p)))
for r in t['r']: cv2.polylines(road,[px(dec(r,3))],False,255,max(1,round((r[1]+(6 if r[0]<2 else 1.5))*k)),cv2.LINE_AA,4)
for g in t['g']: cv2.fillPoly(gr,[px(dec(g,0))],255,cv2.LINE_AA,4)
for w in t['w']: cv2.fillPoly(wat,[px(dec(w,0))],255,cv2.LINE_AA,4)
for w in t['ww']: cv2.polylines(wat,[px(dec(w,1))],False,255,max(1,round(w[0]*1.1*k)),cv2.LINE_AA,4)
c=np.array(cnt);print('домов',len(c),'в 2300',(c[:,0]<2300).sum(),'точек',c[c[:,0]<2300,2].sum(),'в 3200',(c[:,0]<3200).sum(),c[:,2].sum(),'h',np.percentile(c[:,1],[5,25,50,75,95,99.9]))
ao=np.ones((N,N),np.float32)
for s,w in((3,.34),(8,.34),(20,.3)): ao*=1-w*np.minimum(1,cv2.GaussianBlur(np.minimum(Hm/(s*1.6),1),(0,0),s*k)*1.25)
den=cv2.GaussianBlur(foot,(0,0),45*k).astype(np.float32)/255
old=np.array(t['tr'],float).reshape(-1,4);rng=np.random.default_rng(4);block=cv2.dilate(foot,np.ones((int(7*k)|1,)*2,np.uint8))|cv2.dilate(road,np.ones((int(4*k)|1,)*2,np.uint8))|cv2.dilate(wat,np.ones((int(5*k)|1,)*2,np.uint8))
print('деревья',len(old),old[:,2].min(),old[:,2].max(),np.unique(old[:,3],return_counts=True))
n1=cv2.GaussianBlur(rng.random((N,N)).astype(np.float32),(0,0),28*k);n1=(n1-n1.mean())/n1.std();T=[(x,z,h,ty) for x,z,h,ty in old];occ={(int(x//6),int(z//6)) for x,z,_,_ in T}
def tryadd(x,z,h,gap=1):
    a=(int(x//6),int(z//6))
    if any((a[0]+i,a[1]+j) in occ for i in range(-gap+1,gap) for j in range(-gap+1,gap)) or a in occ: return
    occ.add(a);T.append((x,z,h,0))
for _ in range(330000):
    x,z=rng.uniform(-2750,2750,2);i,j=int((z+S)*k),int((x+S)*k)
    if block[i,j]: continue
    g=gr[i,j]>0;d=den[i,j];pr=(.95 if n1[i,j]>-.25 else .10) if g else (.10+.55*min(1,d*3.2))*(1 if n1[i,j]>-.6 else .3)*.55
    if rng.random()<pr: tryadd(x,z,rng.uniform(8,16) if g else rng.uniform(7,12))
for r in t['r']: # аллеи вдоль улиц
    if r[0]>1: continue
    p=dec(r,3);off=r[1]*.55+5.5;acc=6
    for a,b in zip(p,p[1:]):
        L=np.hypot(*(b-a))
        if L<1: continue
        d=(b-a)/L
        while acc<L:
            for s in(-1,1):
                x,z=a+d*acc+s*off*np.array([-d[1],d[0]]);i,j=int((z+S)*k),int((x+S)*k)
                if 0<=i<N and 0<=j<N and not foot[i,j] and not cv2.getRectSubPix(road,(1,1),(float(j),float(i)))[0,0]>200 and rng.random()<.8: tryadd(x,z,rng.uniform(8,12))
            acc+=11
        acc-=L
T=np.array(T);T=T[(abs(T[:,0])<2790)&(abs(T[:,1])<2790)];ii=((T[:,1]+S)*k).astype(int);jj=((T[:,0]+S)*k).astype(int);T=T[foot[ii,jj]<90];rng.shuffle(T)
tm=np.zeros((N,N),np.float32)
for x,z,h,_ in T: cv2.circle(tm,(int((x+S)*k),int((z+S)*k)),max(1,int(h*.33*k)),1,-1)
ao*=1-.3*cv2.GaussianBlur(tm,(0,0),2.5*k);green=np.clip(gr/255*.75+cv2.GaussianBlur(tm,(0,0),7*k)*.8,0,1)*(1-foot/255.)
o=np.stack([ao,np.clip(den*1.8,0,1),cv2.GaussianBlur(green,(0,0),2*k)],-1);o=cv2.resize((o*255).astype(np.uint8),(2048,2048),interpolation=cv2.INTER_AREA);cv2.imwrite('/home/claude/t/b/city_g.png',o[...,::-1])
q=np.round(np.stack([T[:,0],T[:,1],T[:,2]],-1)).astype(int);json.dump(q.ravel().tolist(),open('/home/claude/arbita/data/trees.json','w'),separators=(',',':'));print('всего деревьев',len(q))
