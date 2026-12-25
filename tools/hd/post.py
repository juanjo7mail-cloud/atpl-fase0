import sys,json,numpy as np,cv2
var,mode=sys.argv[1:3]; D=mode=='dawn'; O='/home/claude/hero3/out/'; im=cv2.imread(f'{O}{var}-{mode}.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535; H,W=im.shape[:2]; J=json.load(open(f'{O}{var}-{mode}.json')); k=W/2200 if var=='w' else W/1080*.6
# calima de los motores: desplazamiento suave detrás de cada tobera
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); dx=np.zeros_like(xx); dy=np.zeros_like(xx); rg=np.random.default_rng(2); nz=lambda sc:cv2.resize(rg.normal(0,1,(max(4,int(H/sc)),max(4,int(W/sc)))).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
n1,n2=nz(9*k)+.6*nz(4*k),nz(9*k)+.6*nz(4*k)
for (ax,ay),(bx,by) in zip(J['e'],J['e2']):
    a=np.array([ax*W,(1-ay)*H]); b=np.array([bx*W,(1-by)*H]); d=b-a; L=np.hypot(*d); u=d/L; t=((xx-a[0])*u[0]+(yy-a[1])*u[1])/L; r=np.abs((xx-a[0])*-u[1]+(yy-a[1])*u[0]); m=np.clip(t*6,0,1)*np.clip(1-(t-.4)/1.1,0,1)*np.exp(-(r/(L*(.05+.11*np.clip(t,0,2))))**2); dx+=n1*m*.55*k; dy+=n2*m*.75*k
im=cv2.remap(im,xx+dx,yy+dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
# resplandor de luces y del cielo (en lineal)
lin=np.clip(im,0,1)**2.2; hi=np.maximum(lin-.62,0)*1.9; g=np.zeros_like(im)
for s,a in ((3,.55),(9,.36),(30,.20),(90,.13)): g+=cv2.GaussianBlur(hi,(0,0),s*k)*a
for x,y in J['l']:   # destello de las luces de aterrizaje
    x,y=x*W,(1-y)*H; r=np.hypot(xx-x,yy-y)/k; c=np.array([.80,.93,1.],np.float32); f=1.1*np.exp(-(r/7)**2)+.42*np.exp(-r/16)+.10*np.exp(-r/70); st=.35*np.exp(-np.abs(yy-y)/k/1.3)*np.exp(-np.abs(xx-x)/k/60); g+=(f+st)[...,None]*c*(1 if D else 1.25)
o=1-(1-np.clip(lin,0,1))*(1-np.clip(g,0,1)); o=o**(1/2.2)
o=o+(o-cv2.GaussianBlur(o,(0,0),1.1*k))*.35; l=o.mean(2,keepdims=True); o=l+(o-l)*1.10; o=np.clip(o,0,1); o=o*(1-.10*((xx/W-.5)**2*2.2+(yy/H-.5)**2*2)[...,None]); o+=rg.normal(0,.0045,(H,W,1)).astype(np.float32)
cv2.imwrite(f'{O}{var}-{mode}-f.png',(np.clip(o,0,1)*255+.5).astype(np.uint8))
