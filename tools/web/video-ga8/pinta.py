# Limpieza de rótulos, franja dorada, EC-SBF y separación del cielo. Salida: av.npz (RGBA premultiplicado a 2/3 del 4K) y máscaras de ventanas
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
import recorte as R
ALA_=(338.,300.,150.,.50)   # plumas: centro x, y, alto e inclinación
CAPO=(1868.,512.,38.,-.03)   # SBF del capó: centro x, y, alto y pendiente (None = sin letras)
I=R.I.copy(); CH,CW=R.CH,R.CW; a=np.load('/tmp/av/a0.npy'); S=np.load('/tmp/av/S.npy'); yy,xx=R.yy,R.xx
ss_=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
P=lambda *p:(lambda m:(cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA),m)[1].astype(np.float32)/255)(np.zeros((CH,CW),np.uint8))
# fuera: bruma del horizonte bajo la cola, manga de viento y palas
a*=1-P((0,590),(150,590),(285,606),(284,632),(296,664),(470,674),(492,732),(640,735),(752,731),(1032,784),(1262,784),(1262,960),(0,960))
a[:,:170]=0; a[160:202,170:204]=0
a*=1-P((2040,280),(2110,280),(2094,490),(2062,488)); a*=1-P((2076,560),(2090,556),(2160,720),(2110,815),(2086,700))*1; a*=1-P((2078,556),(2098,552),(2130,640),(2090,640))
# ---- rótulos y bandera
L=I.mean(-1); m=np.zeros((CH,CW),np.uint8)
z=P((320,300),(385,250),(530,390),(490,445))*(L<196); m|=(z>.5).astype(np.uint8)
z=P((592,570),(890,538),(895,622),(600,655))*(L<150); m|=(z>.5).astype(np.uint8)
m=cv2.dilate(m,cv2.getStructuringElement(2,(15,15))); 
b=cv2.inpaint(np.clip(I,0,255).astype(np.uint8),m,9,cv2.INPAINT_TELEA).astype(np.float32); g=cv2.GaussianBlur(b,(0,0),9); w=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.5)[...,None]
rg=np.random.default_rng(3); gr=cv2.GaussianBlur(rg.normal(0,1,(CH,CW)).astype(np.float32),(0,0),1.3); gr=gr/gr.std()*1.6; I=I*(1-w)+(g*.7+b*.3+gr[...,None])*w
q=cv2.GaussianBlur(P((203,178),(300,178),(300,250),(222,250)),(0,0),5)[...,None]; I=I*(1-q)+(I[300:330,290:320].mean((0,1))+gr[...,None])*q
# ---- franja dorada: pintura multiplicada por la luz real de la chapa (respeta sombras y brillos), por detrás del montante
xs=np.arange(CW,dtype=np.float32); K=np.array([(500,650),(620,662),(760,669),(950,669),(1150,662),(1400,650),(1700,628),(1880,603),(1990,578),(2060,552)],float)
from numpy.polynomial import chebyshev as Ch
c=Ch.chebfit(K[:,0]/1200-1,K[:,1],5); yc=Ch.chebval(xs/1200-1,c).astype(np.float32)[None]; t=np.clip((xs-505)/260,0,1)*np.clip((2052-xs)/200,0,1); t=(t**.6)[None]
band=lambda y,h:np.clip(.5+(h*t/2-np.abs(yy-y))/1.4,0,1)*(t>.02)
mont=P((1366,392),(1404,386),(1518,700),(1474,712)); fus=(1-mont)*(a>.98)
W0=np.float32([206,226,230]); 
for y,h,col,k in ((yc,21,(38,140,205),.93),(yc+20,5.5,(30,104,160),.9)):
    q=(band(y,h)*fus*k)[...,None]; I=I*(1-q)+np.minimum(I/W0,1.12)*np.float32(col)*q
# ---- EC-SBF donde estaba G-HTFU, con su misma inclinación
f=ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/roboto/Roboto[wdth,wght].ttf',400); print([a['name'] for a in f.get_variation_axes()]); f.set_variation_by_axes([600,88] if b'eight' in f.get_variation_axes()[0]['name'] else [88,600]); im=Image.new('L',(2600,620),0); d=ImageDraw.Draw(im); x=60
for ch in 'EC-SBF': d.text((x,60),ch,font=f,fill=255); x+=d.textlength(ch,font=f)+26
T=np.array(im); ys,xs_=np.nonzero(T>128); x0,x1,y0,y1=xs_.min(),xs_.max(),ys.min(),ys.max(); H=71.; sc=H/(y1-y0); wd=(x1-x0)*sc; print('ancho rótulo',wd)
sx=min(1.,292/wd)*sc; ang=-.108
T=cv2.GaussianBlur(T,(0,0),2.2); M=np.float64([[sx,-0.02*sc,604-x0*sx],[ang*sx,sc,646-(y1*sc)-x0*sx*ang]]); T=cv2.warpAffine(T,M,(CW,CH),flags=cv2.INTER_AREA).astype(np.float32)/255
q=(np.clip(T,0,1)*.94)[...,None]; I=I*(1-q)+(I/W0)*np.float32([34,31,30])*q
# ---- librea SBF: las tres plumas del logotipo en la deriva y las letras en el capó. Pintura multiplicada por la luz de la chapa, como la franja
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../video-dia')); import emblema as E; E.H,E.W=CH,CW
def capo(x,y,alto,s):   # letras y filo dorado, paralelos a la franja
    k=alto/15.96; f=lambda z:np.stack([x+(z[:,0]-55.6)*k,y+(z[:,0]-55.6)*k*s+(z[:,1]-20)*k],1); return E.llena(E.trazos(E.LET),f)
q=(E.ala(*ALA_)*.95)[...,None]; I=I*(1-q)+np.minimum(I/W0,1.10)*np.float32([44,24,205])*q
if CAPO: q=(capo(*CAPO)*.94)[...,None]; I=I*(1-q)+np.minimum(I/W0,1.1)*np.float32([72,40,18])*q
# ---- ventanas: el azul de fuera se vuelve cristal
win=np.maximum.reduce([P((912,530),(990,518),(992,608),(918,614)),P((1006,515),(1110,502),(1114,600),(1012,610)),P((1138,500),(1284,482),(1288,578),(1144,594)),P((1322,482),(1474,464),(1478,560),(1330,572)),P((1500,460),(1570,440),(1620,478),(1652,530),(1632,560),(1508,570)),P((1596,430),(1738,482),(1702,508),(1660,508))])
blue=np.clip((I[...,0]-I[...,2]-22)/40,0,1)*np.clip((L-95)/60,0,1)*win; blue=cv2.GaussianBlur(blue,(0,0),1.5); vid=np.clip(np.maximum(blue,(1-a)*win),0,1)
al=np.where(win>.02,np.maximum(a*(1-vid),.42*win+a*(1-win)),a); 
# color propio en los bordes (se resta el cielo) y cristal gris neutro
C=np.clip((I-(1-a[...,None])*S)/np.maximum(a,.12)[...,None],0,255); C=C*(1-vid[...,None])+np.float32([120,116,108])*vid[...,None]
core=(a>.97).astype(np.uint8); core=cv2.erode(core,np.ones((5,5),np.uint8)); _,lab=cv2.distanceTransformWithLabels(1-core,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); gy,gx=np.nonzero(core); lut=np.zeros((lab.max()+1,2),int); lut[lab[gy,gx]]=np.stack([gy,gx],1); s=lut[lab]; N=cv2.GaussianBlur(C[s[...,0],s[...,1]],(0,0),1.2)
e=((a>.01)&(core==0)&(win<.02)).astype(np.float32); D=C.copy(); fr=np.clip((C[...,0]-C[...,2]-(N[...,0]-N[...,2]))/22,0,1)*e; C=C*(1-fr[...,None])+N*fr[...,None]; ed_=(e*np.clip((1-a)*1.5,0,1))[...,None]; C=C*(1-ed_)+N*ed_; al=np.where(win>.02,al,cv2.GaussianBlur(al.astype(np.float32),(0,0),1.1))
al=np.clip((al-.10)/.86,0,1)
gl=((L<150)|(vid>.3)).astype(np.uint8)*(win>.5); gl=cv2.morphologyEx(gl.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(9,9))); gl=cv2.morphologyEx(gl,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7))).astype(np.float32)*(1-P((1360,392),(1410,386),(1524,700),(1468,712))); gl=cv2.GaussianBlur(gl,(0,0),1.3)
fz=P((740,732),(905,622),(1000,612),(1140,598),(1300,580),(1300,592),(1170,640),(915,752)); som=ss_((I[...,0]-I[...,2]+4)/16)*fz*(1-win)*(L>45); som=np.maximum(som,(band(yc,21)+band(yc+20,5.5))*fz*(L<150)); som=cv2.GaussianBlur(cv2.morphologyEx(som.astype(np.float32),cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(5,5))),(0,0),1.2)*ss_((186-L)/22)*fz*(1-mont)
sc2=2/3; RG=np.dstack([C*al[...,None],al*255]); sz=(round(CW*sc2),round(CH*sc2)); np.savez(os.environ.get('SAL','/tmp/av')+'/av.npz',RG=cv2.resize(RG,sz,interpolation=cv2.INTER_AREA).astype(np.float32),win=cv2.resize(win,sz,interpolation=cv2.INTER_AREA),gl=cv2.resize(gl,sz,interpolation=cv2.INTER_AREA),som=cv2.resize(som.astype(np.float32),sz,interpolation=cv2.INTER_AREA),vid=cv2.resize(vid.astype(np.float32),sz,interpolation=cv2.INTER_AREA))
c=np.where(((xx//24+yy//24)%2)[...,None]>0,150,120).astype(np.float32)*np.float32([.55,.75,.9]); z=c*(1-al[...,None])+C*al[...,None]; cv2.imwrite('/tmp/av/som.png',np.hstack([som*255,gl*255])[::2,::2]); cv2.imwrite('/tmp/av/v2.png',np.clip(z,0,255).astype(np.uint8))
