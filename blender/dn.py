import oidn,numpy as np,cv2,sys,json
def den(n):
    a=np.ascontiguousarray(np.load(f'out/{n}_lm.npy').astype(np.float32));h,w,_=a.shape;r=np.zeros_like(a);d=oidn.NewDevice();oidn.CommitDevice(d);f=oidn.NewFilter(d,'RTLightmap');oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,w,h);oidn.SetSharedFilterImage(f,'output',r,oidn.FORMAT_FLOAT3,w,h);oidn.CommitFilter(f);oidn.ExecuteFilter(f);print(n,oidn.GetDeviceError(d));oidn.ReleaseFilter(f);oidn.ReleaseDevice(d)
    m=(a.sum(-1)==0);r[m]=0;R=float(np.percentile(r[~m],99.6));v=np.clip(r/R,0,1);s=np.where(v<=.0031308,v*12.92,1.055*v**(1/2.4)-.055)
    # заполняем пустоты соседними цветами, чтобы не было швов
    u8=(s*255).round().astype(np.uint8);k=np.ones((3,3),np.uint8);mm=m.copy()
    for _ in range(6): q=cv2.dilate(u8,k);u8[mm]=q[mm];mm&=(q.sum(-1)==0)
    cv2.imwrite(f'out/{n}_lm.jpg',u8[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,88]);return R
if sys.argv[1]=='site': json.dump(dict(P=json.load(open('out/site_p.json'))['P'],LM=den('site'),LM1=den('siteg'),LM0=den('siteg0')),open('out/site_info.txt','w'))
else:
  for n in sys.argv[1:]: j=json.load(open(f'out/{n}.json'));j['LM']=den(n);json.dump(j,open(f'out/{n}.json','w'))
