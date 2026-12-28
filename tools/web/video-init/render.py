# python3 render.py [noche] [fotogramas de prueba]
import cv2,numpy as np,subprocess,sys,math
import avion as av,cine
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
# profundidad de campo: foco en el avión; el terreno lejano pierde más detalle que el cercano
g1,g2=cv2.GaussianBlur(G,(0,0),1.25),cv2.GaussianBlur(G,(0,0),.55); kf=np.clip((np.arange(G.shape[0],dtype=np.float32)-HZ)/150,0,1)[:,None,None]; kf=kf*kf*(3-2*kf); G=g1*(1-kf)+g2*kf; C=cv2.GaussianBlur(C,(0,0),.8)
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
# ---- luz: el avión comparte negros, bruma y sol con el paisaje ----
al=cv2.GaussianBlur(al,(0,0),.75); rim,wrap=cine.contorno(al)
B=cv2.GaussianBlur(B,(0,0),.55)                                             # misma nitidez que el fondo
NEG=np.float32([44,56,74]) if not NOCHE else np.float32([46,35,39])         # negro medido en la franja del horizonte
VEL=(.36 if not NOCHE else .30)+.10*np.clip((yg-300)/150,0,1)[...,None]     # algo más de bruma hacia el tren, que recorta sobre el horizonte
L=(B@np.float32([.114,.587,.299]))[...,None]; amb=np.float32([.93,1.0,1.07]) if not NOCHE else np.float32([1.10,.95,.99])
B=NEG*VEL+B*(1-NEG*VEL/215.)*amb; B=B+(np.float32([6,12,22]) if not NOCHE else np.float32([14,8,12]))*np.clip((yg-372)/45,0,1)[...,None]*np.clip(1-L/150,0,1)   # rebote del campo en la panza
B+=rim[...,None]*(np.float32([92,178,255])*.80 if not NOCHE else np.float32([255,176,150])*.34)
RG=np.dstack([B*al[...,None],al]).astype(np.float32); EX=np.dstack([wrap,np.zeros_like(al),np.zeros_like(al)]).astype(np.float32)
HX=slice(540,632); HY=slice(270,456)
def heliceC(n):
    o=np.zeros((720,1280,4),np.float32); o[HY,HX]=cine.helice(xg[HY,HX],yg[HY,HX],n,NOCHE); return o
R=(slice(cine.RY0,cine.RY1),slice(cine.RX0,cine.RX1))
def low(q): return cv2.resize(cv2.GaussianBlur(cv2.resize(q,(240,135),interpolation=cv2.INTER_AREA),(0,0),5),(W,H),interpolation=cv2.INTER_CUBIC)
def bg(s):
    gr=cv2.remap(G,gx(s),np.minimum(MY,710.),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); o=SKY*(1-wg)+gr*wg
    return noche.fondo(o,gx(s),MY,h,wg) if NOCHE else o
def frame(n):
    if n<XF:
        t=(n+.5)/XF; t=t*t*(3-2*t); a=bg(n+T); b=bg(n); la,lb=low(a),low(b); e=.35+.65*math.sqrt(t*t+(1-t)**2); q=la*(1-t)+lb*t+((a-la)*(1-t)+(b-lb)*t)/e; m=wg; q=b*(1-m)+q*m
    else: q=bg(n)
    q=q.astype(np.float32); u,v=cine.mapa(n); s=q[R]; S=cv2.resize(cv2.GaussianBlur(cv2.resize(s,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),7),(s.shape[1],s.shape[0]),interpolation=cv2.INTER_LINEAR)
    P=cv2.remap(RG,u,v,cv2.INTER_CUBIC); a=np.clip(P[...,3:],0,1); w=cv2.remap(EX,u,v,cv2.INTER_LINEAR)[...,:1]
    av_=P[...,:3]; av_=av_+w*S*(.30 if not NOCHE else .40)*(1-np.clip(av_/235,0,1)); s=s*(1-a)+av_          # luz del cielo que se come el borde
    D=cv2.remap(heliceC(n),u,v,cv2.INTER_LINEAR); s=s*(1-D[...,3:])+D[...,:3]
    if NOCHE: s=s+noche.luces(n,u,v,xg,yg)
    q[R]=s
    b=cv2.resize(cv2.GaussianBlur(cv2.resize(q,(480,270),interpolation=cv2.INTER_AREA),(0,0),9),(W,H),interpolation=cv2.INTER_LINEAR); q=q*.93+b*.07   # velo del objetivo, igual para todo
    M=cv2.getRotationMatrix2D((960,540),cine.CG[n],1.0045); M[0,2]+=cine.CX[n]; M[1,2]+=cine.CY[n]; q=cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    q=q+cine.grano(n,q[...,1],1.7 if not NOCHE else 1.5)[...,None]
    return np.clip(q+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    if ar:
        for n in map(int,ar): cv2.imwrite(f'/tmp/{"n" if NOCHE else "o"}{n}.png',frame(n))
    else:
        ff=subprocess.Popen(('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -c:v libx264 -preset ultrafast -qp 6 -pix_fmt yuv444p /tmp/cw/'+('noche' if NOCHE else 'dia')+'.mkv').split(),stdin=subprocess.PIPE)
        for n in range(T): ff.stdin.write(cv2.cvtColor(frame(n),cv2.COLOR_BGR2RGB).tobytes())
        ff.stdin.close(); print(ff.wait())
