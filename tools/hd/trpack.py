# Hoja to-tr-<modo>.webp y tabla TRS de takeoff.js
import numpy as np,json,re; from PIL import Image
S='/home/claude/hero3/out/spr/'; R='/home/claude/atpl-fase0/'
N=[('sbf',12,170),('teal',12,170),('red',12,170),('fm',24,78),('fuel',24,96),('bus',24,96)]; T={}
def grade(a,m):
    c=a[...,:3].astype(np.float32)/255
    if m=='dawn': c=np.clip((c-.02)*1.04,0,1); hz=np.array([.74,.64,.58]); c=c*.86+hz*.14
    else: c=np.clip(c-.01,0,1)**1.05; hz=np.array([.26,.19,.26]); c=c*.86+hz*.10
    a[...,:3]=np.clip(c*255,0,255); return a
for m in ('dawn','dusk'):
    I={n:np.array(Image.open(f'{S}tr-{n}-{m}.png').convert('RGBA')) for n,_,_ in N}; W=1040; sh=np.zeros((700,W,4),np.uint8); x=y=rh=0
    for n,px,yb in N:
        a=grade(I[n],m); h,w=a.shape[:2]
        if x+w>W: x=0; y+=rh; rh=0
        sh[y:y+h,x:x+w]=a; T[n]=[x,y,w,h,px,yb]; x+=w; rh=max(rh,h)
    sh=sh[:y+rh]; Image.fromarray(sh).save(f'{R}s/img/to-tr-{m}.webp',quality=82,alpha_quality=90,method=6)
f=R+'takeoff.js'; t=open(f,encoding='utf8').read(); t=re.sub(r'var TRS=/\*TRS\*/\{.*?\}, TR=',lambda _:'var TRS=/*TRS*/'+json.dumps(T,separators=(',',':'))+', TR=',t,count=1); open(f,'w',encoding='utf8').write(t); print(T)
