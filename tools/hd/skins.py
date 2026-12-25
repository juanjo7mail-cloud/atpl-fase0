from PIL import Image; import numpy as np, cv2
O='/home/claude/atpl-fase0/r3d/'; a=cv2.imread('/home/claude/ext/f16/Models/Liveries/Block50/00-0220.png',cv2.IMREAD_UNCHANGED); al=a[...,3]; a=a[...,:3].copy(); m=np.zeros(a.shape[:2],np.uint8); k=2048/1500
for x0,y0,x1,y1 in ((394,116,420,162),(246,316,292,344),(246,372,292,400),(1086,993,1117,1040),(556,333,576,382),(660,313,690,344),(660,372,690,404),(844,726,888,758),(854,802,880,826),(1208,183,1286,216),(1248,133,1318,178),(1174,234,1268,270),(1171,306,1264,340),(1211,358,1294,394),(1248,392,1318,436),(1282,90,1334,136),(1332,74,1360,102),(1282,434,1334,482),(1330,470,1360,498),(1306,56,1424,78),(1306,494,1424,516),(1060,60,1068,62)): m[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]=255
f=cv2.inpaint(a,m,7,cv2.INPAINT_TELEA); n=np.random.default_rng(1).normal(0,2.2,a.shape[:2]).astype(np.float32); n=cv2.GaussianBlur(n,(0,0),.8)*2; f=f.astype(np.float32); f[m>0]+=n[m>0][:,None]
yy,xx=np.mgrid[0:2048,0:2048]; r=np.hypot(xx-102*k,yy-1192*k); q=(r>52*k)&(r<92*k); f[q]=(26,25,24)
# relieve de paneles: contraste local, ligera patina y tono gris azulado
g=np.clip(f,0,255); l=cv2.GaussianBlur(g,(0,0),14); s=np.ones_like(al,bool); s[1560:]=0; s[1150:,:1130]=0; s[:, :]&=al>200; d=g+(g-l)*.9; pt=cv2.resize(np.random.default_rng(4).normal(0,1,(40,40)).astype(np.float32),(2048,2048),interpolation=cv2.INTER_CUBIC)+.6*cv2.resize(np.random.default_rng(5).normal(0,1,(150,150)).astype(np.float32),(2048,2048),interpolation=cv2.INTER_CUBIC); d=d*(1+pt[...,None]*.022); g=np.where(s[...,None],d,g)
w=np.where((al<200)[...,None],cv2.dilate(g.astype(np.float32),np.ones((9,9))),g); w=np.where((al<200)[...,None]&(w.sum(2,keepdims=True)<30),130,w); cv2.imwrite(O+'f16.webp',np.clip(w,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
# A320: librea con cola pintada (misma formula que hero3.py, llevada a UV con la malla)
import json; b=open(O+'a320.bin','rb').read(); H={h['n']:h for h in json.load(open(O+'a320.json'))}; h=H['piel']; v=h['v']; o=h['off']; P=np.frombuffer(b,np.uint16,v*3,o).reshape(-1,3)/65535*h['sc']+h['lo']; o+=(v*6+3)//4*4; o+=(v*3+3)//4*4; U=np.frombuffer(b,np.uint16,v*2,o).reshape(-1,2)/65535*h['us']+h['ul']; o+=v*4; I=np.frombuffer(b,np.uint32 if h['b'] else np.uint16,h['i'],o).reshape(-1,3)
t=cv2.imread('fus.png'); S=4096; F=np.full((S,S),-99.,np.float32); fv=-P[:,1]+.62*P[:,2]
for tri in I:
    p=P[tri]
    if U[tri,1].min()<.375 or p[:,1].max()>-8 or np.abs(p[:,0]).max()>2.35: continue
    u=np.stack([U[tri,0]*S,(1-U[tri,1])*S],1); x0,y0=np.floor(u.min(0)).astype(int)-1; x1,y1=np.ceil(u.max(0)).astype(int)+2; x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,S),min(y1,S); D=(u[1,0]-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(u[1,1]-u[0,1])
    if abs(D)<1e-6: continue
    Y,X=np.mgrid[y0:y1,x0:x1]; X=X+.5;Y=Y+.5; b1=((X-u[0,0])*(u[2,1]-u[0,1])-(u[2,0]-u[0,0])*(Y-u[0,1]))/D; b2=((u[1,0]-u[0,0])*(Y-u[0,1])-(X-u[0,0])*(u[1,1]-u[0,1]))/D; ok=(b1>-.06)&(b2>-.06)&(b1+b2<1.06); f3=fv[tri]; F[y0:y1,x0:x1][ok]=(f3[0]+b1*(f3[1]-f3[0])+b2*(f3[2]-f3[0]))[ok]
t=t.astype(np.float32); t[F>12.55]*=np.array([.10,.68,.98]); t[F>12.95]=cv2.imread('fus.png').astype(np.float32)[F>12.95]*np.array([.46,.23,.13]); cv2.imwrite(O+'a320.webp',cv2.resize(np.clip(t,0,255).astype(np.uint8),(2048,2048),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
e=cv2.imread('/home/claude/ext/A320-family/Models/Liveries/CFM-NEO/2k/CFM-LEAP-white.png'); cv2.imwrite(O+'a320m.webp',cv2.resize(e,(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82])
gt=cv2.imread('/home/claude/ext/A320-family/Models/Fuselage/res/LandingGears.png'); cv2.imwrite(O+'a320t.webp',cv2.resize(gt,(512,512),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,78]); np_=cv2.imread('/home/claude/ext/f16/Models/nozzle-GE.png'); print(np_ is not None and np_.shape)
