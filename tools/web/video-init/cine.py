# Acabado aire-aire de la Cessna: turbulencia multifrecuencia, alabeo con relieve, luz de contorno, hélice y grano
import cv2,numpy as np,math
from scipy.interpolate import RBFInterpolator
T=240
# ---------- movimiento ----------
def ruido(sem,k0,p,kmax,rms,k1=1):
    """Suma de armónicos de 0,1 Hz con fase al azar: suena a turbulencia y cierra exacto a los 10 s."""
    r=np.random.default_rng(sem); n=np.arange(T); lento=np.zeros(T); rap=np.zeros(T)
    for k in range(k1,kmax+1):
        s=np.sin(2*math.pi*k*n/T+r.uniform(0,2*math.pi))*r.uniform(.6,1.2)/(1+(k/k0)**p)
        if k<=4: lento+=s
        else: rap+=s
    e=1+.75*np.sin(2*math.pi*n/T+r.uniform(0,6.28))+.35*np.sin(4*math.pi*n/T+r.uniform(0,6.28))     # rachas: ratos en calma y ratos movidos
    s=lento+rap*np.clip(e,.15,2.2); s-=s.mean(); return s*rms/s.std()
ALT=ruido(21,1.7,1.9,18,4.6); AVA=ruido(5,1.4,2.2,10,3.4)                       # altura y avance, en píxeles
CAB=ruido(33,4.,2.1,16,.20)-.030*np.gradient(ALT)*2; ALA=ruido(8,3.6,1.9,20,.42); GUI=ruido(14,3.2,2.2,12,.24)   # cabeceo, alabeo y guiñada, en grados
CX=ruido(41,2.,1.5,26,.75); CY=ruido(52,2.,1.5,26,.8); CG=ruido(63,2.,1.8,14,.022)     # la cámara también vuela: vibra todo el plano a la vez
# ---------- relieve: metros hacia la cámara de cada punto del avión (el alabeo mueve las puntas, no el fuselaje) ----------
def relieve():
    P=[(600,340,.3),(600,400,.3),(700,345,.5),(700,410,.5),(800,350,.5),(800,412,.5),(900,350,.4),(900,400,.4),(1000,345,.2),(1000,385,.2),(1080,300,0),(1095,245,0),(1130,250,0),(1095,365,.2),(1160,354,1.7),(1125,354,.9),
       (735,308,.6),(790,291,1.8),(850,272,3.1),(900,258,4.2),(950,246,5.3),(1020,257,5.4),(985,275,5.3),(960,286,4.8),(905,311,3.),(855,325,1.),(870,290,3.4),(797,307,2.6),(765,352,1.5),(735,398,.6),
       (614,322,-5.3),(660,317,-2.9),(700,314,-.6),(676,331,-.8),(816,445,1.2),(798,418,.8),(745,443,-1.2),(757,418,-.6),(635,445,0),(630,418,0),(500,340,0),(500,450,0),(900,500,.3),(1230,350,1.),(1230,200,1.),(900,150,3.)]
    P=np.array(P,float); gx,gy=np.meshgrid(np.arange(0,1281,16),np.arange(0,721,16)); z=RBFInterpolator(P[:,:2],P[:,2],kernel='linear')(np.stack([gx.ravel(),gy.ravel()],1)).reshape(gx.shape)
    return cv2.GaussianBlur(cv2.resize(np.clip(z,-5.5,5.5).astype(np.float32),(1280,720),interpolation=cv2.INTER_CUBIC),(0,0),5)
Z=relieve()*61.     # 61 px por metro
RX0,RY0,RX1,RY1=720,60,1740,900      # zona del fotograma que ocupa el avión
_x,_y=np.meshgrid(np.arange(RX0,RX1,dtype=np.float32),np.arange(RY0,RY1,dtype=np.float32))
def mapa(n):
    """Para cada píxel de la zona, de dónde sale en el recorte original."""
    a=math.radians(CAB[n]); tx=1920*.645+AVA[n]; ty=470+ALT[n]; X=_x-tx; Y=_y-ty; c,s=math.cos(a),math.sin(a)
    u=(c*X+s*Y+861).astype(np.float32); v=(-s*X+c*Y+353).astype(np.float32); z=cv2.remap(Z,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    cg=math.cos(math.radians(GUI[n]*4)); return ((u-861)/cg+861-z*math.sin(math.radians(GUI[n]))).astype(np.float32),(v-z*math.sin(math.radians(ALA[n]))).astype(np.float32)
# ---------- luz ----------
def contorno(al):
    """Bordes que miran arriba y hacia el sol (izquierda) y franja por la que entra la luz del fondo."""
    g=cv2.GaussianBlur(al,(0,0),1.5); nx=cv2.Sobel(g,cv2.CV_32F,1,0); ny=cv2.Sobel(g,cv2.CV_32F,0,1); m=np.hypot(nx,ny)+1e-4; cara=np.clip(.88*ny/m+.40*nx/m,0,1)**1.4
    fino=np.clip(1-cv2.GaussianBlur(al,(0,0),1.5),0,.5)*2; ancho=np.clip(1-cv2.GaussianBlur(al,(0,0),6.),0,.5)*2
    macizo=np.clip((cv2.GaussianBlur(al,(0,0),7)-.30)/.25,0,1)     # antenas, ruedas y barras finas no se encienden enteras
    rim=(fino*.9+ancho*.30)*cv2.GaussianBlur(cara*np.clip(m*3,0,1),(0,0),1.2)*(.25+.75*macizo)
    w=.62*np.clip(1-cv2.GaussianBlur(al,(0,0),2.2),0,1)+.38*np.clip(1-cv2.GaussianBlur(al,(0,0),9),0,1); w=w*(.35+.65*macizo); return (rim*al).astype(np.float32),(w*al).astype(np.float32)
# ---------- hélice: dos palas a unas 2400 rpm; la cámara las ve girar despacio al revés, como en una toma real ----------
def helice(xg,yg,n,noche):
    pu=(xg-586.2)/12.5; pv=(yg-362)/70.; r=np.hypot(pu,pv); th=np.arctan2(pv,pu); ph=math.radians(-12*n+34)
    d=np.abs((th-ph+math.pi/2)%math.pi-math.pi/2); br=math.radians(40); paso=1/(1+np.exp((d-br)/.17))              # estela de cada pala durante la exposición
    cuerda=np.clip((r-.10)/.16,0,1)*np.clip((1.0-r)/.05,0,1)*(1.05-.45*r)*np.clip(.42/np.maximum(r,.30),.45,1.25)     # ancha en la raíz, afilada en la punta; más tenue donde corre más
    a=np.clip(cuerda*(.13+.27*paso),0,.62); punta=np.clip(1-np.abs(r-.955)/.035,0,1)*(.09+.13*paso)
    refl=paso*cuerda*np.clip(-np.sin(th)*.75-np.cos(th)*.35,0,1)**2*(.55+.45*math.cos(2*ph+.6))                        # destello del sol cuando la pala mira a la luz
    c=np.float32([50,60,72]) if not noche else np.float32([46,34,32]); p=np.float32([110,185,225]) if not noche else np.float32([92,74,74]); q=np.float32([95,170,235])*.42 if not noche else np.float32([110,84,84])*.22
    return np.dstack([c*a[...,None]+p*punta[...,None]+q*refl[...,None],np.clip(a+punta*.8,0,.8)]).astype(np.float32)
# ---------- película ----------
_g=[cv2.GaussianBlur(np.random.default_rng(700+i).normal(0,1,(1200,2040)).astype(np.float32),(0,0),.62) for i in range(6)]; _g=[g/g.std() for g in _g]
def grano(n,L,s):
    r=np.random.default_rng(9000+n); g=_g[n%6]; y,x=int(r.integers(0,120)),int(r.integers(0,120)); g=g[y:y+1080,x:x+1920]
    if r.random()<.5: g=g[:,::-1]
    return g*s*(1.15-.55*np.clip(L/255,0,1))
