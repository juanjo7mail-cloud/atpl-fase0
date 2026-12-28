# Hora azul sobre la toma real: cielo, tierra, embalse, luces en las casas de verdad, cabina y luces de navegación
import cv2,numpy as np
import mate3 as mt
p=np.load('pan3g.npz'); PAN=cv2.resize(np.load('pan3.npy'),(2700,1700),interpolation=cv2.INTER_AREA).astype(np.float32); X0,Y0=int(p['X0']),int(p['Y0']); PH,PW=PAN.shape[:2]; ss=lambda x:(lambda q:q*q*(3-2*q))(np.clip(x,0,1)); lu=lambda q:q@np.float32([.114,.587,.299])
CR=np.array([(0,768),(160,768),(230,790),(330,798),(470,796),(560,812),(700,797),(850,785),(940,803),(1030,815),(1080,790),(1140,772),(1240,776),(1330,763),(1470,752),(1560,742),(1640,752),(1730,755),(1800,745),(1900,739),(2000,736),(2080,764),(2150,770),(2240,757),(2330,765),(2450,788),(2576,790)],np.float32)*1.048
RID=cv2.GaussianBlur(np.interp(np.arange(PW),CR[:,0],CR[:,1]).astype(np.float32)[None],(0,0),9)[0]
_x=np.arange(PW,dtype=np.float32); _d=np.clip(_x-(1036-X0-14-150),0,None); _u=(1036-X0-14-245)-(_d+np.where(_d<260,_d*_d*.4/520,.4*(_d-130))+6*np.sin(_d/88.)*np.clip(_d/60,0,1)); _e=np.interp(_u,_x,RID)-30*np.sin(_d/300.)*np.clip(_d/90,0,1)-.02*_d+2; _w=np.clip(_d/120,0,1); RID=(RID*(1-_w)+_e*_w).astype(np.float32)      # la línea de cumbres sigue al panorama nuevo
def lentes():
    r=np.random.default_rng(12); L=lu(PAN).astype(np.float32); th=L-cv2.GaussianBlur(L,(0,0),5); mx=(th==cv2.dilate(th,np.ones((5,5))))&(th>20); yy,xx=np.nonzero(mx); k=(yy>1005)&(yy<1440)&(xx>250); yy,xx=yy[k],xx[k]
    den=cv2.GaussianBlur(mx.astype(np.float32),(0,0),28); den/=np.percentile(den[1080:1300],95); ba=cv2.resize(r.normal(0,1,(PH//42,PW//70)).astype(np.float32),(PW,PH),interpolation=cv2.INTER_CUBIC); ba=np.clip(.55+.62*ba,.05,1.6); pr=np.clip(den[yy,xx],.03,1)**1.9*.60*ba[yy,xx]; k=r.random(len(yy))<pr; yy,xx=yy[k],xx[k]; print('luces',len(yy))
    col=np.float32([(62,140,250),(90,172,255),(48,118,245),(190,222,255)]); M=np.zeros((PH,PW,3),np.float32); amp=np.minimum(r.pareto(2.0,len(yy))*.55+.28,3.2)*np.clip(.55+(yy-1000)/420.,.55,1.4); c=col[r.choice(4,len(yy),p=[.58,.24,.14,.04])]
    np.add.at(M,(yy,xx),c*amp[:,None]); g=lambda s,q:cv2.GaussianBlur(M,(0,0),s,sigmaY=s*.8)*q
    f=g(.95,5.2); h=g(5,11.); w=g(30,58.); return (245*(1-np.exp(-f/245))+75*(1-np.exp(-h/75))+46*(1-np.exp(-w/46))).astype(np.float32)
LUZ=lentes()
def paisaje(o,pa,pb):
    """o: paisaje de día; pa,pb: coordenadas de cada píxel en el panorama."""
    rd=cv2.remap(RID[None],pa,np.zeros_like(pa),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); h=rd-pb; L=lu(o); lf=cv2.resize(cv2.GaussianBlur(cv2.resize(L,(240,135),interpolation=cv2.INTER_AREA),(0,0),5),(L.shape[1],L.shape[0]),interpolation=cv2.INTER_LINEAR)
    Y=[-40,0,40,110,220,380,700]; CB=[(112,86,92),(122,92,98),(126,86,82),(112,68,56),(88,48,34),(64,32,20),(44,20,11)]; sky=np.dstack([np.interp(h,Y,[c[k] for c in CB]) for k in range(3)]).astype(np.float32); r=np.clip(L/np.maximum(lf,1),.7,1.35)[...,None]; nub=ss((L-205)/34)*ss((150-h)/120); sky=sky*r**1.5*(1-.20*nub[...,None])
    l=np.clip(lf,1,None)*np.clip(L/np.maximum(lf,1),.3,2.2)**.86; v=(np.clip(l,0,235)/255)**1.75*84; tin=np.clip(o/np.maximum(L[...,None],1),.6,1.5); suelo=v[...,None]*np.float32([1.42,.96,.70])*(.75+.25*tin)*(1-.30*ss((L-lf-14)/40))[...,None]
    d=np.clip(-h,0,None); suelo=suelo+np.float32([44,30,27])*np.exp(-d/95.)[...,None]                       # bruma azul al pie del cielo
    agua=ss((82-cv2.GaussianBlur(L,(0,0),2))/34)*ss((cv2.GaussianBlur(o[...,0]-o[...,2],(0,0),2)-8)/14)*ss((d-330)/60); suelo=suelo*(1-agua[...,None])+np.float32([66,38,24])*agua[...,None]
    m=ss((h+7)/14)[...,None]; o=sky*m+suelo*(1-m); return o+cv2.remap(LUZ,pa,pb,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)*(1-m)
VEN=[(485,271),(541,270),(546,277),(531,327),(527,331),(478,332),(469,326),(468,317)]; PAR=[(425,288),(447,264),(474,261),(457,298),(450,303)]
def masc(P):
    m=np.zeros((1300*2,1036*2),np.uint8); cv2.fillPoly(m,[(np.array(P)*2).astype(np.int32)],255,cv2.LINE_AA); return cv2.GaussianBlur(cv2.resize(m,(1036,1300),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),.8)
MV,MP=masc(VEN),masc(PAR); CAL=cv2.GaussianBlur(np.maximum(MV,MP*.6),(0,0),11)
def avion(o,u,v):
    """chapa blanca en la hora azul: ambiente crepuscular claro, volumen marcado, panza con luz cálida del suelo y cabina encendida"""
    L=lu(o)[...,None]; x=np.clip(L,0,255)/255; t=ss((v-250)/120.)[...,None]
    q=x**1.6*np.float32([226,200,189])*(1.04-.33*t); q=q+x**1.2*np.float32([2,9,20])*t          # panza
    mv=cv2.remap(MV,u,v,cv2.INTER_LINEAR)[...,None]; mp=cv2.remap(MP,u,v,cv2.INTER_LINEAR)[...,None]; ca=cv2.remap(CAL,u,v,cv2.INTER_LINEAR)[...,None]
    cab=x**1.05*np.float32([118,198,258])+np.float32([10,28,48]); q=q*(1-mv)+cab*mv; q=q*(1-mp)+(x**1.05*np.float32([100,116,154])+np.float32([12,34,58]))*mp
    return q+ca*(1-mv)*np.float32([14,40,72])
def puntas(i):      # punta del ala cercana (derecha), punta de la lejana (izquierda) y cola, en la referencia
    a=mt.key(mt.ALA,i)[3]+[mt.OX,mt.OY]; l=mt.key(mt.LEJ,i); l=(l[0]+l[3])/2+[mt.OX,mt.OY]; l[0]=np.interp(i,mt.KF,[70,75,75.5,74,63,29.6,-13,-24])+60+mt.OX; return a,l+[3,0]
