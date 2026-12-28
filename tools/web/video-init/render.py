# python3 render.py [noche] [fotogramas de prueba]
import cv2,numpy as np,subprocess,sys,math
import avion as av
NOCHE='noche' in sys.argv; ar=[a for a in sys.argv[1:] if a!='noche']
T=240;XF=60;W,H=1920,1080; HZ=465.;f=1500.;K=1.7;Y0=85.;XC=884.
z=np.load('pano.npz'); X0=int(z['X0']); C=z['C'];hc=z['hc'];G=z['G'];hg=z['hg']; XC-= 0
# hueco del cielo: bordes reflejados + membrana suave
def tapa_cielo():
    a,b=938,1144; o=C.copy(); n=b-a; t=np.linspace(0,1,n)[None,:,None]; r=np.arange(o.shape[0])
    L=C[:,a-n:a][:,::-1];R=C[:,b:b+n][:,::-1]; ml=C[:,a-24:a].mean(1,keepdims=True);mr=C[:,b:b+24].mean(1,keepdims=True)
    ml=cv2.GaussianBlur(ml,(1,9),2);mr=cv2.GaussianBlur(mr,(1,9),2); s=lambda q:q*q*(3-2*q)
    fill=ml*(1-t)+mr*t+(L-ml)*s(np.clip(1-t/.62,0,1))+(R-mr)*s(np.clip(1-(1-t)/.62,0,1)); y0=150
    w=np.zeros(o.shape[:2],np.float32); w[188:,a:b]=1; w[190:486,a-3:b+3]=1; w=cv2.GaussianBlur(w,(0,0),3)*0+np.where(w>0,1,0)
    o[:,a:b]=np.where(hc[:,a:b,None],fill,o[:,a:b])
    q=np.zeros(o.shape[:2],np.uint8); q[192:204,a-4:b+4]=1; sm=cv2.GaussianBlur(o,(0,0),6); m=cv2.GaussianBlur(q.astype(np.float32),(0,0),3)[...,None]; return o*(1-m)+sm*m
C=tapa_cielo(); g8=np.clip(G,0,255).astype(np.uint8); hh=hg.astype(np.uint8); hh[:, :25]=0; hh[:,1600:]=0; hh[715:]=0; hh=cv2.dilate(hh,np.ones((3,3),np.uint8)); hh[:470]=0
G=np.where(hh[...,None]>0,cv2.inpaint(g8,hh,3,cv2.INPAINT_TELEA),G).astype(np.float32); G+=.45*(G-cv2.GaussianBlur(G,(0,0),1.3))
px=(np.arange(W,dtype=np.float32)+.5-W/2)/K; py=Y0+(np.arange(H,dtype=np.float32)+.5)/K-.5-HZ
th=np.arctan(px/f)[None]; h=py[:,None]*np.cos(th); XS=(XC-X0*0-0+f*th); XS=np.broadcast_to(XS,(H,W)).astype(np.float32); MY=(h+HZ).astype(np.float32)
hp=np.clip(h,0,None)/215.; wg=np.clip((h-1)/6,0,1)[...,None].astype(np.float32)
SKY=cv2.remap(C,XS,MY,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def gx(s): return (XS+hp*(-40-260*s/(T+XF))).astype(np.float32)
B,_=av.pintada(); al=av.mascara()
inn=cv2.erode((al>.98).astype(np.uint8),np.ones((3,3),np.uint8)); d,lab=cv2.distanceTransformWithLabels(1-inn,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); yy,xx=np.nonzero(inn); lut=np.zeros((lab.max()+1,2),int); lut[lab[yy,xx]]=np.stack([yy,xx],1)
near=(d>0)&(d<3.2); src=lut[lab]; B[near]=B[src[...,0],src[...,1]][near]; bb=cv2.GaussianBlur(B,(0,0),1.1); band=near&(d>1.); B[band]=bb[band]
xg,yg=np.meshgrid(np.arange(1280,dtype=np.float32),np.arange(720,dtype=np.float32))
if NOCHE: import noche; B=noche.avion(B,xg,yg)
RG=np.dstack([B*al[...,None],al]).astype(np.float32)
pu=(xg-586.2)/13.; pv=(yg-362)/70.; pr=np.hypot(pu,pv); pt=np.arctan2(pv,pu); disc=np.clip((1-pr)*13/1.6,0,1); 
def helice(n):
    ph=n*math.radians(36)+.7; arm=np.abs(np.cos(pt-ph))**7
    a=disc*(.10+.05*np.clip((pr-.8)/.2,0,1)+.30*arm*np.clip(1.15-pr*.75,0,1)); a=np.where(pr<.13,0,a); c=np.float32([46,52,60]) if not NOCHE else np.float32([34,26,24])
    luz=.05*disc*np.clip((pr-.86)/.14,0,1); return np.dstack([c*a[...,None]+np.float32([120,170,215] if not NOCHE else [90,70,66])*luz[...,None],a+luz]).astype(np.float32)
MOR=(al*np.clip((xg-590)/3,0,1))  # el morro queda detrás del disco; el cono, delante
def matriz(n):
    q=2*math.pi*n/T; dx=5*math.sin(q+.7)+1.5*math.sin(3*q); dy=7*math.sin(q)+2.4*math.sin(2*q+1)+.8*math.sin(5*q+.3); an=.35*math.sin(q+2.1)+.12*math.sin(3*q+.5)
    M=cv2.getRotationMatrix2D((861,353),-an,1.0); M[0,2]+=W*.645-861+dx; M[1,2]+=470-353+dy; return M
def low(q): return cv2.resize(cv2.GaussianBlur(cv2.resize(q,(240,135),interpolation=cv2.INTER_AREA),(0,0),5),(W,H),interpolation=cv2.INTER_CUBIC)
def bg(s):
    gr=cv2.remap(G,gx(s),np.minimum(MY,710.),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); o=SKY*(1-wg)+gr*wg
    return noche.fondo(o,gx(s),MY,h,wg) if NOCHE else o
def frame(n):
    if n<XF:
        t=(n+.5)/XF; t=t*t*(3-2*t); a=bg(n+T); b=bg(n); la,lb=low(a),low(b); e=.35+.65*math.sqrt(t*t+(1-t)**2); q=la*(1-t)+lb*t+((a-la)*(1-t)+(b-lb)*t)/e; m=wg; q=b*(1-m)+q*m
    else: q=bg(n)
    M=matriz(n); P=cv2.warpAffine(RG,M,(W,H),flags=cv2.INTER_CUBIC); a=np.clip(P[...,3:],0,1); q=q*(1-a)+P[...,:3]
    D=cv2.warpAffine(helice(n),M,(W,H),flags=cv2.INTER_LINEAR); q=q*(1-D[...,3:])+D[...,:3]
    if NOCHE: q=q+noche.luces(n,M,xg,yg)+noche.GR
    return np.clip(q,0,255).astype(np.uint8)
if __name__=='__main__':
    if ar:
        for n in map(int,ar): cv2.imwrite(f'/tmp/{"n" if NOCHE else "o"}{n}.png',frame(n))
    else:
        ff=subprocess.Popen(('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -c:v libx264 -preset ultrafast -qp 6 -pix_fmt yuv444p /tmp/cw/'+('noche' if NOCHE else 'dia')+'.mkv').split(),stdin=subprocess.PIPE)
        for n in range(T): ff.stdin.write(cv2.cvtColor(frame(n),cv2.COLOR_BGR2RGB).tobytes())
        ff.stdin.close(); print(ff.wait())
