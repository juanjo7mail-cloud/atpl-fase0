"""Librea propia sobre la plantilla del A320neo de FlightGear: imprimación -> pintura, sin matrícula ni marcas de aerolínea. Salidas: fus.png (color) y win.png (ventanillas encendidas)."""
from PIL import Image, ImageDraw, ImageFont; import numpy as np, cv2
S='/home/claude/ext/A320-family/Models/'; a=np.asarray(Image.open(S+'Fuselage/res/Fuse-Main.png').convert('RGB')).astype(np.float32); H=1766
lum=a@np.array([.3,.59,.11],np.float32); sat=a.max(2)-a.min(2); o=a.copy()
base=cv2.medianBlur(lum.astype(np.uint8),5).astype(np.float32); big=cv2.medianBlur(cv2.resize(lum,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.uint8),31); big=cv2.resize(big,(4096,4096),interpolation=cv2.INTER_LINEAR).astype(np.float32)
# clases de imprimación: color de paleta mas cercano
pal=np.array([[174,174,122],[130,134,94],[154,154,110],[170,158,118],[138,130,94],[98,138,162],[178,154,110],[202,174,126],[170,170,118],[106,110,78],[142,146,102],[160,144,106]],np.float32); d=np.full(lum.shape,1e9,np.float32); r=np.ones_like(lum)
for p in pal:
    # admite sombreado: mismo tono, distinta luz
    k=lum/(p@np.array([.3,.59,.11])); e=np.abs(a/np.maximum(k,.05)[...,None]-p).sum(2)+np.abs(k-1)*60; m=e<d; d[m]=e[m]; r[m]=k[m]
prim=(sat>16)&(d<70)
Y=np.arange(4096)[:,None]*np.ones((1,4096)); fus=Y<H
W=np.zeros_like(a); W[:]=(236,238,240); G=np.zeros_like(a); G[:]=(176,181,186); tgt=np.where(fus[...,None],W,G)
det=np.clip(r,.35,1.06); det=1-(1-det)*1.5; det=np.clip(det,.25,1.03); o[prim]=(tgt*det[...,None])[prim]
# manchas negras grandes (radomo, panza)
blk=((lum<14)).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(blk)
for i in range(1,n):
    if st[i,4]>16000: m=cv2.dilate((lb==i).astype(np.uint8),np.ones((5,5)))>0; o[m]=np.where(fus[...,None],W,G)[m]
# halos rojizos alrededor del estabilizador y bordes de clase
hal=(sat>16)&~prim&(np.abs(lum-big)<22)&~((a[...,0]>170)&(a[...,1]<95)); o[hal]=(tgt*np.clip(lum/np.maximum(big,1),.8,1.03)[...,None])[hal]
o[(np.arange(4096)[None,:]<140)&fus&(lum<200)]=(236,238,240)
# matrícula de la plantilla fuera
for x0,x1,y0,y1 in ((2648,2856,450,506),(2648,2856,1266,1322)): o[y0:y1,x0:x1]=(236,238,240)
im=Image.fromarray(np.clip(o,0,255).astype(np.uint8)); im.save('fus_base.png')
f=ImageFont.truetype(sorted(__import__('glob').glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True),key=lambda p:('Italic' in p or 'Oblique' in p,'Sans' not in p,len(p)))[0],96)
t='STUDY BEFORE FLIGHT'; w=f.getlength(t)+18*len(t); L=Image.new('L',(int(w)+70,130),0); D=ImageDraw.Draw(L); x=6
for c in t: D.text((x,8),c,font=f,fill=255); x+=f.getlength(c)+18
L=L.transform(L.size,Image.AFFINE,(1,.18,-12,0,1,0),Image.BICUBIC); L=L.resize((int(L.width*.80),int(L.height*.80)),Image.LANCZOS)
navy=Image.new('RGB',L.size,(10,34,92)); X0=760
im.paste(navy,(X0,268),L); im.paste(Image.new('RGB',L.size,(10,34,92)),(X0,1496-L.height),L.transpose(Image.ROTATE_180)); im.save('fus.png')
# ventanillas: rectángulos oscuros en las dos filas
wn=np.zeros((4096,4096),np.uint8); rng=np.random.default_rng(3)
for y0,y1 in ((370,424),(1346,1402)):
    b=(lum[y0:y1]<120).astype(np.uint8); b=cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((9,9))); n,lb,st,_=cv2.connectedComponentsWithStats(b)
    for i in range(1,n):
        x,y,w,h,s=st[i]
        if 14<w<40 and h>24 and 640<x<3040: cv2.ellipse(wn,(x+w//2,y0+y+h//2),(max(3,w//2-4),max(4,h//2-4)),0,0,360,int(rng.choice([255,235,205,150,40],p=[.34,.26,.18,.10,.12])),-1)
cv2.imwrite('win.png',cv2.GaussianBlur(wn,(5,5),0)); print((wn>0).sum()); im.resize((1600,1600)).save('/tmp/a.png')
