# Rótulo «Study Before Flight» pintado sobre el fuselaje (coordenadas del fotograma 61)
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
def marca(A,x1=1507.,cap=32.,tinta=(58,26,10)):
    K=8; f=ImageFont.truetype(F,int(round(cap/.727*K))); t='Study Before Flight'; w=int(f.getlength(t)); asc=int(cap*K*1.12); de=int(cap*K*.32)
    im=Image.new('L',(w+40,asc+de)); ImageDraw.Draw(im).text((20,asc),t,font=f,fill=255,anchor='ls'); im=np.asarray(im,np.float32)/255; im=cv2.GaussianBlur(im,(0,0),K*.55)
    x0=x1-w/K; H,W=A.shape[:2]; xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
    top=429.7-.0379*(xx-1160); R=91.5; cy=top+R          # cilindro: borde superior y radio
    s=np.clip((cy-yy)/R,-.999,.999); th=np.arcsin(s)
    base=466.5-.0418*(xx-1230); tb=np.arcsin(np.clip((cy-base)/R,-.99,.99))   # línea base paralela a las ventanillas
    v=asc-(th-tb)*R*K; u=(xx-x0)*K+20
    m=cv2.remap(im,u.astype(np.float32),v.astype(np.float32),cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderValue=0); m[yy<top+2]=0
    A=A.astype(np.float32); L=A.mean(2,keepdims=True)
    # pintura: color por la luz que recibe esa chapa + un poco del brillo del cielo
    ink=np.float32(tinta)*(L/118.)+A*.10
    return np.clip(A*(1-m[...,None]*.93)+ink*m[...,None]*.93,0,255).astype(np.uint8),x0
if __name__=='__main__':
    A=cv2.imread('/tmp/kv/f0061.png'); B,x0=marca(A); print('x0',x0); cv2.imwrite('/tmp/z.png',cv2.resize(B[390:600,900:1760],None,fx=2.2,fy=2.2,interpolation=cv2.INTER_CUBIC))
    s=cv2.GaussianBlur(B,(0,0),.83); s=cv2.resize(s[180:690,240:1760],None,fx=.435,fy=.435,interpolation=cv2.INTER_LINEAR); cv2.imwrite('/tmp/z1.png',cv2.resize(s,None,fx=2.5,fy=2.5,interpolation=cv2.INTER_CUBIC))
