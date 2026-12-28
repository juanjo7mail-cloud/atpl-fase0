# Crepúsculo: cielo violeta, pueblos dispersos, cabina encendida, luz roja (ala izquierda), destello y baliza
import cv2,numpy as np
W,H=1920,1080; HZ=465.; rng=np.random.default_rng(11)
def ss(x): x=np.clip(x,0,1); return x*x*(3-2*x)
Y=[0,130,280,400,500,570,615,642,652,690,760,870,980,1080]
CB=[(60,26,18),(82,37,28),(108,51,48),(120,61,70),(116,66,90),(102,72,116),(80,82,150),(66,86,168),(92,74,92),(74,55,56),(58,42,38),(44,32,28),(35,25,22),(30,22,19)]
NP=np.stack([np.interp(np.arange(H),Y,[c[k] for c in CB]) for k in range(3)],1).astype(np.float32)[:,None]; NP=np.concatenate([cv2.GaussianBlur(NP[:645],(1,41),10).reshape(645,1,3),cv2.GaussianBlur(NP[645:],(1,25),6).reshape(435,1,3)])
wx=(1.13-.24*np.linspace(0,1,W)).astype(np.float32)[None,:,None]      # el sol se puso por la izquierda
GR=cv2.GaussianBlur(rng.normal(0,1.5,(H,W)).astype(np.float32),(0,0),.7)[...,None]
ST=np.zeros((H,W),np.float32)
for _ in range(130):
    y=int(380*rng.random()**1.4)+4;x=int(rng.integers(4,W-4)); ST[y,x]+=min(rng.pareto(2.2)*16+8,120)*(1-y/420)
ST=cv2.GaussianBlur(ST,(0,0),.75)[...,None]*np.float32([2.6,2.4,2.3])
# pueblos: x2 de resolución en coordenadas del panorama del campo
PX,PY=1720,722
def pueblos():
    L=np.zeros((PY*2,PX*2,3),np.float32); cols=[(70,150,255),(95,175,255),(60,130,250),(195,220,255)]
    def pt(x,y,b,c):
        if HZ+3<y<PY-3 and 2<x<PX-2: L[int(y*2),int(x*2)]+=np.float32(c)*b
    V=[(150,486,26,40),(300,494,34,60),(470,484,22,34),(560,502,42,95),(700,489,30,55),(840,508,52,130),(985,487,26,48),(1090,499,40,85),(1230,491,30,55),(1350,512,50,110),(1480,488,24,40),(210,530,46,80),(430,545,60,120),(690,556,40,60),(1000,548,66,150),(1290,560,46,70),(120,585,40,45),(620,612,60,70),(1190,618,52,55),(350,660,46,30)]
    for cx,cy,sx,n in V:
        p=(cy-HZ)/215
        for a,b in zip(rng.normal(0,1,n)*rng.choice([.4,1],n),rng.normal(0,1,n)*rng.choice([.5,1],n)): pt(cx+a*sx*.62,cy+b*sx*.62*p*.62,min(rng.pareto(1.9)*.5+.25,3.),cols[rng.choice(4,p=[.48,.27,.13,.12])])
        an=rng.uniform(-.5,.5); 
        for t in np.linspace(-1,1,int(sx*.55)): pt(cx+t*sx*1.1,cy+np.sin(an)*t*sx*p*.9,rng.uniform(.18,.5),cols[0])
    for _ in range(170):   # casas sueltas
        y=HZ+6+230*rng.random()**1.6; pt(rng.uniform(5,PX-5),y,rng.uniform(.2,1.1),cols[rng.choice(4)])
    for (x0,y0,x1,y1,n) in ((60,640,820,520,70),(820,520,1500,505,60)):   # carreteras
        for t in np.linspace(0,1,n): pt(x0+(x1-x0)*t+rng.normal(0,.6),y0+(y1-y0)*t,rng.uniform(.12,.5),cols[rng.choice(4)])
    for x,y in ((932,722-8),(948,712),(1012,714),(1000,708)): pt(x,y,2.2,cols[1])
    f=cv2.GaussianBlur(L,(0,0),1.35,sigmaY=1.15)*4.4; g=cv2.GaussianBlur(L,(0,0),9,sigmaY=5)*7.5; h=cv2.GaussianBlur(L,(0,0),42,sigmaY=14)*14
    return cv2.resize(235*(1-np.exp(-f/235))+70*(1-np.exp(-g/70))+38*(1-np.exp(-h/38)),(PX,PY),interpolation=cv2.INTER_AREA) if 0 else (235*(1-np.exp(-f/235))+70*(1-np.exp(-g/70))+38*(1-np.exp(-h/38))).astype(np.float32)
PU=pueblos()
def fondo(o,gx,MY,h,wg):
    L=o@np.float32([.114,.587,.299]); low=cv2.resize(cv2.GaussianBlur(cv2.resize(L,(240,135),interpolation=cv2.INTER_AREA),(0,0),12),(W,H),interpolation=cv2.INTER_CUBIC)
    r=np.clip(L/np.maximum(low,1),.45,1.7)[...,None]; warm=np.clip((o[...,2]-o[...,0])/90.,0,1.3)[...,None]
    cie=NP*wx*r**1.25+np.float32([10,8,26])*np.clip(r-1.06,0,.6)*2.2*warm
    # campo: verde/ocre casi sin color, contraste de parcelas conservado
    tin=o/np.maximum(L[...,None],1); sue=NP*wx*np.clip(L/np.maximum(low,1),.4,1.8)[...,None]**1.15*(.72+.28*tin)
    lu=cv2.remap(PU,(gx*2+.5),(np.minimum(MY,711.)*2+.5).astype(np.float32),cv2.INTER_LINEAR)*ss((h-5)/14.)[...,None]
    m=np.clip((h+1)/3,0,1)[...,None]; return (cie*(1-m)+(sue+lu*1.1)*m+ST*(1-m)).astype(np.float32)
def avion(B,xg,yg):
    hsv=(B[...,1]-np.maximum(B[...,2],B[...,0])); reg=(xg>680)&(xg<882)&(yg>311)&(yg<356)
    L=B.mean(2,keepdims=True); vid=cv2.GaussianBlur(((hsv>6)&reg).astype(np.float32),(0,0),.9)[...,None]
    osc=cv2.GaussianBlur((((L[...,0]<34)&(xg>686)&(xg<722)&(yg>322)&(yg<350))).astype(np.float32),(0,0),.9)[...,None]   # salpicadero
    D=B*.30+L*.70; t=ss((yg-300)/110.)[...,None]; luz=np.float32([1.02,.74,.72])*(1-t)+np.float32([.62,.50,.52])*t
    o=(D/95.)**1.05*95*luz*.86
    o+=np.clip(B[...,2:]-B[...,:1]-55,0,120)*np.float32([.10,.14,.34])    # resto de luz del ocaso en el borde de ataque
    d=np.sqrt(((xg-712)/1.25)**2+(yg-341)**2)[...,None]
    cab=np.float32([44,104,176])*(.30+1.05*np.exp(-d/24.))*np.clip(.35+L/110.,.3,1.15)
    o=o*(1-vid)+cab*vid; o+=osc*(np.float32([60,150,235])*np.exp(-(((xg-713)/9.)**2+((yg-342)/3.6)**2))[...,None]*1.05+np.float32([30,64,104])*np.exp(-d/16.))
    rn=np.random.default_rng(5)     # esferas y pantallas
    for x,y,c in ((704,339.5,(120,230,150)),(709,341.5,(235,190,120)),(714,343.4,(90,190,255)),(719,345.4,(120,230,150)),(711.5,338.5,(110,200,255))): o+=np.exp(-((xg-x)**2+(yg-y)**2)/(2*.95**2))[...,None]*np.float32(c)*.8
    return np.clip(o,0,255).astype(np.float32)
def gl(xg,yg,x,y,rs): return sum(k*np.exp(-((xg-x)**2+(yg-y)**2)/(2*s*s)) for s,k in rs)[...,None]
_c={}
def capas(xg,yg):
    if not _c:
        import avion as av; al=av.mascara()[...,None]
        _c['n']=gl(xg,yg,929.3,253,((1.7,1.),(5.5,.42),(19,.10)))*np.float32([46,40,255])*1.1+al*gl(xg,yg,915,262,((26,.10),))*np.float32([20,20,255])
        _c['s']=gl(xg,yg,936,251,((2.3,2.2),(9,.75),(34,.2)))*np.float32([255,250,244])+gl(xg,yg,614.5,322,((1.6,1.),(8,.4),(24,.10)))*np.float32([255,250,244])+al*gl(xg,yg,930,275,((75,.20),))*np.float32([255,246,236])
        _c['b']=gl(xg,yg,1093.6,244.3,((2.1,1.5),(8,.5),(26,.13)))*np.float32([36,34,255])+al*gl(xg,yg,1096,262,((34,.20),))*np.float32([26,26,255])
    return _c
def pul(n,o,T): return {k+o:v for k,v in T.items()}.get(n%24,0.)
def luces(n,M,xg,yg):
    c=capas(xg,yg); e=pul(n,6,{0:1.,1:.35,3:.85,4:.25}); b=pul(n,16,{0:.4,1:1.,2:.8,3:.45,4:.15})
    return cv2.warpAffine((c['n']*(1-.8*min(e,1))+c['s']*e+c['b']*b).astype(np.float32),M,(W,H),flags=cv2.INTER_LINEAR)
