import cv2,numpy as np,sys
from mask import P
from scipy.sparse import coo_matrix; from scipy.sparse.linalg import splu
from scipy.ndimage import gaussian_filter1d as g1
cv2.setNumThreads(2)
N=121; H,W=1080,1920
F=[cv2.imread('/tmp/kv/f%04d.png'%(i+1)) for i in range(N)]
pl=np.load('pl.npy')[:,:,:2]; L,R,M,B=[g1(np.interp(np.arange(N),np.arange(0,121,4),z),1.5) for z in np.load('dy.npy')]
pl=g1(pl,.7,axis=0)
xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
gear=[np.array(q,float) for q in ([(1026,606),(1130,606),(1130,716),(1026,716)],[(1510,573),(1570,573),(1570,676),(1510,676)])]
def sim(i):  # semejanza del avión f61 -> fotograma i
    a=np.array([1592.,487]);b=np.array([441.,392]);A=a+pl[i,0];Bb=b+pl[i,1]
    z=complex(*(A-Bb))/complex(*(a-b)); return z,complex(*A)-z*complex(*a)
def tr(Q,i):
    z,o=sim(i); q=(Q[:,0]+1j*Q[:,1])*z+o; return np.stack([q.real,q.imag],1)
OFF=0
S=np.zeros((N,H,W,3),np.uint8); K=np.zeros((N,H,W),np.uint8)
for i in range(N):
    m=np.zeros((H,W),np.uint8)
    for Q in [P]+gear: cv2.fillPoly(m,[np.round(tr(Q,i)).astype(np.int32)],255)
    cv2.rectangle(m,(int(tr(np.array([[262.,206]]),i)[0,0])-8,int(tr(np.array([[262.,206]]),i)[0,1])-6),(int(tr(np.array([[280.,206]]),i)[0,0]),int(tr(np.array([[280.,206]]),i)[0,1])+8),255,-1)
    for x0,y0,x1,y1 in ((810,328,842,344),(878,392,908,405),(360,550,436,572),(1475,412,1486,420)):
        q=tr(np.array([[x0,y0],[x1,y1]],float),i); cv2.rectangle(m,tuple(int(z) for z in q[0]),tuple(int(z) for z in q[1]),255,-1)
    m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29)))
    sl=(R[i]-L[i])/1690.; mid=L[i]+sl*(1000-140)
    a=(mid+M[i])/2
    dy=a+sl*(xx-1000)+(474-447-.0185*(xx+1.62*i))+(B[i]-M[i])*np.clip((yy-780)/120,0,1.15)
    S[i]=cv2.remap(F[i],xx,yy+dy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); K[i]=cv2.remap(m,xx,yy+dy.astype(np.float32),cv2.INTER_LINEAR)
del F; K=(K>10)
np.save('S.npy',S)
np.save('K.npy',K)
