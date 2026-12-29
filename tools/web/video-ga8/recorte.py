# Avioneta GA8 del clip 4K: recorte limpio, sin matrícula ni rótulo ni palas; EC-SBF y franja dorada. Coordenadas del recorte (origen 880,400 del 4K)
import cv2,numpy as np,sys
OX,OY,CW,CH=480,400,2260,960
I=cv2.imread('/tmp/gv/k01.png')[OY:OY+CH,OX:OX+CW].astype(np.float32); yy,xx=np.mgrid[0:CH,0:CW].astype(np.float32)
o=lambda *p:np.array([(x+420,y+60) for x,y in p],np.int32)      # puntos medidos sobre c1.jpg (900,460)
def poly(*p): m=np.zeros((CH,CW),np.uint8); cv2.fillPoly(m,[o(*p)],255,cv2.LINE_AA); return m.astype(np.float32)/255
# --- cielo: superficie suave ajustada a lo que seguro es cielo
sky=((I[...,0]-I[...,2]>62)&(yy<770)).astype(np.uint8); sky=cv2.erode(sky,np.ones((9,9),np.uint8))>0
u,v=xx/CW*2-1,yy/800*2-1; B=np.stack([u**i*v**j for i in range(5) for j in range(5-i)],-1); s=np.flatnonzero(sky.ravel())[::37]; K=B.reshape(-1,B.shape[-1])
co,_a,_b,_c=np.linalg.lstsq(K[s],I.reshape(-1,3)[s],rcond=None); r=np.abs(K[s]@co-I.reshape(-1,3)[s]).max(1); s=s[r<14]; co,*_=np.linalg.lstsq(K[s],I.reshape(-1,3)[s],rcond=None); S=(K@co).reshape(CH,CW,3).astype(np.float32); print('cielo, error',np.abs(K[s]@co-I.reshape(-1,3)[s]).mean().round(2))
d=np.sqrt((((I-S)*np.float32([1.,.8,1.1]))**2).sum(-1)); a=np.clip((d-13)/34,0,1); a[yy>788]=0
# --- ruedas: contra la hierba, a mano
el=np.zeros((CH,CW),np.uint8)
for (x,y),(rx,ry) in (((919,794),(64,65)),((1046,785),(59,61)),((1494,758),(48,50))): cv2.ellipse(el,((x+420)*16,(y+60)*16),(rx*16,ry*16),0,0,360,255,-1,cv2.LINE_AA,4)
W=el.astype(np.float32)/255
for p in (((905,668),(948,668),(946,735),(906,735)),((972,685),(1012,690),(1045,772),(1018,775)),((1430,610),(1470,600),(1494,760),(1470,765))): W=np.maximum(W,poly(*p)*(yy>770))
a=np.where(yy>784,W,np.maximum(a,W*(W>.5)))
np.save('/tmp/av/a0.npy',a.astype(np.float32)); np.save('/tmp/av/S.npy',S)
if __name__=='__main__':
    c=np.where(((xx//24+yy//24)%2)[...,None]>0,90,60).astype(np.float32)*np.float32([1,.6,1.8])
    z=c*(1-a[...,None])+I*a[...,None]; cv2.imwrite('/tmp/av/v0.jpg',z,[1,93])
