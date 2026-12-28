# Fusión de 7 fotogramas alineados (paisaje por homografía, avión por su propia afín) a 1,5x
import cv2,numpy as np,sys
from multiprocessing import Pool
from numpy.linalg import inv
z=np.load('trk2.npz');A=z['A'];H=z['H'];MAT=np.load('mate.npy') ; cv3=lambda M:np.vstack([M,[0,0,1]]); U=1.5; SW,SH=1554,1400; K=np.float64([[1/U,0,.5/U-.5],[0,1/U,.5/U-.5],[0,0,1]]); I0=40;N=230
def una(i):
    cv2.setNumThreads(1); fl=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP; O=np.lib.format.open_memmap('sr.npy',mode='r+'); rd=lambda j:cv2.imread('f/%04d.png'%(j+1))
    c=cv2.warpPerspective(rd(i),K,(SW,SH),flags=fl,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); cb=cv2.GaussianBlur(c,(0,0),2.2)
    T=np.float64([[1,0,170],[0,1,110],[0,0,1]]); al=cv2.warpPerspective(MAT[i-40],inv(K)@cv3(A[i])@T,(SW,SH),flags=cv2.INTER_LINEAR).astype(np.float32)/255; al=np.clip(cv2.GaussianBlur(cv2.dilate(al,np.ones((5,5))),(0,0),1.5),0,1)[...,None]
    r=[]
    for avion in(0,1):
        s=c.copy(); w=np.ones(c.shape[:2],np.float32)
        for j in range(i-3,i+4):
            if j==i or not 0<=j<270: continue
            M=(cv3(A[j])@inv(cv3(A[i])) if avion else H[j]@inv(H[i]))@K; q=cv2.warpPerspective(rd(j),M,(SW,SH),flags=fl,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
            d=np.abs(cv2.GaussianBlur(q,(0,0),2.2)-cb).max(2); k=np.exp(-(d/(9. if avion else 11.))**2)*np.exp(-((j-i)/3.2)**2); s+=q*k[...,None]; w+=k
        r.append(s/w[...,None])
    o=r[0]*(1-al)+r[1]*al; o=o+.55*(o-cv2.GaussianBlur(o,(0,0),1.3)); lo=cv2.erode(o*0+c,np.ones((5,5)))-6; hi=cv2.dilate(c,np.ones((5,5)))+6; O[i-I0]=np.clip(np.clip(o,lo,hi)+.5,0,255).astype(np.uint8); return i
if __name__=='__main__':
    if len(sys.argv)>1: L=[int(a) for a in sys.argv[1:]]
    else: L=range(I0,I0+N)
    if len(sys.argv)==1 or not __import__('os').path.exists('sr.npy'): np.lib.format.open_memmap('sr.npy',mode='w+',dtype=np.uint8,shape=(N,SH,SW,3)).flush()
    with Pool(2) as P:
        for i in P.imap_unordered(una,L): pass
