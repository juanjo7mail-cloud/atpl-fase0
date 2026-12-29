import cv2,numpy as np,subprocess,sys,math
from mask import poly
from emblema import pinta
NOCHE='noche' in sys.argv; sys.argv=[a for a in sys.argv if a!='noche']
T=240;XF=60;ST=120/(T+XF); X0,Y0c,CW=94,80,1590; CH=CW*9/16; k=1920/CW
S=np.load('S.npy',mmap_mode='r'); P=np.load('pfull.npy'); PY=70; ys=np.arange(PY,800)
# horizonte: se suaviza la línea dura
b=cv2.GaussianBlur(P,(1,0) if 0 else (1,9),2.2); w=np.exp(-((ys-448)/5.)**2)[:,None,None]*np.clip((np.arange(P.shape[1])-440)/80,0,1)[None,:,None]; P=(P*(1-w)+b*w).astype(np.float32)
v=-np.interp(ys,[447,500,560,760],[1.62,2.9,3.8,4.0]); r=np.interp(ys,[449,620],[0.,1.]); vo=(v*r).astype(np.float32)
# --- avión (fotograma 61, sin tren)
A=cv2.imread('/tmp/kv/f0061.png'); q=np.zeros(A.shape[:2],np.uint8); q[602:619,1080:1128]=1; A2=cv2.inpaint(A,q,5,cv2.INPAINT_TELEA); A2=A2 if NOCHE else np.clip(pinta(A2),0,255).astype(np.uint8)
m=poly(); inn=cv2.erode((m>250).astype(np.uint8),np.ones((5,5),np.uint8))
d,lab=cv2.distanceTransformWithLabels(1-inn,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); yy,xx=np.nonzero(inn); lut=np.zeros((lab.max()+1,2),int); lut[lab[yy,xx]]=np.stack([yy,xx],1)
near=(d>0)&(d<6.5); src=lut[lab]; C=A2.copy(); C[near]=A2[src[...,0],src[...,1]][near]
al=m.astype(np.float32)/255; al=cv2.GaussianBlur(al,(0,0),.6)
sc=.435
AM,CB=13.,.36   # vaivén de crucero: amplitud vertical (px de 1080) y cabeceo (grados)
if NOCHE:
    import noche; C=pinta(noche.avion(C),noche=True)*(1-.22*noche.VMK)+noche.avion(C)*.22*noche.VMK   # tras las letras, las ventanillas quedan casi apagadas
RG=np.dstack([C.astype(np.float32)*al[...,None],al]); RG=cv2.GaussianBlur(RG,(0,0),.5/sc*.72)
def plane(n):
    f=2*math.pi*n/T; dx=5*math.sin(f+.7); dy=AM*(math.sin(f)+.24*math.sin(2*f+1)+.07*math.sin(3*f+2.2)); an=.62+CB*(math.sin(f+2.1)+.22*math.sin(2*f+2.7))   # el morro baja un poco antes que el avión y sube un poco antes que él
    M=cv2.getRotationMatrix2D((1001,437),-an,sc); M[0,2]+=1920*.62-1001+dx; M[1,2]+=478-437+dy
    if NOCHE: return cv2.warpAffine(RG,M,(1920,1080),flags=cv2.INTER_CUBIC),noche.luces(n,M)
    return cv2.warpAffine(RG,M,(1920,1080),flags=cv2.INTER_CUBIC)
haze=np.float32([150,178,205])
mx0=(X0+(np.arange(1920,dtype=np.float32)+.5)/k-.5); my0=(Y0c+(np.arange(1080,dtype=np.float32)+.5)/k-.5)
MX=np.repeat(mx0[None],1080,0); MY=np.repeat(my0[:,None],1920,1)
vr=np.interp(my0,ys,vo).astype(np.float32)[:,None]
wp=np.clip((788-my0)/40,0,1).astype(np.float32)[:,None,None]
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); fc={}
ROW=690
def flow(i):
    if i not in fc:
        a=cv2.cvtColor(np.asarray(S[i,ROW:]),cv2.COLOR_BGR2GRAY);b_=cv2.cvtColor(np.asarray(S[i+1,ROW:]),cv2.COLOR_BGR2GRAY)
        g=np.zeros(a.shape+(2,),np.float32); g[...,0]=-np.interp(np.arange(ROW,1080),[760,860,1000],[4,9.8,12.3])[:,None]
        fc[i]=cv2.GaussianBlur(dis.calc(a,b_,g.copy()),(0,0),4); 
        for z in [z for z in fc if abs(z-i)>1 and abs(z-i)<90]: del fc[z]
    return fc[i]
def real(s):
    i=min(int(s),119);u=s-i; a=np.asarray(S[i]);
    if u<1e-4: return a.astype(np.float32)
    b_=np.asarray(S[i+1]); o=(a*(1-u)+b_*u).astype(np.float32); f=flow(i); h,wd=f.shape[:2]; gx,gy=np.meshgrid(np.arange(wd,dtype=np.float32),np.arange(h,dtype=np.float32))
    A_=cv2.remap(a[ROW:],gx-f[...,0]*u,gy-f[...,1]*u,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); B_=cv2.remap(b_[ROW:],gx+f[...,0]*(1-u),gy+f[...,1]*(1-u),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    o[ROW:]=A_*(1-u)+B_*u; return o
def bg(s):
    p=cv2.remap(P,MX-vr*s,MY-PY,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    z=p*wp+cv2.remap(real(s),MX,MY,cv2.INTER_CUBIC)*(1-wp)
    return noche.cielo(z,s,MX,my0) if NOCHE else z
def low(z): return cv2.resize(cv2.GaussianBlur(cv2.resize(z,(240,135),interpolation=cv2.INTER_AREA),(0,0),5),(1920,1080),interpolation=cv2.INTER_CUBIC)
def frame(n):
    if n<XF:
        t=(n+.5)/XF; t=t*t*(3-2*t); a=bg((n+T)*ST); b_=bg(n*ST); la,lb=low(a),low(b_); e=math.sqrt(t*t+(1-t)*(1-t)); e=.35+.65*e if e<1 else 1
        z=la*(1-t)+lb*t+((a-la)*(1-t)+(b_-lb)*t)/e
    else: z=bg(n*ST)
    if NOCHE:
        p,lz=plane(n); a=np.clip(p[...,3:],0,1); z=z*(1-a)+p[...,:3]*.97+np.float32([80,48,34])*a*.03+lz
        return np.clip(z+noche.GR,0,255).astype(np.uint8)
    p=plane(n); a=np.clip(p[...,3:],0,1); z=z*(1-a)+p[...,:3]*.95+haze*a*.05
    return np.clip(z,0,255).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>1:
        for n in map(int,sys.argv[1:]): cv2.imwrite(f'/tmp/{"n" if NOCHE else "o"}{n}.png',frame(n))
    else:
        ff=subprocess.Popen(('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -c:v libx264 -preset ultrafast -qp 6 -pix_fmt yuv444p /tmp/w/'+('noche' if NOCHE else 'dia')+'.mkv').split(),stdin=subprocess.PIPE)
        for n in range(T): ff.stdin.write(cv2.cvtColor(frame(n),cv2.COLOR_BGR2RGB).tobytes())
        ff.stdin.close(); print(ff.wait())
