# Hora azul: reilumina el cielo, las nubes y el avión del clip de día y añade ciudad y luces
import cv2,numpy as np
from mask import poly
rng=np.random.default_rng(7); H,W=1080,1920
def ss(x): x=np.clip(x,0,1); return x*x*(3-2*x)
# perfil vertical (fila de pantalla -> BGR). Horizonte en ~443
Y=[0,150,300,370,410,432,443,452,475,540,650,800,950,1080]
CB=[(88,44,22),(112,62,34),(148,98,64),(156,120,96),(138,126,138),(116,134,192),(102,124,192),(126,118,144),(130,106,102),(112,87,74),(88,66,53),(62,46,36),(44,30,23),(38,25,19)]
NP=np.stack([np.interp(np.arange(H),Y,[c[k] for c in CB]) for k in range(3)],1).astype(np.float32)[:,None]
NP=cv2.GaussianBlur(NP,(1,41),9).reshape(H,1,3)
wx=(1+.10*np.linspace(-1,1,W)).astype(np.float32)[None,:,None]   # algo más claro hacia donde se puso el sol
GR=cv2.GaussianBlur(rng.normal(0,1.5,(H,W)).astype(np.float32),(0,0),.7)[...,None]
# estrellas tenues (fijas, arriba)
ST=np.zeros((H,W),np.float32)
for _ in range(150):
    y=int(300*rng.random()**1.4)+4;x=int(rng.integers(4,W-4)); a=rng.pareto(2.2)*16+8; ST[y,x]+=min(a,120)*(1-y/330)
ST=cv2.GaussianBlur(ST,(0,0),.75)[...,None]*np.float32([2.6,2.4,2.2])
# ciudad: plano del suelo en coordenadas del clip (y 600..1000), se mueve más despacio que las nubes
CY0,CY1,CW_=590,990,2500; hz=447.
def ciudad():
    L=np.zeros((CY1-CY0,CW_,3),np.float32)
    def pt(X,D,b,c):
        D=D-.035   # D: profundidad (1 = cerca)
        y=hz+(CY1-hz)*D-CY0
        if 1<y<L.shape[0]-2 and 1<X<CW_-2: L[int(y),int(X)]+=np.float32(c)*b
    cols=[(70,150,255),(95,175,255),(60,130,250),(190,215,255)]
    for cx,D,sx,n in ((620,.355,120,260),(1180,.385,170,420),(1560,.36,130,300),(1880,.40,160,380),(230,.385,130,300),(330,.52,190,520),(760,.41,130,300),(1010,.62,240,760),(1420,.47,170,380),(1690,.70,260,820),(2050,.50,200,480),(2320,.66,180,420),(560,.80,240,560),(130,.72,150,300)):
        px=rng.normal(0,1,n)*sx*rng.choice([.35,1],n,p=[.55,.45]); dz=rng.normal(0,1,n)*.055*rng.choice([.4,1],n)
        for a,b in zip(px,dz):
            d=D+b*D
            if d>.33: pt(cx+a*D*1.3,d,min(rng.pareto(1.9)*.45+.16,3.2),cols[rng.choice(4,p=[.5,.27,.13,.1])])
        for _ in range(5):   # carreteras
            an=rng.uniform(0,np.pi); ln=sx*rng.uniform(.8,1.9)
            for t in np.linspace(-1,1,int(ln/7)): pt(cx+np.cos(an)*ln*t+rng.normal(0,1.5),D+np.sin(an)*ln*t*.00045*D,rng.uniform(.12,.4),cols[0])
    dep=ss((np.arange(CY0,CY1)-CY0)/40.)[:,None,None]
    f=cv2.GaussianBlur(L,(0,0),1.25,sigmaY=.95)*3.7; g=cv2.GaussianBlur(L,(0,0),10,sigmaY=3.8)*5; h=cv2.GaussianBlur(L,(0,0),52,sigmaY=15)*7; f=230*(1-np.exp(-f/230)); g=60*(1-np.exp(-g/60)); h=60*(1-np.exp(-h/60))
    return ((f+g)*dep).astype(np.float32),(h*dep).astype(np.float32)
CF,CH_=ciudad(); print('ciudad max',CF.max(),CH_.max())
def cielo(z,s,MX,my0):
    L=z@np.float32([.114,.587,.299]); warm=np.clip((z[...,2]-z[...,0])/90.,0,1.4)
    yy=np.arange(H)[:,None]; bajo=ss((yy-446)/16.)
    # cielo: conserva textura; más abajo: separa nube de bruma
    low=cv2.resize(cv2.GaussianBlur(cv2.resize(L,(240,135),interpolation=cv2.INTER_AREA),(0,0),14),(W,H),interpolation=cv2.INTER_CUBIC)
    r=np.clip(L/np.maximum(low,1),.5,1.4); cie=NP*wx*(r**1.5)[...,None]
    hz_=np.interp(np.arange(H),[446,560,700,850,1080],[178,172,150,128,112]).astype(np.float32)[:,None]
    c=ss((L-hz_)/62.); gr=np.interp(np.arange(H),[446,600,760,1080],[.45,.7,.9,1.]).astype(np.float32)[:,None]
    sh=np.clip(L/200.,.35,1.25)[...,None]
    nub=np.float32([186,150,124])*sh**1.55+np.float32([10,30,58])*(ss((L-185)/50.)*warm)[...,None]
    hazeN=NP*wx*np.clip(L/hz_,.6,1.25)[...,None]**1.3
    # nubes oscuras (sombra) también tapan la ciudad
    bank=ss((yy-905)/70.)*ss((L-95)/40.); tap=np.maximum(c,bank)
    sue=hazeN*(1-(c*gr)[...,None])+nub*(c*gr)[...,None]
    vg=-np.interp(my0,[447,760,1000],[0,1.9,3.6]).astype(np.float32)[:,None]
    mx=(MX-vg*s+0).astype(np.float32); my=np.repeat((my0-CY0)[:,None],W,1).astype(np.float32)
    f=cv2.remap(CF,mx,my,cv2.INTER_LINEAR); h=cv2.remap(CH_,mx,my,cv2.INTER_LINEAR)
    sue=sue+f*((1-tap)**1.6)[...,None]*1.3+h*1.4*(.55+.45*tap*np.clip(L/170,.4,1.2))[...,None]
    b=bajo[...,None]; return (cie*(1-b)+sue*b+ST).astype(np.float32)
# --- avión
VEN=[(760.7,510),(783.3,509.3),(805,508.3),(826.7,507.3),(848.3,506.5),(871,505.2),(893,504.3),(916,503.3),(1003.7,500),(1026.7,499),(1049,498),(1072,496.7),(1095,495.7),(1117.7,495),(1140,493.7),(1169,492.3),(1205.7,490.7),(1233.3,489.7),(1255.7,488.7),(1278,487.3),(1300,485.7),(1322,484.7),(1344,483.7),(1365.3,483),(1386,482.3),(1407,481.3),(1428,479.7),(1450,478.6)]
xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def el(x,y,a,b,s=1.): d=np.sqrt(((xx-x)/a)**2+((yy-y)/b)**2); return ss((1.-d)*min(a,b)/s+.5)
WIN=np.zeros((H,W,3),np.float32)
for i,(x,y) in enumerate(VEN):
    b=[1,.92,1,.3,1,.85,1,.95][i%8]*rng.uniform(.85,1.05); b=.12 if i in (3,10,21) else b
    WIN+=el(x,y,6.2,8.2)[...,None]*np.float32([128,204,268])*b*(1-.22*np.clip((yy-y)/8,-1,1))[...,None]
# cabina de mando: luz tenue
ck=np.zeros((H,W),np.uint8); cv2.fillPoly(ck,[np.int32([(1624,460),(1642,456),(1641,480),(1626,481)]),np.int32([(1646,455),(1667,466),(1646,480)])],255); ck=cv2.GaussianBlur(ck.astype(np.float32)/255,(0,0),.9)
WIN+=ck[...,None]*np.float32([62,104,122])*np.clip((yy-448)/30,.3,1)[...,None]
WG=cv2.GaussianBlur(WIN,(0,0),7)*.34; VMK=np.clip(WIN.max(2,keepdims=True)/60,0,1)
al=cv2.GaussianBlur(poly().astype(np.float32)/255,(0,0),.6)[...,None]
COLA=cv2.GaussianBlur((xx<640).astype(np.float32),(0,0),12)[...,None]
def avion(C):
    C=C.astype(np.float32); L=C.mean(2,keepdims=True); D=C*.35+L*.65
    t=ss((yy-425)/190.)[...,None]     # arriba recibe cielo azul; la panza, algo de calor de la ciudad
    # luna alta y detrás de la cámara: el blanco se lee blanco frío; la panza recibe el rebote de las nubes
    luz=np.float32([1.80,1.61,1.45])*(1-t)+np.float32([1.30,1.15,1.06])*t
    o=(D/150.)**1.16*150*luz; o=np.where(o>190,190+58*(1-np.exp(-(o-190)/58)),o)
    # cola azul marino (solo la cola, no el rótulo): el color sale del clip de día y se levanta la sombra para que no se pierda en el cielo
    az=ss((C[...,:1]-C[...,2:]-3)/30.)*ss((92-L)/40.)*COLA; o=o*(1-.45*az)+az*(np.float32([46,21,9])+L*np.float32([.95,.50,.28]))
    w=np.clip(WIN.max(2,keepdims=True)/200,0,1); return o*(1-w*.9)+WIN+WG
NAV=(1021.,516.); EST=(1012.,511.)
def glow(x,y,rs): return sum(k*np.exp(-((xx-x)**2+(yy-y)**2)/(2*s*s)) for s,k in rs)[...,None]
Gn=glow(*NAV,((2.6,1.),(9,.36),(34,.085)))*np.float32([95,255,60])*1.05
Gs=glow(*EST,((3.6,2.2),(15,.75),(60,.20)))*np.float32([255,250,244])+glow(868,430,((14,.4),(46,.14)))*np.float32([255,250,244])
Gs+=al*glow(1010,540,((120,.22),))*np.float32([255,245,235])
Gb=glow(1147,427,((3.2,1.5),(13,.5),(44,.12)))*np.float32([40,38,255])+al*glow(1147,440,((80,.12),))*np.float32([30,30,255])
def pul(n,o,T): return {k+o:v for k,v in T.items()}.get(n%24,0.)
def luces(n,M):
    e=pul(n,6,{0:1.,1:.35,3:.85,4:.25}); b=pul(n,17,{0:.45,1:1.,2:.6,3:.2})
    G=Gn*(1-min(e,1))+(Gs*e if e else 0)+(Gb*b if b else 0)
    return cv2.warpAffine(G.astype(np.float32),M,(W,H),flags=cv2.INTER_LINEAR)
