import cv2,numpy as np
z=np.load('trk.npz');A0=z['A'];N=270;I=[cv2.imread('f/%04d.png'%(i+1),0) for i in range(N)]; cv=lambda M:np.vstack([M,[0,0,1]])
poly=np.array([(365,300),(440,260),(480,252),(600,217),(700,197),(800,182),(850,196),(820,215),(818,300),(800,322),(700,315),(560,342),(585,385),(560,408),(470,412),(378,416),(400,360),(370,335)],np.float32); OX,OY=250,130; T=np.float64([[1,0,OX],[0,1,OY],[0,0,1]]); S=(680,330)
m=np.zeros((S[1],S[0]),np.uint8); cv2.fillPoly(m,[(poly-[OX,OY]).astype(np.int32)],255); m=cv2.erode(m,np.ones((3,3),np.uint8))
A=[None]*N;A[90]=np.eye(2,3); ccs=[]
for d in(1,-1):
    r=90; tpl=cv2.warpAffine(I[90],(cv(A[90])@T)[:2],S,flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); prev=np.eye(3)
    for i in range(90+d,N if d>0 else -1,d):
        # semilla: movimiento rápido por plantilla y luego ECC afín, siempre en coordenadas de la referencia
        best=None
        for seed in (prev,cv(A0[i])):
            W=cv2.warpAffine(I[i],(seed@T)[:2],S,flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
            try: cc,M=cv2.findTransformECC(tpl,W,np.eye(2,3,dtype=np.float32),cv2.MOTION_AFFINE,(3,150,1e-6),m,5)
            except cv2.error: continue
            if best is None or cc>best[0]: best=(cc,seed@T@cv(M)@np.linalg.inv(T))
        if best is None: print('falla',i); best=(0,cv(A0[i]))
        prev=best[1]; A[i]=prev[:2]; ccs.append((round(best[0],3),i))
        if abs(i-r)>=15: r=i; tpl=cv2.warpAffine(I[i],(prev@T)[:2],S,flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
A=np.array(A); print('peor ajuste',sorted(ccs)[:6]); np.savez('trk2.npz',A=A,H=z['H']); c=np.array([565,305.])
P=np.array([a[:,:2]@c+a[:,2] for a in A]); print('salto max',np.abs(np.diff(P,axis=0)).max(0)); print([(i,P[i].round(0).tolist(),A[i][:,:2].round(3).ravel().tolist()) for i in (0,30,150,210,251)])
r=[]
for i in(0,45,90,150,200,225,245,251,262):
    w=cv2.warpAffine(cv2.imread('f/%04d.png'%(i+1)),A[i],(1036,1300),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)[165:430,290:890]; cv2.putText(w,str(i),(5,20),0,.6,(0,0,255),2); r.append(w)
cv2.imwrite('ctl.jpg',np.vstack([np.hstack(r[j:j+3]) for j in(0,3,6)]))
a=cv2.imread('f/0091.png'); cv2.imwrite('zz.png',np.vstack([cv2.resize(a[265:325,425:605],None,fx=8,fy=8,interpolation=3),cv2.resize(a[285:325,660:840],None,fx=8,fy=8,interpolation=3),cv2.resize(a[205:265,700:880],None,fx=8,fy=8,interpolation=3)]))
