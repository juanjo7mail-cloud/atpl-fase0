import cv2,numpy as np
N=169;G=np.load('G.npy'); cl=cv2.createCLAHE(4,(8,8));E=[cl.apply(g) for g in G]; HZ=465.
m0=np.full((720,1280),255,np.uint8); m0[0:80,0:80]=0; m0[655:712,1080:1270]=0; m0[190:490,535:1183]=0
T=[]
for i in range(0,N-1,8):
    p=cv2.goodFeaturesToTrack(E[i],4000,.003,6,mask=m0); q,s,_=cv2.calcOpticalFlowPyrLK(E[i],E[i+8],p,None,winSize=(31,31),maxLevel=4); b,s2,_=cv2.calcOpticalFlowPyrLK(E[i+8],E[i],q,None,winSize=(31,31),maxLevel=4)
    ok=(s.ravel()>0)&(s2.ravel()>0)&(np.abs(p-b).reshape(-1,2).max(1)<.5); T.append((p.reshape(-1,2)[ok].astype(float),q.reshape(-1,2)[ok].astype(float)))
def cy(P,f,h0=HZ): d=P[:,0]-640; return np.stack([f*np.arctan(d/f),(P[:,1]-h0)*f/np.hypot(d,f)],1)
def res(f,sky=True,h0=HZ):
    r=0;n=0
    for P,Q in T:
        d=cy(Q,f,h0)-cy(P,f,h0); k=P[:,1]<445; d=d[k]; m=np.median(d,0); e=np.abs(d-m); r+=np.minimum(e,3).sum();n+=len(e)
    return r/n
for h0 in (360,465): print(h0,[(f,round(res(f,h0=h0),3)) for f in (600,800,1000,1200,1500,2000,3000,6000)])
