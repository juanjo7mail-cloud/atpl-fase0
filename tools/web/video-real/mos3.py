# Panorama del paisaje sin avión a 1,5x, desde los fotogramas ya fusionados. Unidades: píxeles del original; Z = resolución
import cv2,numpy as np
from numpy.linalg import inv
z=np.load('trk2.npz');A=z['A'];H=z['H'];S=np.load('sr.npy',mmap_mode='r'); REF=251; X0,Y0,PW,PH=-760,-620,2700,1700; Z=1.5; W2,H2=int(PW*Z),int(PH*Z)
Hr=np.array([h@inv(H[REF]) for h in H]); KP=np.float64([[1/Z,0,X0+.5/Z-.5],[0,1/Z,Y0+.5/Z-.5],[0,0,1]]); KS=np.float64([[1/1.5,0,.5/1.5-.5],[0,1/1.5,.5/1.5-.5],[0,0,1]])
poly=np.array([(270,240),(440,235),(480,225),(700,165),(800,140),(900,150),(900,215),(845,230),(840,335),(700,335),(600,350),(615,415),(560,430),(470,430),(355,435),(375,365),(300,350),(300,290),(270,290)],np.float32)
num=np.zeros((H2,W2,3),np.float32);den=np.zeros((H2,W2),np.float32)
for i in range(251,40,-6):
    im=np.array(S[i-40]); im=im.astype(np.float32); m=np.ones(im.shape[:2],np.uint8); q=((poly@A[i][:,:2].T+A[i][:,2])*1.5).astype(np.int32); cv2.fillPoly(m,[q],0); m=cv2.erode(m,np.ones((49,49),np.uint8)); m[:7]=0;m[-7:]=0;m[:,:7]=0;m[:,-7:]=0
    w=np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)/105,0,1).astype(np.float32); M=inv(KS)@Hr[i]@KP; fl=cv2.WARP_INVERSE_MAP
    I=cv2.warpPerspective(im,M,(W2,H2),flags=fl|cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); W=cv2.warpPerspective(w,M,(W2,H2),flags=fl|cv2.INTER_LINEAR); W=W*W*(3-2*W); have=np.clip(den,0,1); c=(have>.6)&(W>.6)
    if c.sum()>9000:
        sm=lambda q,s:cv2.GaussianBlur(cv2.resize(q,(W2//12,H2//12),interpolation=cv2.INTER_AREA),(0,0),s/8.); cf=c.astype(np.float32); D=((num/np.maximum(den,1e-6)[...,None]-I)*cf[...,None]).astype(np.float32); q=0;z_=0
        for s,p in((45,1.),(150,.02),(500,.0004)): q=q+sm(D,s)*p; z_=z_+sm(cf,s)*p
        I=I+cv2.resize(q/np.maximum(z_,1e-7)[...,None],(W2,H2),interpolation=cv2.INTER_LINEAR)
    a=W*(1-have); num+=I*a[...,None]; den+=a
o=num/np.maximum(den,1e-6)[...,None]; ok=den>.02; del num,den
yy,xx=np.mgrid[0:H2,0:W2].astype(np.float32); yy=(yy+.5)/Z-.5; xx=(xx+.5)/Z-.5; tz=lambda v:((v+.5)*Z-.5).astype(np.float32)
# continuación a la derecha (izquierda tras el espejo), casi sin estirar para que conserve el detalle
E=1036-X0-14; F=150; d=np.clip(xx-(E-F),0,None); u=(E-F-95)-(d+np.where(d<260,d*d*.4/520,.4*(d-130))+6*np.sin(d/88.)*np.clip(d/60,0,1)); v=yy+30*np.sin(d/300.)*np.clip(d/90,0,1)+.02*d-2
e_=cv2.remap(o,tz(u),tz(v),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); ek=cv2.remap(ok.astype(np.float32),tz(u),tz(v),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)>.99
r=np.random.default_rng(9); se=cv2.GaussianBlur(cv2.resize(r.normal(0,1,(PH//30,1)).astype(np.float32),(1,H2),interpolation=cv2.INTER_CUBIC),(1,45),12)*34; w=np.clip((xx-(E-F*.55+se))/30+.5,0,1); w=w*w*(3-2*w); w=np.where(xx>E-6,1,w); w=np.where(xx<E-F+2,0,w).astype(np.float32)
o=o*(1-w[...,None])+e_*w[...,None]; ok=np.where(w>0,ek&(ok|(w>=1)),ok); del e_
# cielo alto
g=cv2.resize(o,(PW,PH),interpolation=cv2.INTER_AREA); gk=cv2.resize(ok.astype(np.uint8),(PW,PH),interpolation=cv2.INTER_NEAREST)>0; Y,X=np.mgrid[0:PH,0:PW].astype(np.float32); xs=np.arange(PW)
top=np.array([np.argmax(gk[:,x]) if gk[:900,x].any() else 0 for x in range(PW)]); has=gk[:900].any(0); top=np.interp(xs,xs[has],top[has]).astype(np.float32); top=cv2.GaussianBlur(cv2.dilate(top[None],np.ones((1,61))),(0,0),20)[0]+52
fila=np.stack([g[np.minimum(top.astype(int)+k,PH-1),xs] for k in range(0,24,3)]).mean(0); fila[:640]=fila[640:760].mean(0); fila=cv2.GaussianBlur(fila[None].astype(np.float32),(0,0),110)[0]; h=np.clip(top[None]-Y,0,None)[...,None]; sk=fila[None]*(1-np.clip(h/620,0,1)*np.float32([.10,.17,.25]))
r=np.random.default_rng(4); n=sum(cv2.resize(r.normal(0,1,(PH//s+2,PW//(s*3)+2)).astype(np.float32),(PW,PH),interpolation=cv2.INTER_CUBIC)*q for s,q in((220,1.),(110,.6),(55,.35),(26,.18))); n=np.clip((cv2.GaussianBlur(n,(0,0),6)-.35)/1.6,0,1)[...,None]; sk=(sk+n*(np.float32([240,232,232])-sk)*.42*np.clip(h/120,0,1)).astype(np.float32)
w=np.clip((Y-top[None])/40,0,1); w=(w*w*(3-2*w)); base=np.where(Y[...,None]<top[None,:,None]+60,sk*(1-w[...,None])+g*w[...,None],g).astype(np.float32); lf=cv2.resize(cv2.GaussianBlur(cv2.resize(base,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),(0,0),2.4),(PW,PH)); fm=np.median(lf[:,700:2600],axis=1); fm=cv2.GaussianBlur(fm[:,None].astype(np.float32),(1,121),30); k=np.clip((716-Y)/50,0,1); k=(k*k*(3-2*k))[...,None]; adj=(fm-lf)*k
up=lambda q:cv2.resize(q.astype(np.float32),(W2,H2),interpolation=cv2.INTER_LINEAR); mix=np.where(Y<top[None]+60,1-w,0); mix=up(mix)[...,None]; o=o*(1-mix)+up(sk)*mix+up(adj)
ok=ok|(up((Y<top[None]+60).astype(np.float32))>.5)
# huecos fuera de cámara: color del borde más cercano, difuminado
bad=(~ok).astype(np.uint8); _,lab=cv2.distanceTransformWithLabels(bad,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); gy,gx=np.nonzero(bad==0); lut=np.zeros((lab.max()+1,2),np.int32); lut[lab[gy,gx]]=np.stack([gy,gx],1); s=lut[lab[bad>0]]; o[bad>0]=o[s[:,0],s[:,1]]
np.save('pan3.npy',np.clip(o,0,255).astype(np.uint8)); np.savez('pan3g.npz',X0=X0,Y0=Y0,Hr=Hr,Z=Z); cv2.imwrite('mos.jpg',cv2.resize(np.clip(o,0,255).astype(np.uint8),(1800,1133),interpolation=cv2.INTER_AREA))
