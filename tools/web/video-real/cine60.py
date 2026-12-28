# Avioneta real a 60 fps. python3 cine60.py prueba n… | python3 cine60.py parte k de
import cv2,numpy as np,subprocess,sys,math
from numpy.linalg import inv
from scipy.interpolate import CubicSpline,RBFInterpolator
from scipy.ndimage import gaussian_filter1d as g1
import mate3 as mt, noche_r as NO, cess
W,H=1920,1080; N,XF,MG,I0,VEL=480,150,60,60,.30; S0=1.22; CX,CY=703.,428.; F0,F1=40,269
cv3=lambda M:np.vstack([M,[0,0,1]]); A=np.array([cv3(a) for a in np.load('trk2.npz')['A']]); g=np.load('pan3g.npz'); Hr=g['Hr']; X0,Y0=int(g['X0']),int(g['Y0']); PAN=np.load('pan3.npy',mmap_mode='r'); SR=np.load('sr.npy',mmap_mode='r'); MAT=np.load('mate60s.npy'); LC=np.load('cola.npz')['L']; TB=np.float64([[1,0,230],[0,1,110],[0,0,1]]); COLA=np.array([TB@l@inv(TB) for l in LC])
xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); up=lambda q:cv2.resize(q,(W,H),interpolation=cv2.INTER_LINEAR); ss=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1)); s5=lambda t:(lambda q:q**3*(q*(6*q-15)+10))(np.clip(t,0,1))
def pr(M,x,y): M=M.astype(np.float32); d=M[2,0]*x+M[2,1]*y+M[2,2]; return (M[0,0]*x+M[0,1]*y+M[0,2])/d,(M[1,0]*x+M[1,1]*y+M[1,2])/d
# ---- cámara: horizonte nivelado, avión en su sitio ----
def sim(h):
    q=[(lambda v:v[:2]/v[2])(h@np.array([x,330,1.])) for x in(150,850)]; m=(q[0]+q[1])/2; d=q[1]-q[0]; a=math.atan2(d[1],d[0]); R=np.float64([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]]); M=np.eye(3); M[:2,:2]=R; M[:2,2]=m-R@np.array([500,330.]); return M
def suave(v,s): v=np.asarray(v,float); k=min(60,len(v)-2); a=2*v[:1]-v[1:k+1][::-1]; b=2*v[-1:]-v[-k-1:-1][::-1]; return g1(np.concatenate([a,v,b]),s,axis=0)[k:-k]
R_=range(F0,F1+1); SM=[sim(Hr[i]) for i in R_]; AR=np.array([inv(SM[i-F0])@A[i] for i in R_]); P=(AR@np.array([565,305,1.]))[:,:2]; ES=suave([math.sqrt(np.linalg.det(a[:2,:2])) for a in AR],16); PS=suave(P,11)
CA=[np.float64([[S0/e,0,CX-S0/e*p[0]],[0,S0/e,CY-S0/e*p[1]],[0,0,1]]) for e,p in zip(ES,PS)]; GG=np.array([CA[k]@inv(SM[k])@Hr[F0+k] for k in range(len(SM))]); GG/=GG[:,2:,2:]; MM=np.array([CA[k]@inv(SM[k])@A[F0+k] for k in range(len(SM))]); t_=np.arange(F0,F1+1)
sG=CubicSpline(t_,suave(GG,3.)); sM=CubicSpline(t_,suave(MM,1.0)); sL=CubicSpline(t_,suave(COLA,1.5))
# ---- forma del avión en cada instante (alas, cola): para que en el fundido las dos tomas tengan la misma silueta ----
FIJ=np.array([(352,318),(424,288),(446,263),(500,253),(560,268),(612,296),(600,332),(505,356),(430,356),(340,245),(345,380),(200,470),(700,450),(900,420)],float); WH=np.load('ruedas.npy'); RU=[[(383,417),(429,408),(376,393),(405,390)],[(494,413),(462,392),(518,392)],[(556,410),(588,383),(530,385),(560,378)]]
def forma(s):
    l=sL(s); t=lambda q:(np.c_[np.array(q,float),np.ones(len(q))]@l.T)[:,:2]; o=[mt.OX,mt.OY]; return np.r_[FIJ,mt.key(mt.ALA,s)+o,mt.key(mt.LEJ,s)+o,t([(757,303),(779,214),(819,214),(819,303),(735,223),(866,198),(775,235),(800,232),(812,262),(790,262),(770,285),(795,285),(700,303),(700,314),(815,235)]),*[np.array(q,float)+[np.interp(s,np.arange(40,270),WH[:,k,c]) for c in(0,1)] for k,q in enumerate(RU)]]
gx,gy=np.meshgrid(np.arange(100,1061,24.),np.arange(60,541,24.)); GP=np.stack([gx.ravel(),gy.ravel()],1)
def deforma(Qt,Qi,u,v):
    D=Qi-Qt
    if np.abs(D).max()<.05: return u,v
    f=RBFInterpolator(Qt+np.random.default_rng(0).normal(0,1e-3,Qt.shape),D,kernel='linear',smoothing=.6)(GP).reshape(gx.shape+(2,)).astype(np.float32); a,b=(u-100)/24,(v-60)/24; return u+cv2.remap(f[...,0],a,b,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),v+cv2.remap(f[...,1],a,b,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
# ---- rótulos ----
ref=cv2.imread('f/0091.png'); gr=cv2.cvtColor(ref,cv2.COLOR_BGR2GRAY); bh=cv2.morphologyEx(gr,cv2.MORPH_BLACKHAT,np.ones((11,11),np.uint8)); tr=np.zeros_like(gr)
for x0,y0,x1,y1,u in ((541,294,590,312,8),(556,272,590,297,11)): tr[y0:y1,x0:x1]=(bh[y0:y1,x0:x1]>u)*255
tr=cv2.dilate(tr,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))); tl=np.zeros_like(gr); tl[304:318,679:735]=255; U=np.float64([[1.5,0,.25],[0,1.5,.25],[0,0,1]])
im_,w_,base_=cess.texto('EC-SBF',9.,cess.fuente(),700); im_=cv2.GaussianBlur(im_,(0,0),3.2)
_c={}
def src(i):
    if i not in _c:
        for k in [k for k in _c if abs(k-i)>2 and len(_c)>5]: _c.pop(k)
        f=np.array(SR[i-F0]); S=(f.shape[1],f.shape[0]); m=np.maximum(cv2.warpPerspective(tr,U@A[i],S),cv2.warpPerspective(tl,U@A[i]@COLA[i-F0],S)); m=(m>90).astype(np.uint8); y,x=np.nonzero(m); a,b,c,d=y.min()-16,y.max()+16,x.min()-16,x.max()+16; a=max(a,0); f[a:b,c:d]=cv2.inpaint(f[a:b,c:d],m[a:b,c:d],4,cv2.INPAINT_TELEA); _c[i]=f
    return _c[i]
def capas(s): i=int(math.floor(s)); f=s-i; return [(i,1-f),(i+1,f)] if f>1e-3 else [(i,1.)]
RX,RY=slice(330,1290),slice(150,690)          # zona de salida del avión
def monta(tau):
    t=tau-N if tau>=N-MG else tau; ven=t<XF+MG; sb=I0+t*VEL
    if ven:
        sa=sb+N*VEL; e=float(s5((t+MG)/(XF+2*MG))); d=float(ss(t/XF)); L=[(i,c*(1-d),0) for i,c in capas(sa)]+[(i,c*d,1) for i,c in capas(sb)]
        q=np.float32([(x,y) for x in range(100,1500,200) for y in range(0,701,140)]); ap=lambda M:(lambda v:v[:,:2]/v[:,2:])(np.c_[q,np.ones(len(q))]@M.T); G,_=cv2.findHomography(q,(ap(sG(sa))*(1-e)+ap(sG(sb))*e).astype(np.float32)); M=sM(sa)*(1-e)+sM(sb)*e; Q=forma(sa)*(1-e)+forma(sb)*e; CL=sL(sa)*(1-e)+sL(sb)*e
    else: L=[(i,c,1) for i,c in capas(sb)]; G=sG(sb); M=sM(sb); Q=forma(sb); CL=sL(sb); e=1.
    L=[l for l in L if l[1]>1e-4]
    a,b=pr(inv(G),xx,yy); zx=(a-X0+.5)*1.5-.5; zy=(b-Y0+.5)*1.5-.5; ext=cv2.remap(PAN,zx,zy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    ur,vr=pr(inv(M),xx[RY,RX],yy[RY,RX]); FD=[];AV=[]
    for i,c,k in L:
        f=src(i); u,v=pr(Hr[i],a,b); live=cv2.remap(f,(u+.5)*1.5-.5,(v+.5)*1.5-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        p,q=pr(inv(A[i]),u,v); al=cv2.remap(MAT[i-F0],p-170,q-110,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT); hu=cv2.GaussianBlur(cv2.dilate((al>6).astype(np.uint8),cv2.getStructuringElement(2,(15,15))).astype(np.float32),(0,0),2.6)
        w=ss(np.minimum(np.minimum(u-3,1032-u)/60,(v-3)/26)).astype(np.float32)*(1-hu)
        lo=lambda z,s:cv2.GaussianBlur(cv2.resize(z,(240,135),interpolation=cv2.INTER_AREA),(0,0),s/8.); D=(live-ext)*w[...,None]; n=lo(D,30)+.02*lo(D,120)+.0004*lo(D,420); m=lo(w,30)+.02*lo(w,120)+.0004*lo(w,420); x=ext+up(n/np.maximum(m,1e-7)[...,None]); FD.append((live*w[...,None]+x*(1-w[...,None]),c,k))
        ui,vi=deforma(Q,forma(i),ur,vr); fu,fv=pr(A[i],ui,vi); im=cv2.remap(f,(fu+.5)*1.5-.5,(fv+.5)*1.5-.5,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); aa=cv2.remap(MAT[i-F0],ui-170,vi-110,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).astype(np.float32)/255; AV.append((im,np.clip(aa,0,1),c,k))
    # brillo y color igualados entre el final y el principio
    ks={k for *_,k in FD}; gan={0:1.,1:1.}
    if len(ks)==2:
        mu={k:sum(o.reshape(-1,3).mean(0)*c for o,c,z in FD if z==k)/sum(c for _,c,z in FD if z==k) for k in(0,1)}; ob=mu[0]*(1-e)+mu[1]*e; gan={k:(ob/mu[k]).astype(np.float32) for k in(0,1)}
    B=sum(o*gan[k]*c for o,c,k in FD); PM=sum(o*gan[k]*(z*c)[...,None] for o,z,c,k in AV); Z=np.clip(sum(z*c for _,z,c,_k in AV),0,1); IM=PM/np.maximum(Z,1e-3)[...,None]
    q,v=pr(inv(CL),ur,vr); tu=(731-q)*(w_/48.)+40; tv=base_+(v-(315.2-(q-683)*.012))*w_/48.; x=cv2.remap(im_,tu,tv,cv2.INTER_LINEAR)[...,None]*.66; IM=IM*(1-x)+np.float32([96,84,80])*x
    return B,IM,Z,a,b,ur,vr,M,Q
CUR=np.float32([1.16,1.15,1.10]); GRA=[(lambda q:q/q.std())(cv2.GaussianBlur(np.random.default_rng(50+i).normal(0,1,(H,W)).astype(np.float32),(0,0),.6)) for i in range(5)]
def fin(o,m,gk):
    r=np.random.default_rng(m); o=o+.28*(o-cv2.GaussianBlur(o,(0,0),1.1)); return np.clip(o[:,::-1]+np.roll(GRA[m%5],(int(r.integers(H)),int(r.integers(W))),(0,1))[...,None]*gk+.5,0,255).astype(np.uint8)
def luz(o,m,q):      # solo la verde de la punta derecha y su destello, uno por segundo
    e={0:1.,1:1.,2:.7,3:.35,4:.12,7:.6,8:.85,9:.5,10:.2}.get((m+40)%60,0.)
    def g(s,c,k):
        x,y=int(round(q[0])),int(round(q[1])); R=int(s*3.2)+2; a,b,c0,d=max(y-R,0),min(y+R,H),max(x-R,0),min(x+R,W); o[a:b,c0:d]+=(np.exp(-((xx[a:b,c0:d]-q[0])**2+(yy[a:b,c0:d]-q[1])**2)/(2*s*s))*k)[...,None]*np.float32(c)
    v=(70,255,70); g(2.,v,1.15*(1-.7*e)); g(2.,(150,150,150),.5*(1-.7*e)); g(8,v,.42); g(30,v,.10)
    if e: g(2.6,(255,250,244),2.2*e); g(11,(255,248,240),.8*e); g(46,(255,246,238),.24*e)
    return o
def par(m):
    B,IM,Z,a,b,ur,vr,M,Q=monta((m+T0)%N); z=Z[...,None]; cu=lambda o:(np.clip(o,0,255)/255)**CUR*255; B=cu(B); IM=cu(IM); D=B.copy(); D[RY,RX]=D[RY,RX]*(1-z)+IM*z
    K=NO.paisaje(B,a-X0,b-Y0); zn=z*ss((z-.12)/.6); K[RY,RX]=K[RY,RX]*(1-zn)+NO.avion(IM,ur,vr)*zn;     # de noche el borde se recorta algo más: la chapa clara delataría restos de cielo
    p=M@np.array([*Q[len(FIJ)+3],1.]); return (None if SOLO else fin(D,m,.55)),fin(luz(K,m,p[:2]/p[2]),m,.7)
# el reinicio cae donde el paisaje casi no se mueve y lejos del fundido
_v=[]
for t in range(XF+MG+10,N-MG-10): p=lambda s:(lambda q:q[:2]/q[2])(sG(s)@np.array([700,400,1.])); _v.append(np.hypot(*(p(I0+(t+1)*VEL)-p(I0+t*VEL))))
T0=XF+MG+10+int(np.argmin(g1(_v,6)))
SOLO='noche' in sys.argv[1:]      # python3 cine60.py parte k de noche: solo la versión de noche
if __name__=='__main__':
    if SOLO: sys.argv.remove('noche')
    if sys.argv[1]=='prueba':
        print('T0',T0,'velocidad px/f',round(min(_v),2),round(max(_v),2))
        for n in map(int,sys.argv[2:]): d,k=par(n); d is None or cv2.imwrite(f'c{n}.png',d); cv2.imwrite(f'k{n}.png',k)
    else:
        k,de=int(sys.argv[2]),int(sys.argv[3]); r=range(N*k//de,N*(k+1)//de); ff=[subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 60 -i - -c:v libx264 -preset ultrafast -qp 6 -pix_fmt yuv444p -threads 1 {n}60_{k}.mkv'.split(),stdin=subprocess.PIPE) for n in(('noche',) if SOLO else ('dia','noche'))]
        for m in r:
            for q,o in zip(ff,[z for z in par(m) if z is not None]): q.stdin.write(cv2.cvtColor(o,cv2.COLOR_BGR2RGB).tobytes())
        for q in ff: q.stdin.close(); q.wait()
