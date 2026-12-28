# desplazamiento de cada rueda respecto al fuselaje
import cv2,numpy as np
from scipy.ndimage import gaussian_filter1d as g1
import mate3 as mt
z=mt.A; N=range(40,270); C=[(402,403),(490,398),(556,392)]; hp=lambda g:(lambda f:f-cv2.GaussianBlur(f,(0,0),10))(g.astype(np.float32))
im={i:hp(cv2.cvtColor(cv2.warpPerspective(cv2.imread('f/%04d.png'%(i+1)),mt.cv3(z[i])@mt.T,(mt.CW,mt.CH),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP),cv2.COLOR_BGR2GRAY)) for i in N}
O=np.zeros((230,3,2))
for w,(cx,cy) in enumerate(C):
    x,y=cx-mt.OX,cy-mt.OY; a,b,c,d=y-20,y+24,x-34,x+36
    for s in(1,-1):
        p=np.zeros(2); T=[im[90][a:b,c:d]]
        for i in range(90+s,270 if s>0 else 39,s):
            R=9; px,py=np.round(p).astype(int); S=im[i][max(a+py-R,0):min(b+py+R,mt.CH),c+px-R:d+px+R]; oy=max(a+py-R,0)-a; r=sum(cv2.matchTemplate(S,t,cv2.TM_CCOEFF_NORMED) for t in T); r=r-.004*sum((np.mgrid[0:r.shape[0],0:r.shape[1]][k]-(p[1]-oy if k==0 else p[0]-(px-R)))**2 for k in(0,1))*len(T)*.5; j=np.unravel_index(r.argmax(),r.shape); sb=[]
            for ax in(1,0):
                q=j[ax]; f=lambda t:r[(j[0],t) if ax==1 else (t,j[1])]; v=0 if q in(0,r.shape[ax]-1) else .5*(f(q-1)-f(q+1))/(f(q-1)-2*f(q)+f(q+1)+1e-9); sb.append(q+v)
            p=np.array([sb[0]+px-R,sb[1]+oy]); O[i-40,w]=p
            if (i-90)%12==0: py_,px_=int(round(p[1])),int(round(p[0])); T=[T[0],im[i][a+py_:b+py_,c+px_:d+px_]] if a+py_>=0 and b+py_<=mt.CH else T
O=g1(O,2.5,axis=0); np.save('ruedas.npy',O); print([(i,O[i-40].round(1).tolist()) for i in range(45,270,25)])
