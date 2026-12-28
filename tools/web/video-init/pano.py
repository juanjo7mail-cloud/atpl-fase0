# Panorama cilíndrico de cielo y campo a partir del clip de la Cessna (sin avión ni marcas)
import cv2,numpy as np
from cil import T,cy,N,HZ
from scipy.ndimage import gaussian_filter1d as g1
f=1500.; tk=np.arange(0,N,8); 
sx=[0.];sy=[0.]; gb=[(468,490),(490,520),(520,560),(560,610),(610,660),(660,718)]; g=[[0.] for _ in gb]; gy=[0.]
for P,Q in T:
    a=cy(P,f);d=cy(Q,f)-a; k=P[:,1]<440; m=np.median(d[k],0); k2=k&(np.abs(d-m).max(1)<1.5); m=d[k2].mean(0); sx.append(sx[-1]+m[0]); sy.append(sy[-1]+m[1])
    for j,(u,v) in enumerate(gb):
        k=(P[:,1]>=u)&(P[:,1]<v); g[j].append(g[j][-1]+np.median(d[k,0]))
    k=P[:,1]>470; gy.append(gy[-1]+np.median(d[k,1]))
t=np.arange(N); S=np.interp(t,tk,sx); SY=np.interp(t,tk,sy); GY=np.interp(t,tk,gy); print('giro',S[-1],'vert cielo',SY[-1],'suelo',GY[-1]); print('suelo-cielo',[round(q[-1]-sx[-1],1) for q in g])
hb=np.array([(u+v)/2 for u,v in gb])-HZ; rel=np.array([np.array(q)-np.array(sx) for q in g]); w=(rel*hb[:,None]).sum(0)/(hb**2).sum()   # rel = w(t)*(h-HZ)
print('ajuste lineal, error', np.abs(rel-w[None]*hb[:,None]).max()); W=np.interp(t,tk,w)
F=[cv2.imread('/tmp/c/f%04d.png'%(i+1)).astype(np.float32) for i in range(0,N,2)]; tt=list(range(0,N,2))
X0=-620; PW=1720; hs=np.arange(-HZ,722-HZ,dtype=np.float32); X=np.arange(PW,dtype=np.float32)+X0
def build(suelo,ref):
    num=np.zeros((len(hs),PW,3),np.float32);den=np.zeros((len(hs),PW),np.float32)
    for i,im in zip(tt,F):
        off=S[i]+(W[i]*hs[:,None] if suelo else 0); xc=X[None]+off; xc=np.broadcast_to(xc,(len(hs),PW)).astype(np.float32)
        th=xc/f; mx=(640+f*np.tan(th)).astype(np.float32); my=(HZ+(hs[:,None]+(GY[i] if suelo else SY[i]))/np.cos(th)).astype(np.float32)
        e=np.minimum(np.minimum(mx-3,1276-mx),np.minimum(my-1,717-my)); ok=e>0; e=np.clip(e/60,0,1)
        for (a,b,c,d) in ((-60,-60,76,76),(1078,656,1272,712))+(() if suelo else ((534,188,1184,492),)):
            q=np.maximum(np.maximum(a-mx,mx-c),np.maximum(b-my,my-d)); ok&=q>0; e=np.minimum(e,np.clip(q/26,0,1))
        if suelo: # ruedas que rozan el horizonte al principio
            q=np.maximum(np.maximum(534-mx,mx-900),my-492); ok&=q>0; e=np.minimum(e,np.clip(q/12,0,1))
        we=np.where(ok,(e+1e-3)*np.exp(-abs(i-ref)/7.),0).astype(np.float32); num+=cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)*we[...,None]; den+=we
    return num/np.maximum(den,1e-12)[...,None],den<=1e-12
C,hc=build(False,60); Gd,hg=build(True,84)
np.savez('pano.npz',C=C,hc=hc,G=Gd,hg=hg,X0=X0); a=np.where(hc[...,None],(255,0,255),C); b=np.where(hg[...,None],(255,0,255),Gd); y=int(HZ); cv2.imwrite('/tmp/m.png',np.vstack([a[:y+20],b[y-10:]]).clip(0,255).astype(np.uint8))
