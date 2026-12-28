import cv2,numpy as np
from scipy.ndimage import gaussian_filter1d as g1
z=np.load('trk2.npz');A=z['A']; cv3=lambda M:np.vstack([M,[0,0,1]]); OX,OY=230,110;T=np.float64([[1,0,OX],[0,1,OY],[0,0,1]]);CW,CH=720,350
def nor(i): return cv2.warpPerspective(cv2.imread('f/%04d.png'%(i+1)),cv3(A[i])@T,(CW,CH),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
R=lambda P:(np.array(P,np.float32)-[OX,OY]).round().astype(np.int32)
Q=cv2.fillPoly(np.zeros((CH,CW),np.uint8),[R([(664,302),(757,303),(769,268),(781,222),(815,222),(815,302),(795,318),(690,315),(664,318)])],255)
N=range(40,270); im={i:cv2.cvtColor(nor(i),cv2.COLOR_BGR2GRAY) for i in N}; hp=lambda g:(lambda f:f-cv2.GaussianBlur(f,(0,0),14))(g.astype(np.float32))
res={90:np.eye(3)}
for d in(1,-1):
    r=90;tpl=hp(im[90]);prev=np.eye(3)
    for i in range(90+d,270 if d>0 else 39,d):
        best=None
        for dy in(-6,-2,0,2,6):
            s=np.float32([[prev[0,0],prev[0,1],prev[0,2]],[prev[1,0],prev[1,1],prev[1,2]+dy]])
            try: cc,M=cv2.findTransformECC(tpl,hp(im[i]),s,cv2.MOTION_AFFINE,(3,80,1e-5),Q,3)
            except cv2.error: continue
            if best is None or cc>best[0]: best=(cc,M)
        if best is None or best[0]<.5: print('flojo',i,best and round(best[0],2))
        prev=cv3(best[1]); res[i]=prev
L=np.array([res[i] for i in N]); q=np.array([m@np.array([745-OX,300-OY,1]) for m in L])[:,:2]-[745-OX,300-OY]; print([(i,q[i-40].round(1).tolist()) for i in range(40,270,15)]); print('salto',np.abs(np.diff(q,axis=0)).max(0))
for a in range(2):
    for b in range(3): L[:,a,b]=g1(L[:,a,b],1.0)
np.savez('cola.npz',L=L)
o=[]
for i in(48,75,100,130,165,205,235,262):
    a=nor(i)[25:200]; cv2.putText(a,str(i),(300,20),0,.6,(0,0,255),2)
    for x in range(0,CW,50): cv2.line(a,(x,0),(x,4 if x%100 else 9),(0,0,255),1)
    for y in range(0,175,25): cv2.line(a,(0,y),(4 if y%50 else 9,y),(0,0,255),1)
    o.append(cv2.resize(a,None,fx=1.35,fy=1.35,interpolation=3))
cv2.imwrite('kw.jpg',np.vstack([np.hstack(o[j:j+2]) for j in(0,2,4,6)]))
