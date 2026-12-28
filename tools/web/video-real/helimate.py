# añade la hélice (solo por diferencia real con el paisaje) a la silueta
import cv2,numpy as np
from multiprocessing import Pool
import mate3 as mt
Zp=cv2.GaussianBlur(mt.pol([mt.R([(326,240),(372,240),(378,300),(372,388),(326,388),(312,320)])]).astype(np.float32)/255,(0,0),4)
if __name__=='__main__':
    m=np.load('mate.npy')
    with Pool(2) as P: r=P.map(mt.una,range(40,270),chunksize=8)
    o=[]
    for k in range(len(m)): d=r[k][0]; p=np.clip((cv2.GaussianBlur(d,(0,0),.7)-30)/60,0,1)*Zp; o.append(np.maximum(m[k],(p*255).astype(np.uint8)))
    np.save('mate60.npy',np.array(o))
