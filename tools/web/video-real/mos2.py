import cv2,numpy as np
from numpy.linalg import inv
z=np.load('trk2.npz');A=z['A'];H=z['H']; REF=251; X0,Y0,PW,PH=-760,-620,2700,1860
Hr=np.array([h@inv(H[REF]) for h in H]); T=np.float64([[1,0,X0],[0,1,Y0],[0,0,1]])
poly=np.array([(270,240),(440,235),(480,225),(700,165),(800,140),(900,150),(900,215),(845,230),(840,335),(700,335),(600,350),(615,415),(560,430),(470,430),(355,435),(375,365),(300,350),(300,290),(270,290)],np.float32)
acc=None; ref=None
num=np.zeros((PH,PW,3),np.float32);den=np.zeros((PH,PW),np.float32); med=[]
for i in list(range(251,-1,-5)):
    im=cv2.imread('f/%04d.png'%(i+1)).astype(np.float32); m=np.ones(im.shape[:2],np.uint8); q=(poly@A[i][:,:2].T+A[i][:,2]).astype(np.int32); cv2.fillPoly(m,[q],0); m=cv2.erode(m,np.ones((33,33),np.uint8)); m[:4]=0;m[-4:]=0;m[:,:4]=0;m[:,-4:]=0
    w=np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)/70,0,1).astype(np.float32); M=Hr[i]@T; fl=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP
    I=cv2.warpPerspective(im,M,(PW,PH),flags=fl,borderMode=cv2.BORDER_REPLICATE); W=cv2.warpPerspective(w,M,(PW,PH),flags=fl); W=W*W*(3-2*W)
    # prioridad al fotograma ya puesto; exposición igualada en la zona común
    have=np.clip(den,0,1); c=(have>.6)&(W>.6)
    if c.sum()>5000:
        D=((num/np.maximum(den,1e-6)[...,None]-I)*c[...,None]).astype(np.float32); sm=lambda q,s:cv2.GaussianBlur(cv2.resize(q,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),(0,0),s/8.); cf=c.astype(np.float32)
        q=0;z_=0
        for s,pw in((45,1.),(150,.02),(500,.0004)): q=q+sm(D,s)*pw; z_=z_+sm(cf,s)*pw      # cerca manda lo local; lejos, el promedio
        I=I+cv2.resize(q/np.maximum(z_,1e-7)[...,None],(PW,PH),interpolation=cv2.INTER_LINEAR)
    a=W*(1-have); num+=I*a[...,None]; den+=a
o=num/np.maximum(den,1e-6)[...,None]; ok=den>.02
# --- margen derecho (será el izquierdo tras el espejo): continuación del relieve sin simetría evidente
E=1036-X0-14; F=150; yy,xx=np.mgrid[0:PH,0:PW].astype(np.float32); d=np.clip(xx-(E-F),0,None); u=(E-F-95)-(d*.80+22*np.sin(d/88.)*np.clip(d/60,0,1)); v=yy+30*np.sin(d/300.)*np.clip(d/90,0,1)+.02*d-2
e_=cv2.remap(o.astype(np.float32),u.astype(np.float32),v.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); ek=cv2.remap(ok.astype(np.float32),u.astype(np.float32),v.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)>.99
# unión irregular: el borde serpentea para que no se lea una línea vertical
r=np.random.default_rng(9); se=cv2.GaussianBlur(cv2.resize(r.normal(0,1,(PH//30,1)).astype(np.float32),(1,PH),interpolation=cv2.INTER_CUBIC),(1,31),8)*34; w=np.clip((xx-(E-F*.55+se))/46+.5,0,1); w=w*w*(3-2*w); w=np.where(xx>E-6,1,w); w=np.where(xx<E-F+2,0,w)
o=o*(1-w[...,None])+e_*w[...,None]; ok=np.where(w>0,ek&(ok|(w>=1)),ok)
# --- cielo por arriba: color de la primera fila válida, suavizado, que se oscurece un poco hacia el cénit
top=np.array([np.argmax(ok[:,x]) if ok[:900,x].any() else 0 for x in range(PW)]); has=ok.any(0); xs=np.arange(PW); top=np.interp(xs,xs[has],top[has]); top=cv2.GaussianBlur(np.maximum(top,cv2.erode(-top.astype(np.float32)[None],np.ones((1,61)))[0]*-1)[None].astype(np.float32),(0,0),20)[0]+52
fila=np.stack([o[np.minimum(top.astype(int)+k,PH-1),xs] for k in range(0,24,3)]).mean(0); fila[~has]=np.nan
for c in range(3): f=fila[:,c]; k=~np.isnan(f); fila[:,c]=np.interp(xs,xs[k],f[k])
fila[:640]=fila[640:760].mean(0); fila=cv2.GaussianBlur(fila[None].astype(np.float32),(0,0),110)[0]; h=np.clip(top[None]-yy,0,None)[...,None]; sk=fila[None]*(1-np.clip(h/620,0,1)*np.float32([.10,.17,.25]))
# estructura suave de nube para que no sea un degradado plano
r=np.random.default_rng(4); n=sum(cv2.resize(r.normal(0,1,(PH//s+2,PW//(s*3)+2)).astype(np.float32),(PW,PH),interpolation=cv2.INTER_CUBIC)*g for s,g in((220,1.),(110,.6),(55,.35),(26,.18))); n=cv2.GaussianBlur(n,(0,0),6); n=np.clip((n-.35)/1.6,0,1)[...,None]; sk=sk+n*(np.float32([240,232,232])-sk)*.42*np.clip(h/120,0,1)
w=np.clip((yy-top[None])/40,0,1); w=(w*w*(3-2*w))[...,None]; o=np.where(yy[...,None]<top[None,:,None]+60,sk*(1-w)+o*w,o)
# cielo sin manchas: el color de fondo de cada altura es el mismo en todo el ancho; se conservan las nubes
lf=cv2.resize(cv2.GaussianBlur(cv2.resize(o.astype(np.float32),None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),(0,0),2.4),(PW,PH),interpolation=cv2.INTER_LINEAR); fm=np.median(lf[:,700:2600],axis=1); fm=cv2.GaussianBlur(fm[:,None].astype(np.float32),(1,121),30); k=np.clip((716-yy)/50,0,1); k=(k*k*(3-2*k))[...,None]; o=o+(fm-lf)*k
ok2=ok|(yy<top[None]+60); np.savez('pan.npz',o=o.astype(np.float32),ok=ok2,X0=X0,Y0=Y0,Hr=Hr); s=np.where(ok2[...,None],o,(200,0,200)).clip(0,255).astype(np.uint8); cv2.imwrite('mos.jpg',s)
