import math,sys,json,re; sys.path.insert(0,'/home/claude/lo27'); from q27 import *
s,c,t,D=math.sin,math.cos,math.tan,math.pi/180; n=lambda x:(round(x)-1)%360+1
V={'hr01':n(215-180-7),'hr03':80*s(60*D),'hr04':72*5/60,'hr05':n(134-3+12+286+180),'hr06':n(230-20),'hr07':150*8/60,'hr08':n(270-98),'hr15':n(312+2+148+180-10),'hr16':(100+12,100+20),'hr17':50*3/60,'hr18':45-math.asin(30*s(45*D)/120)/D,'hr19':n(320+45),'hr21':2*5*60/5,'hr22':t(.28*D)*5*6076,'hr22x':t(1.*D)*5*6076,'hr23':t(.75*D)*18520,'hr23a':t(.75*D)*8*1852,'hr23b':t(3*D)*18520,'hr23c':t(.21*D)*18520,'hr24':5*120*3.5/3,'24b':5*140*3.5/3,'24c':5*160*3.5/3,'hr25':700*3/20,'hr26':math.atan(5700/(9*6076))/D,'hr26b':t(3*D)*9*6076,'hr29':80/20000*1000,'hs11':5000-540,'hs19':18/600}
for k,v in V.items(): print(k,v)
# comprobación geométrica independiente: HSI/CDI/VDF por coordenadas
def rad(x,y): return n(math.atan2(x,y)/D)   # radial de la posición (x este, y norte)
P=lambda r,d=50:(d*s(r*D),d*c(r*D))
def cdi(r,obs):   # puntos (1=2°, + = aguja a la derecha) y TO/FROM
    x,y=P(r); a=((r-obs+180)%360)-180; to=abs(a)>90; dev=(-a) if not to else (((r-obs-180+180)%360)-180); return ('TO' if to else 'FROM', dev/2)
print('hr13 radial 275, curso 100 →',cdi(275,100),'285→',cdi(285,100)); print('hr14 radial 234, OBS 240 →',cdi(234,240)); 
x,y=P(155); d=lambda a:(s(a*D),c(a*D)); 
def cross(px,py,h,r):   # ¿corta el radial r por delante?
    hx,hy=d(h); rx,ry=d(r); det=hx*(-ry)+rx*hy; k=(-px*(-ry)-rx*py)*1/det if det else None; 
    import numpy as np; A=np.array([[hx,-rx],[hy,-ry]]); k,m=np.linalg.solve(A,[-px,-py]); return round(k,1),round(m,1)
print('hr19 rumbo 005 →',cross(x,y,5,140),' 275 →',cross(x,y,275,140))
x,y=P(275); print('hr13 rumbo 070 hacia radial 280',cross(x,y,70,280))
# hr02: viento norte, rumbo 090
x,y=-60,0
for k in range(3): print('hr02 QDM',n(math.atan2(-x,-y)/D),end=' '); x+=12; y-=2.2
ALL=Q061+Q021+Q031+Q040; assert len(Q061)==30 and len({q[0] for q in ALL})==len(ALL)
for q in ALL: assert len(set(q[3]))==4 and len(q[4])==len(q[5]),q[0]
print('\nlongitud de la correcta frente a la media:'); print([q[0] for q in ALL if len(q[3][0])>1.35*sum(map(len,q[3][1:]))/3 and len(q[3][0])>25])
# parecidos con el banco existente
import difflib,glob
B=[]
for p in ('061','021','031','040'):
    for m in re.finditer(r'\["([^"]{1,12})", ?"(0\d\d[\d.]*)", ?"\w", ?(?:"[^"]*"|null), ?"((?:[^"\\]|\\.)*)"',open(f'/home/claude/atpl-fase0/s/{p}.html',encoding='utf8').read()): B.append(m.groups())
print(len(B)); W=lambda x:set(re.findall(r'[a-z]{4,}',x.lower()))
for q in ALL:
    best=max(B,key=lambda b:difflib.SequenceMatcher(None,q[2].lower(),b[2].lower()).ratio()); r=difflib.SequenceMatcher(None,q[2].lower(),best[2].lower()).ratio()
    j=max(B,key=lambda b:len(W(q[2])&W(b[2]))/max(1,len(W(q[2])|W(b[2])))); rj=len(W(q[2])&W(j[2]))/max(1,len(W(q[2])|W(j[2])))
    if r>.6 or rj>.4: print(q[0],round(r,2),best[0],best[2][:110],'|',round(rj,2),j[0],j[2][:110])
