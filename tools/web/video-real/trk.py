import cv2,numpy as np
N=270; R=90   # referencia: 3 s
I=[cv2.imread('f/%04d.png'%(i+1)) for i in range(N)]; G=[cv2.cvtColor(i,cv2.COLOR_BGR2GRAY) for i in I]
# avión: seguimiento afín desde la referencia, encadenado y refinado contra la referencia
poly=np.array([(300,262),(440,258),(480,250),(700,195),(800,180),(870,195),(825,215),(822,300),(800,326),(700,318),(560,345),(590,385),(560,412),(470,415),(370,420),(395,360),(330,330),(325,290)],np.int32)
m=np.zeros_like(G[0]); cv2.fillPoly(m,[poly],255); m=cv2.erode(m,np.ones((5,5),np.uint8)); m[285:330,325:362]=0
p0=cv2.goodFeaturesToTrack(G[R],400,.01,4,mask=m).reshape(-1,2)
def aff(P,Q,full=True):
    A,i=(cv2.estimateAffine2D if full else cv2.estimateAffinePartial2D)(P,Q,ransacReprojThreshold=1.2,maxIters=4000); return A,int(i.sum())
A=[None]*N; A[R]=np.eye(2,3); lk=dict(winSize=(25,25),maxLevel=4,criteria=(3,40,.005))
for d in (1,-1):
    prev=np.eye(2,3)
    for i in range(R+d,N if d>0 else -1,d):
        W=cv2.warpAffine(G[i],prev,(1036,1300),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
        q,s,_=cv2.calcOpticalFlowPyrLK(G[R],W,p0.reshape(-1,1,2).astype(np.float32),None,**lk); b,s2,_=cv2.calcOpticalFlowPyrLK(W,G[R],q,None,**lk)
        ok=(s.ravel()>0)&(s2.ravel()>0)&(np.abs(b.reshape(-1,2)-p0).max(1)<.7); q=q.reshape(-1,2)[ok]; q=q@prev[:,:2].T+prev[:,2]
        A[i],k=aff(p0[ok],q)
        if i%30==0: print('avion',i,ok.sum(),k,A[i].round(3).tolist())
        prev=A[i]
A=np.array(A)
# fondo: homografía encadenada
def bm(i):
    m=np.full(G[0].shape,255,np.uint8); q=(poly@A[i][:,:2].T+A[i][:,2]).astype(np.int32); cv2.fillPoly(m,[q],0); m=cv2.erode(m,np.ones((41,41),np.uint8)); m[1000:]=0; return m
H=[None]*N;H[R]=np.eye(3)
for d in(1,-1):
    for i in range(R+d,N if d>0 else -1,d):
        p=cv2.goodFeaturesToTrack(G[i-d],2500,.004,8,mask=bm(i-d)); q,s,_=cv2.calcOpticalFlowPyrLK(G[i-d],G[i],p,None,**lk); b,s2,_=cv2.calcOpticalFlowPyrLK(G[i],G[i-d],q,None,**lk)
        ok=(s.ravel()>0)&(s2.ravel()>0)&(np.abs(b-p).reshape(-1,2).max(1)<.4); h,_=cv2.findHomography(p[ok],q[ok],cv2.RANSAC,1.); H[i]=h@H[i-d]; H[i]/=H[i][2,2]
H=np.array(H); np.savez('trk.npz',A=A,H=H)
c=np.array([565,305.]); 
def ap(h,x,y): v=h@np.array([x,y,1]); return v[:2]/v[2]
print('  n  avion(x,y) esc | puntos de fondo ref: (520,200) (900,350) (500,600) (520,860)')
for i in range(0,N,15): print(i,(A[i][:,:2]@c+A[i][:,2]).round(0),round(float(np.sqrt(np.linalg.det(A[i][:,:2]))),3),round(float(np.degrees(np.arctan2(A[i][1,0],A[i][0,0]))),1),*[ap(H[i],*q).round(0) for q in((520,200),(900,350),(500,600),(520,860))])
