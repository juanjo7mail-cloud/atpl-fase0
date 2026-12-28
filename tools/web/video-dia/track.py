import cv2,numpy as np
G=np.load('/tmp/kv/G.npy'); N=len(G)
def sub(r,p):
    def q(a,b,c): d=a-2*b+c; return 0 if abs(d)<1e-9 else .5*(a-c)/d
    x,y=p; h,w=r.shape
    return (x+(q(r[y,x-1],r[y,x],r[y,x+1]) if 0<x<w-1 else 0), y+(q(r[y-1,x],r[y,x],r[y+1,x]) if 0<y<h-1 else 0))
def tm(a,b,x0,x1,y0,y1,rx,ry):
    g=lambda z:cv2.GaussianBlur(z,(0,0),1.2); X0=max(0,x0-rx);X1=min(1920,x1+rx);Y0=max(0,y0-ry)
    r=cv2.matchTemplate(g(b[Y0:y1+ry,X0:X1]),g(a[y0:y1,x0:x1]),cv2.TM_CCOEFF_NORMED);_,m,_,p=cv2.minMaxLoc(r);s=sub(r,p);return s[0]+X0-x0,s[1]+Y0-y0,m
# avión respecto al 60
pl=[]
g=(0,0); 
for i in range(N): 
    d=[tm(G[60],G[i],x0,x1,y0,y1,45,55) for x0,x1,y0,y1 in ((1450,1735,400,575),(262,620,205,580))]; pl.append(d)
pl=np.array(pl); print('avion morro/cola'); print(np.round(pl[::12,:,:2].reshape(-1,4),1), pl[:,:,2].min(0))
# fondo: desplazamiento vertical (cámara) encadenado cada 4 fotogramas
def chain(x0,x1,y0,y1,rx):
    y=0;out=[0.];xs=[0.]
    for i in range(0,N-1,4):
        dy=int(round(y)); d=tm(G[i],G[i+4],x0,x1,y0+dy,y1+dy,rx,10); y+=d[1]; out.append(y); xs.append(d[0])
    return np.array(out),np.array(xs)
L=chain(50,230,415,470,22);R=chain(1775,1890,480,590,40);M=chain(500,1500,740,800,50);B=chain(500,1500,880,960,80)
for n,z in (('izq',L),('der',R),('760',M),('920',B)): print(n,np.round(z[0],1).tolist()); print('   vx/f',np.round(z[1][1:]/4,1).tolist())
np.save('pl.npy',pl); np.save('dy.npy',np.array([L[0],R[0],M[0],B[0]]))
