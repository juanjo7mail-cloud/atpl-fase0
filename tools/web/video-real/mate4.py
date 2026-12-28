# silueta estable: media de ±6 fotogramas alineados por la forma del avión, más la hélice
import cv2,numpy as np,sys
from multiprocessing import Pool
m0=np.load('mate.npy'); m1=np.load('mate60.npy')
import cine60 as c
u,v=np.meshgrid(np.arange(800,dtype=np.float32)+170,np.arange(350,dtype=np.float32)+110)
def una(i):
    cv2.setNumThreads(1); Q=c.forma(i); s=np.zeros((350,800),np.float32); w=0
    for j in range(max(40,i-6),min(270,i+7)):
        k=np.exp(-((j-i)/4.)**2); a,b=c.deforma(Q,c.forma(j),u,v); s+=k*cv2.remap(m0[j-40],a-170,b-110,cv2.INTER_LINEAR).astype(np.float32); w+=k
    s=cv2.GaussianBlur(s/w/255,(0,0),.7); s=np.clip((s-.5)*1.9+.5,0,1); p=m1[i-40].astype(np.float32)/255*(m1[i-40]>m0[i-40]); return (np.maximum(s,p)*255).astype(np.uint8)
if __name__=='__main__':
    k=int(sys.argv[1]); np.save(f'm60_{k}.npy',np.array([una(i) for i in range(40+115*k,155+115*k)]))
