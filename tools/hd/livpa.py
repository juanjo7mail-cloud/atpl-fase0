# Librea propia de la PA-28 (base: textura del modelo PA28-Warrior, GPLv2): sin matrícula, azul marino y ámbar
from PIL import Image, ImageDraw, ImageFont, ImageFilter; import numpy as np, glob
B='/home/claude/ext/PA28-Warrior/Models/'; im=Image.open(B+'Liveries/N47508.png').convert('RGBA'); w=Image.new('RGBA',im.size,(236,238,240,255)); w.alpha_composite(im); a=np.array(w.convert('RGB')).astype(np.float32)
mx,mn=a.max(2),a.min(2); sat=mx-mn; k=(sat>40)&(a[...,2]>150); a[k]=a[k]*0+np.array([16,48,112]); dk=(a[...,2]>a[...,0]+18)&(mx<90)
a[dk]=np.array([214,132,24])   # filete inferior ámbar
o=Image.fromarray(a.astype(np.uint8)); f=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True),key=lambda p:('Italic' in p or 'Oblique' in p,'Sans' not in p,len(p)))[0],40)
import cv2; A=np.array(o)
for x0,x1,y0,y1 in ((1060,1425,520,592),(575,935,1121,1194)):   # matrícula fuera, solo donde hay letras negras
    R=A[y0:y1,x0:x1]; g=(R.max(2)<150)&(R.max(2).astype(int)-R.min(2)<30); g=cv2.dilate(g.astype(np.uint8),np.ones((11,11))); A[y0:y1,x0:x1]=cv2.inpaint(R,g,7,cv2.INPAINT_TELEA)
o=Image.fromarray(A); t='STUDY BEFORE FLIGHT'
for X,Y in ((1165,408),(515,1010)):   # rótulo detrás de las ventanillas, sobre el filete
    L=Image.new('L',(720,60),0); D=ImageDraw.Draw(L); q=4
    for c in t: D.text((q,4),c,font=f,fill=255); q+=f.getlength(c)+6
    L=L.crop((0,0,int(q)+4,60)); L=L.resize((375,int(60*375/L.width*1.12)),Image.LANCZOS); o.paste(Image.new('RGB',L.size,(14,38,92)),(X,Y),L)
o.save('/home/claude/hero3/pa28.png')
