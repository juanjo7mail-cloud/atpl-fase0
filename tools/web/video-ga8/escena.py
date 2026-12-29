# hero-init: GA8 EC-SBF sobre el embalse. python3 escena.py prueba n… | python3 escena.py parte k de
import cv2,numpy as np,sys,math,subprocess
W,H,FPS,N=1920,1080,60,600; XF=150; TC=(N+XF)/2/FPS; YH=300.; VV=44./(H-YH); rng=np.random.default_rng
M=300; LW=W+2*M; cv2.setNumThreads(2)
ss=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1)); f32=lambda a:np.asarray(a,np.float32)
def ruido(sem,h,w,cel,oct=4,asp=1.,g=.5):
    r=rng(sem); o=np.zeros((h,w),np.float32); a=1.
    for i in range(oct):
        c=cel/2**i; o+=a*cv2.resize(r.normal(0,1,(max(2,int(h/c*asp)+3),int(w/c)+3)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC); a*=g
    return o/o.std()
# ---------- paisaje: sierra y pueblo reales, reducidos (no ampliados), y orilla nueva
PAN=np.load('/tmp/rw/pan3.npy',mmap_mode='r'); K=.655; EJE=2443.; Y=np.arange(H,dtype=np.float32); C=np.arange(LW,dtype=np.float32)
u=815+(C-(M-130))/K; d=np.clip(u-EJE,0,None); u2=u-d*.0-9*np.sin(d/97.)*np.clip(d/80,0,1); xx,yy=np.meshgrid(C,Y)
esc=1-.13*ss(d/420); v=1200+(yy-340)/.555; v=1640+(v-1640)/esc[None]; v=v-14*np.sin(d/260.)[None]*np.clip(d[None]/90,0,1)
_z=np.load('/tmp/rw/pan.npz'); P2=cv2.resize(np.clip(_z['o'],0,255).astype(np.uint8),None,fx=1.5,fy=1.5,interpolation=cv2.INTER_LANCZOS4)[:2550]; _w=ss((np.arange(4050)-2120)/260.)[None,:,None].astype(np.float32)   # a la derecha, el panorama que llega hasta el borde
_g=lambda q:cv2.GaussianBlur(cv2.resize(q[:,1900:2400],None,fx=.1,fy=.1,interpolation=cv2.INTER_AREA).astype(np.float32),(0,0),6).mean(1); _o=cv2.resize((_g(np.array(PAN))-_g(P2))[:,None],(1,2550))[:,None] if 0 else 0
P=(np.array(PAN)*(1-_w)+P2*_w).astype(np.uint8); P=cv2.GaussianBlur(P,(0,0),.55); L=cv2.remap(P,np.repeat(f32(u2)[None],H,0),f32(v),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
# detalle fino: el del propio relieve, reforzado, más grano de terreno que sigue su luz
t=ss((yy-345)/40)[...,None]; b1=cv2.GaussianBlur(L,(0,0),1.4); b2=cv2.GaussianBlur(L,(0,0),7); L=L+t*((L-b1)*.62+(b1-b2)*.26)
gt=(ruido(11,H,LW,9,3,1.8,.7)*.6+ruido(12,H,LW,3.2,2,1.5)*.4); L*=1+t*(gt[...,None]*.028)
L=np.where(t>0,L*(1-t)+t*(128+(L-128)*1.10-6),L)
hz=np.exp(-((yy-332)/85.)**2)[...,None]*.13; L=L*(1-hz)+f32([232,218,212])*hz
# orilla
y0=640+f32(ruido(21,1,LW,700,2)[0]*7+ruido(22,1,LW,240,2)[0]*4.5+ruido(23,1,LW,70,3)[0]*1.5+ruido(24,1,LW,18,3)[0]*.45); dsh=yy-y0[None]
an_=np.clip(8+4.5*ruido(25,1,LW,170,3)[0],3,20)[None]; pl=ss((dsh+an_*1.5)/(an_*1.0))*(dsh<1)      # ribera: matorral, playa clara y borde húmedo
rib=f32([112,140,150])*(1-ss((dsh+an_*.75)/(an_*.4)))[...,None]+f32([150,186,206])*ss((dsh+an_*.75)/(an_*.4))[...,None]; rib*=(1+.09*ruido(26,H,LW,7,3,2.2)+.05*ruido(27,H,LW,2.5,1,1.3))[...,None]; rib*=(1-.30*np.exp(-((dsh+.2)/1.1)**2))[...,None]
pl=(pl*.88)[...,None]; L=L*(1-pl)+rib*pl
AG=np.clip(dsh+.5,0,1)[...,None]
# agua (color de base, rachas de viento en perspectiva y reflejo de la orilla)
q=np.clip((yy-615)/465,0,1)[...,None]; AGUA=f32([160,139,116])*(1-q)**1.4+f32([106,80,50])*(1-(1-q)**1.4)
X=(xx-LW/2)/(np.maximum(yy,YH+60)-YH); Z=1700/(np.maximum(yy,YH+60)-YH)
def mundo(sem,ax,az,oct=4): n=ruido(sem,1700,1900,64,oct); return cv2.remap(n,f32(np.clip(X*ax+950,0,1899)),f32(np.clip((Z-2.2)*az+20,0,1699)),cv2.INTER_LINEAR)
ra=ss((mundo(31,46,210)+.35)/1.7); ra2=mundo(32,150,560,3); RACHA=(ra*.75+.25*ss(ra2*.5+.5)); AGUA*=(1+.13*(RACHA-.45)+.012*ra2)[...,None]
fl=cv2.remap(cv2.GaussianBlur(L,(0,0),2),xx,np.clip(2*np.repeat(y0[None],H,0)-1-(yy-y0[None])*.15-yy*.0-(yy-y0[None])*.85*1.0,520,1079).astype(np.float32),cv2.INTER_LINEAR); fl=cv2.GaussianBlur(fl,(0,0),1.5)
re=(.50*np.exp(-np.clip(dsh,0,None)/13.))[...,None]; AGUA=AGUA*(1-re)+(fl*.72)*re; os=np.exp(-((dsh-1.2)/1.1)**2)[...,None]*.12; AGUA*=1-os
DIA=L*(1-AG)+AGUA*AG
CUR=lambda o:o*f32([.985,1.0,1.02])
DIA=np.clip(CUR(DIA),0,255)
# ---------- noche: hora azul
lum=DIA.mean(-1,keepdims=True); lb=cv2.GaussianBlur(lum[...,0],(0,0),40)[...,None]
s=np.clip(yy/360,0,1)[...,None]; cie=f32([74,40,20])*(1-s)+f32([128,88,62])*s; ban=np.exp(-((yy-352)/58.)**2)[...,None]; cie=cie*(1-ban*.80)+f32([104,136,205])*ban*.80; ban2=np.exp(-((yy-290)/70.)**2)[...,None]*.35; cie=cie*(1-ban2)+f32([140,104,122])*ban2
nub=np.clip((lum-lb)/22,-1,1)*ss((yy-210)/90)[...,None]; cie=cie*(1+.10*nub)
co=ss((L[...,2]-L[...,0]-(-26))/34)*ss((yy-228)/40)*ss((390-yy)/40); cie=cie*(1-.42*co[...,None])+f32([112,92,120])*.42*co[...,None]
l1=cv2.GaussianBlur(lum[...,0],(0,0),1.6)[...,None]; pu=ss((yy-535)/50)[...,None]; ln=np.clip(l1*(1-pu*.55)+lb*pu*.55,0,255); ln=(np.minimum(ln,205)/200)**1.9; tie=ln*f32([92,63,47])+f32([25,15,9]); tie=tie*(1-hz*1.5)+f32([112,86,84])*hz*1.5
# silueta de la sierra: línea de máximo contraste nube/monte, continua
g=cv2.GaussianBlur(DIA,(0,0),2.4); q_=g.mean(-1)+.55*(g[...,2]-g[...,0])*0; Y0_,Y1_=316,420; bx=cv2.blur(q_,(9,11)); gd=np.roll(bx,8,0)-np.roll(bx,-8,0); gd=gd[Y0_:Y1_]-((np.arange(Y0_,Y1_)-362)/52.)[:,None]**2*2.; D_=np.full_like(gd,-1e9); D_[:,0]=gd[:,0]; bk=np.zeros(gd.shape,np.int16); nY=gd.shape[0]
for c in range(1,LW):
    pv=np.stack([np.r_[[-1e9]*k,D_[:nY-k,c-1]]-abs(k)*.9 if k>0 else (np.r_[D_[-k:,c-1],[-1e9]*(-k)]-abs(k)*.9 if k<0 else D_[:,c-1]) for k in (-1,0,1)]); b_=pv.argmax(0); D_[:,c]=pv.max(0)+gd[:,c]; bk[:,c]=np.array([-1,0,1])[b_]
cr=np.zeros(LW); k=int(D_[:,-1].argmax())
for c in range(LW-1,-1,-1): cr[c]=k; k=int(np.clip(k-bk[k,c],0,nY-1))
cr=cv2.GaussianBlur(f32(cr)[None],(0,0),7)[0]+Y0_; mt=ss((yy-cr[None]+5)/11)[...,None]; print('cresta',cr.min(),cr.max())
NL=cie*(1-mt)+tie*mt
est=np.zeros((H,LW),np.float32); r=rng(5)
for _ in range(150): est[int(r.integers(4,220)),int(r.integers(LW))]=r.uniform(.2,1)**2
NL+=cv2.GaussianBlur(est,(0,0),.75)[...,None]*f32([255,240,225])*2.1*np.clip((220-yy)/200,0,1)[...,None]
qn=np.clip((yy-615)/465,0,1)[...,None]; an=f32([128,100,92])*(1-qn)**1.6+f32([70,40,21])*(1-(1-qn)**1.6); an*=(1+.26*(RACHA-.45)+.03*ra2)[...,None]; an=an*(1-re*.9)+f32([46,31,22])*re*.9; an*=1-os*.7
NL=NL*(1-AG)+an*AG
# luces del pueblo donde hay casas claras, y su reflejo en el agua
br0=DIA.mean(-1); hp=br0-cv2.GaussianBlur(br0,(0,0),3); z=(hp>10)&(yy>500)&(dsh<-7); ys,xs=np.nonzero(z); r=rng(8); pk=r.choice(len(ys),size=1500,p=(lambda w:w/w.sum())(hp[ys,xs]*(.25+ss((ys-522)/55.))),replace=False); LU=np.zeros((H,LW,3),np.float32); RE=np.zeros((H,LW,3),np.float32)
for i in pk:
    yv,xv=ys[i],xs[i]; c=[f32([110,190,255]),f32([150,215,255]),f32([225,240,255])][int(r.choice(3,p=[.62,.28,.10]))]; e=r.uniform(.25,1)**1.5*(1.25 if yv>580 else .75); LU[yv,xv]+=c*e
    if yv>590 and e>.62:
        for k in range(0,int(14+70*e)): yk=int(y0[xv]+2+k*1.0); (yk<H) and RE.__setitem__((yk,xv),RE[yk,xv]+c*e*.55*math.exp(-k/(9+24*e))*max(0,r.normal(.75,.55)))
NL+=cv2.GaussianBlur(LU,(0,0),.85)*4.2+cv2.GaussianBlur(LU,(0,0),4.5)*3.4+cv2.GaussianBlur(LU,(0,0),24)*8.; REF=f32((cv2.GaussianBlur(RE,(0,0),1.25)*1.7+cv2.GaussianBlur(RE,(0,0),5)*.9)*AG)
NOC=np.clip(NL,0,255)
DIA,NOC=f32(DIA),f32(NOC)
# ---------- velocidad de cada fila (px/s): lejos despacio, cerca deprisa
ve=np.interp(Y,[0,260,340,580,640,H],[4,5,7,14.5,VV*(640-YH),VV*(H-YH)]).astype(np.float32)
MXo=np.repeat(np.arange(W,dtype=np.float32)[None],H,0)+M; MYo=np.repeat(Y[:,None],W,1)
vc=np.full(H,VV*(640-YH),np.float32)
def capa(P,t,by,ve=ve): return cv2.remap(P,MXo+(ve*(t-TC))[:,None],MYo+by,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
low=lambda z:cv2.resize(cv2.GaussianBlur(cv2.resize(z,(240,135),interpolation=cv2.INTER_AREA),(0,0),4),(W,H),interpolation=cv2.INTER_CUBIC)
RT=cv2.resize(ruido(77,34,60,16,2),(W,H),interpolation=cv2.INTER_CUBIC); RT=np.clip((RT-RT.min())/(RT.max()-RT.min()),0,1)
def fondo(P,n,by):
    t=n/FPS
    if P is REF:
        e=ss(n/XF) if n<XF else 1.; return capa(P,t,by,vc)*e+(capa(P,t+N/FPS,by,vc)*(1-e) if e<1 else 0)
    if n>=XF: return capa(P,t,by)
    e=ss((n/XF*1.5-RT*.5))[...,None].astype(np.float32); a=capa(P,t+N/FPS,by); b=capa(P,t,by); la,lb_=low(a),low(b); k=np.sqrt(e*e+(1-e)**2); k=.30+.70*k; return la*(1-e)+lb_*e+((a-la)*(1-e)+(b-lb_)*e)/k
# ---------- olas: baldosa que mide justo lo que avanza el avión en 10 s, así el bucle cierra exacto
TN=512; TL=VV*10; HM=400.; LM=TL*HM; kx=np.fft.fftfreq(TN,1/TN)*2*np.pi/LM; KX,KZ=np.meshgrid(kx,kx); KK=np.hypot(KX,KZ)+1e-9; r=rng(41)
lp=9.; kp=2*np.pi/lp; dr=np.clip((KX*.55+KZ*.83)/KK,0,1)**2+.05; SP=np.where(KK>1e-6,np.exp(-1.25*(kp/KK)**2)/KK**3.4*dr,0); SP[KK>2*np.pi/1.3]=0
A0=np.sqrt(SP)*(r.normal(size=(TN,TN))+1j*r.normal(size=(TN,TN))); w0=2*np.pi/10; OM=np.maximum(1,np.round(np.sqrt(9.81*KK)/w0))*w0
yw=np.arange(610,H); den=(yw-YH).astype(np.float32); UX=((np.arange(W,dtype=np.float32)-W/2)[None]/den[:,None])/TL*TN; UZ=np.repeat((1700/den/TL*TN)[:,None],W,1).astype(np.float32); sz=1700/den**2/TL*TN*.5; sx=1/den/TL*TN*.5
NIV=[0,45,115,230,len(yw)-1]
nm=None
def olas(n):
    global nm
    t=n/FPS; F=A0*np.exp(1j*OM*t); s=np.real(np.fft.ifft2(F*1j*(KZ*.92+KX*.38))).astype(np.float32)
    if nm is None: nm=s.std()
    s/=nm; o=np.zeros((len(yw),W),np.float32); sh=np.float32((VV*t)/TL*TN)
    for i,j in enumerate(NIV):
        bx,bz=float(sx[j]),float(sz[j]); p=np.pad(s,40,mode='wrap'); p=cv2.GaussianBlur(p,(0,0),sigmaX=max(bx,.4),sigmaY=max(bz,.4)); p=p[40:-40,40:-40]
        w=np.interp(np.arange(len(yw)),NIV,[1. if k==i else 0. for k in range(len(NIV))]).astype(np.float32); y=np.flatnonzero(w>0); y0_,y1_=y[0],y[-1]+1
        o[y0_:y1_]+=w[y0_:y1_,None]*cv2.remap(p,np.mod(UX[y0_:y1_]+sh,TN),np.mod(UZ[y0_:y1_],TN),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    return o
# ---------- avioneta
z=np.load('av.npz'); RG=z['RG']; WIN=z['gl']; SOM=z['som'][...,None]; VID=z['vid']; SA=.348*1.5; PC=np.array([1180.,470.])*2/3; CX,CY=W*.62,432.
al=np.clip(RG[...,3:]/255,0,1); COL=RG[...,:3]/np.maximum(al,1e-3); DC=COL*f32([1.0,1.0,1.005]); DC=np.clip((DC/255)**1.04*255*1.03,0,255)
lm=DC.mean(-1,keepdims=True); hN=np.arange(RG.shape[0],dtype=np.float32)[:,None,None]/RG.shape[0]
lm=lm*(1+SOM*.62); NC=(lm/160)**1.12*160*(f32([.98,.82,.71])*(1-hN)+f32([.78,.66,.60])*hN); oro=ss((DC[...,2:3]-DC[...,:1]-40)/40)*(1-WIN[...,None]); roj=ss((DC[...,2:3]-DC[...,1:2]-70)/45)*ss((95-DC[...,:1])/30)*(1-WIN[...,None]); oro=oro*(1-roj); NC=NC*(1-oro)+lm*f32([.40,.78,1.12])*oro*1.02; NC=NC*(1-roj)+DC[...,2:3]/205*f32([52,34,196])*roj   # las plumas siguen rojas de noche
w_=WIN[...,None]; vi=np.clip(VID[...,None],0,1); cab=f32([92,176,246])*(.30+.72*vi+.42*np.clip(lm/170,0,1)); NC=NC*(1-w_)+cab*w_; aN=np.maximum(al,w_*(al>.05)*.96)
pre=lambda c,a:cv2.GaussianBlur(np.dstack([c*a,a*255]).astype(np.float32),(0,0),.5/SA*.62); AD=pre(DC,al); AN=pre(NC,aN)
GW=cv2.GaussianBlur(cv2.resize((cab*w_*al).astype(np.float32),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),7)
# hélice: disco casi de canto, integrando el giro de las dos palas durante la exposición
HB=np.array([2072.,524.])*2/3; TI=math.radians(-6.6); RR=205*2/3
def helice(n):
    s=np.zeros((420,140),np.float32); a0=2*math.pi*(.5*(n*211%600)/600); th=a0+np.linspace(0,math.radians(125),70)
    for p in (0,math.pi):
        for r_ in np.linspace(.13,1,44):
            y=210+RR*1.0*r_*np.cos(th+p); x=70+RR*.082*r_*np.sin(th+p); np.add.at(s,(np.round(y).astype(int),np.round(x).astype(int)),(.55+.9*math.sin(min(1,r_*1.05)*math.pi)))
    s=cv2.GaussianBlur(s,(0,0),sigmaX=3.4,sigmaY=2.6); yy_,xx_=np.mgrid[0:420,0:140]; d=np.hypot((yy_-210)/RR,(xx_-70)/(RR*.082+4.)); dis=np.clip((1.02-d)/.10,0,1)*.13
    return np.clip(s*.115,0,.52)+dis.astype(np.float32)
def matriz(n):
    f=2*math.pi*n/N; dy=15*(math.sin(f)+.26*math.sin(2*f+1.)+.08*math.sin(3*f+2.2)); dx=6*math.sin(f+.7); an=.4+.55*(math.sin(f+2.1)+.24*math.sin(2*f+2.7))+.10*math.sin(3*f+.4)
    m=cv2.getRotationMatrix2D((float(PC[0]),float(PC[1])),-an+.4,SA*(1+.004*math.sin(f+.3))); m[0,2]+=CX-PC[0]+dx; m[1,2]+=CY-PC[1]+dy; return m
gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def luz(o,p,s,c,k):
    R=int(s*3.2)+2; x,y=p; a,b,c0,d=max(int(y)-R,0),min(int(y)+R,H),max(int(x)-R,0),min(int(x)+R,W); o[a:b,c0:d]+=(np.exp(-((gx[a:b,c0:d]-x)**2+(gy[a:b,c0:d]-y)**2)/(2*s*s))*k)[...,None]*f32(c)
GRA=[(lambda q:q/q.std())(cv2.GaussianBlur(rng(50+i).normal(0,1,(H,W)).astype(np.float32),(0,0),.6)) for i in range(5)]
def fin(o,n,k): r=rng(n); o=o+.30*(o-cv2.GaussianBlur(o,(0,0),.9)); return np.clip(o+np.roll(GRA[n%5],(int(r.integers(H)),int(r.integers(W))),(0,1))[...,None]*k+.5,0,255).astype(np.uint8)
def frame(n):
    by=np.float32(2.2*math.sin(2*math.pi*n/N+2.6)); w=olas(n); m=matriz(n); out=[]
    ag=capa(np.repeat(AG,3,2).astype(np.float32)[...,0],n/FPS if n>=XF else n/FPS,by)[610:]; 
    if n<XF: e=ss(n/XF*1.5-RT[610:]*.5); ag=ag*e+capa(AG[...,0].astype(np.float32),n/FPS+N/FPS,by)[610:]*(1-e)
    amp=(np.interp(yw,[610,655,750,1080],[0,2.8,5.8,10.5])[:,None]*ag).astype(np.float32); cre=np.clip(w-1.1,0,2.2)
    hp=helice(n); A_=cv2.getRotationMatrix2D((70,210),math.degrees(-TI),1.); A_[0,2]+=HB[0]-70; A_[1,2]+=HB[1]-210; MH=(np.vstack([m,[0,0,1]])@np.vstack([A_,[0,0,1]]))[:2]; ph=cv2.warpAffine(hp,MH,(W,H),flags=cv2.INTER_LINEAR)[...,None]
    pt=lambda x,y:(lambda q:(float(q[0]),float(q[1])))(m@np.array([x*2/3,y*2/3,1.]))
    for noche in (0,1):
        o=fondo(NOC if noche else DIA,n,by)
        if noche: o+=fondo(REF,n,by)*(1.+.10*np.pad(np.clip(w,-2,2.5),((610,0),(0,0)))[...,None])
        o[610:]+=((w*amp*(.62 if noche else 1.)))[...,None]*f32([1.05,1.0,.92] if not noche else [1.15,.9,.8])+(cre*amp*(.35 if not noche else .3))[...,None]*f32([1,1.02,1.08])
        p=cv2.warpAffine(AN if noche else AD,m,(W,H),flags=cv2.INTER_CUBIC); a=np.clip(p[...,3:]/255,0,1); hz_=f32([120,86,66]) if noche else f32([222,208,200])
        o=o*(1-a)+p[...,:3]*(.975)+hz_*a*.025
        o=o*(1-ph)+(f32([92,74,66]) if noche else f32([74,72,72]))*ph
        if noche:
            g=np.vstack([m,[0,0,1]])@np.array([[4,0,1.5],[0,4,1.5],[0,0,1.]]); o+=cv2.warpAffine(GW,g[:2],(W,H),flags=cv2.INTER_LINEAR)*.30
            c=pt(1270,291); fl={0:1.,1:1.,2:.72,3:.34,4:.12,8:.62,9:.8,10:.42,11:.15}.get((n+42)%60,0.)
            v=(80,255,80); luz(o,c,2.1,v,1.25*(1-.6*fl)); luz(o,c,2.,(170,190,170),.6); luz(o,c,8,v,.46); luz(o,c,30,v,.12)
            if fl: luz(o,c,2.8,(255,252,246),2.4*fl); luz(o,c,12,(255,248,240),.85*fl); luz(o,c,52,(255,244,232),.26*fl)
        out.append(fin(o,n,.75 if noche else .6))
    return out
if __name__=='__main__':
    if sys.argv[1]=='prueba':
        for n in map(int,sys.argv[2:]):
            for q,k in zip(frame(n),'dn'): cv2.imwrite(f'{k}{n}.png',q)
    else:
        cv2.setNumThreads(1); k,de=int(sys.argv[2]),int(sys.argv[3]); ff=[subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 60 -i - -c:v libx264 -preset ultrafast -qp 6 -pix_fmt yuv444p -threads 1 {q}_{k}.mkv'.split(),stdin=subprocess.PIPE) for q in ('dia','noche')]
        for n in range(N*k//de,N*(k+1)//de):
            for q,o in zip(ff,frame(n)): q.stdin.write(cv2.cvtColor(o,cv2.COLOR_BGR2RGB).tobytes())
        for q in ff: q.stdin.close(); q.wait()
        print('fin',k)
