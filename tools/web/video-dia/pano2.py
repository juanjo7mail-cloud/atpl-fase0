import cv2,numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.linalg import splu
N=121;H,W=1080,1920
S=np.load('S.npy',mmap_mode='r');K=np.load('K.npy').copy()
E1=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)); E2=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))
for i in range(N):
    k=K[i].astype(np.uint8); k2=cv2.dilate(k,E1); k=cv2.dilate(k,E2); k[560:]=k2[560:]; K[i]=k>0
Y0,Y1=70,800; ys=np.arange(Y0,Y1); v=-np.interp(ys,[447,500,560,760],[1.62,2.9,3.8,4.0]).astype(np.float32); PW=W+500
X=np.arange(PW,dtype=np.float32)[None]; acc=np.zeros((Y1-Y0,PW,3),np.float32); hole=np.ones((Y1-Y0,PW),bool); TI=np.zeros((Y1-Y0,PW),np.float32)
for i in sorted(range(N),key=lambda i:abs(i-60)):
    mx=(X+v[:,None]*i).astype(np.float32); my=np.repeat(ys[:,None],PW,1).astype(np.float32)
    k=cv2.remap(K[i].astype(np.uint8)*255,mx,my,cv2.INTER_NEAREST,borderValue=255)
    ok=(k==0)&hole&(mx>=3)&(mx<=W-4)
    if ok.any(): acc[ok]=cv2.remap(np.asarray(S[i]),mx,my,cv2.INTER_LINEAR)[ok]; hole[ok]=False; TI[ok]=i
def membrane(D,h,f):  # D conocido fuera de h; suave dentro (escala 1/f)
    hh,ww=h.shape; hs=cv2.resize(h.astype(np.uint8)*255,(ww//f,hh//f),interpolation=cv2.INTER_AREA)>0
    w=(~h).astype(np.float32); Ds=cv2.resize(D*w[...,None],(ww//f,hh//f),interpolation=cv2.INTER_AREA); ws=cv2.resize(w,(ww//f,hh//f),interpolation=cv2.INTER_AREA); Ds/=np.maximum(ws,1e-3)[...,None]; hs=ws<.999; hs=ws<.5
    a,b=hs.shape; idx=-np.ones((a,b),int); idx[hs]=np.arange(hs.sum()); n=hs.sum(); yy,xx=np.nonzero(hs); r=[];c=[];d=[];rhs=np.zeros((n,3)); deg=np.zeros(n)
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        y=yy+dy;x=xx+dx; ok=(y>=0)&(y<a)&(x>=0)&(x<b); me=np.arange(n)[ok]; y=y[ok];x=x[ok]; deg[me]+=1; inn=hs[y,x]; r.append(me[inn]);c.append(idx[y,x][inn]);d.append(-np.ones(inn.sum())); np.add.at(rhs,me[~inn],Ds[y,x][~inn])
    r.append(np.arange(n));c.append(np.arange(n));d.append(deg+1e-9)
    s=splu(coo_matrix((np.concatenate(d),(np.concatenate(r),np.concatenate(c))),shape=(n,n)).tocsc()); Ds[hs]=s.solve(rhs)
    up=cv2.resize(Ds.astype(np.float32),(ww,hh),interpolation=cv2.INTER_LINEAR); o=D.copy(); o[h]=up[h]; return o
SPOTS=((735,518,790,544),(352,670,372,688),)
if __name__=='__main__':
    hole[434-Y0:470-Y0,500:1745]=True
    big=hole.copy()
    for r in range(len(ys)):   # solo el hueco del fuselaje para los bordes
        pass
    vis=~hole; R_=len(ys); pw=2200
    # borde izq./der. del hueco en cada fila (el hueco grande del fuselaje)
    xl=np.full(R_,np.nan);xr=np.full(R_,np.nan)
    for r in range(R_):
        h=np.concatenate([[0],hole[r,120:1960].astype(int),[0]]); d=np.diff(h); s0=np.nonzero(d==1)[0]; e0=np.nonzero(d==-1)[0]
        if len(s0) and (e0-s0).max()>70: big_=(e0-s0)>70; xl[r]=s0[big_][0]+120; xr[r]=e0[big_][-1]-1+120
    g=np.isnan(xl); print('filas con hueco',ys[~g][0],ys[~g][-1])
    def gs(z): 
        z=z.copy(); q=np.isnan(z); z[q]=np.interp(np.nonzero(q)[0],np.nonzero(~q)[0],z[~q]); return cv2.GaussianBlur(z.reshape(-1,1).astype(np.float32),(1,0) if 0 else (1,31),6).ravel()
    WD=np.where(ys<452,26,240)
    ml=np.zeros((R_,3),np.float32); mr=ml.copy()
    for r in range(R_):
        if g[r]:
            q=acc[r][vis[r]]; ml[r]=mr[r]=q.mean(0) if len(q) else 0; continue
        a,b=int(xl[r]),int(xr[r]); A=acc[r,max(0,a-WD[r]):a][vis[r,max(0,a-WD[r]):a]]; B=acc[r,b+1:b+1+WD[r]][vis[r,b+1:b+1+WD[r]]]
        ml[r]=A.mean(0); mr[r]=B.mean(0)
    X1=np.arange(PW,dtype=np.float32)
    XL,XR=gs(xl),gs(xr)
    u=np.clip((X1[None]-xl[:,None])/np.maximum(xr-xl,1)[:,None],0,1); u=np.nan_to_num(u)[...,None]
    base=ml[:,None]*(1-u)+mr[:,None]*u
    rowsM=np.repeat(np.arange(R_,dtype=np.float32)[:,None],PW,1)
    fillv=np.where(vis[...,None],acc,base).astype(np.float32)
    def mir(E): return cv2.remap(fillv,(2*E[:,None]-X1[None]).astype(np.float32),rowsM,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    dl=mir(XL)-ml[:,None]; dr=mir(XR)-mr[:,None]
    sm=lambda z:z*z*(3-2*z)
    wl=sm(np.clip(1-(X1[None]-XL[:,None])/520,0,1)); wr=sm(np.clip(1-(XR[:,None]-X1[None])/420,0,1)); s=np.maximum(wl+wr,1)
    fy=(np.clip((ys-449)/14,0,1)*(1-.7*np.clip((ys-566)/14,0,1)))[:,None]  # por encima del horizonte, cielo liso
    Sx=base+(dl*(wl/s*fy)[...,None]+dr*(wr/s*fy)[...,None])
    D=np.where(hole[...,None],0,acc-Sx); mem=membrane(D,hole,3)
    out=acc.copy(); out[hole]=(Sx+mem)[hole]
    # costuras entre momentos distintos del vídeo: se rehacen 4 px a cada lado
    J=np.zeros(hole.shape,np.uint8); J[:,1:]|=(np.abs(np.diff(TI,axis=1))>4); J[1:]|=(np.abs(np.diff(TI,axis=0))>4); J[hole]=0
    J|=cv2.morphologyEx(hole.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8)); J[:300-0]*=1; J=cv2.dilate(J,np.ones((7,7),np.uint8)); J[:, :6]=0
    o8=np.clip(out,0,255).astype(np.uint8); q=cv2.inpaint(o8,J,5,cv2.INPAINT_TELEA); out[J>0]=q[J>0]
    o8=np.clip(out,0,255).astype(np.uint8); sp=np.zeros(hole.shape,np.uint8)
    for x0,y0,x1,y1 in SPOTS: sp[y0:y1,x0:x1]=1
    if sp.any(): q=cv2.inpaint(o8,sp,7,cv2.INPAINT_TELEA); out[sp>0]=q[sp>0]
    gn=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1.6,out.shape[:2]).astype(np.float32),(0,0),.9); out[hole]+=gn[hole][:,None]
    out=np.clip(out,0,255); np.save('pfull.npy',out.astype(np.float32)); cv2.imwrite('/tmp/pano.png',out.astype(np.uint8)[:, :2100])
