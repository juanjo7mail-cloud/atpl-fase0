# Junta los fotogramas de hdrspr.py en una hoja webp por ambiente y mete los puntos de luz en hdr320.js
import numpy as np,json,re,sys
from PIL import Image
S='/home/claude/hero3/out/spr/'; R='/home/claude/atpl-fase0/'; W,H,RH=700,266,150
def grade(a,m):
    c=a[...,:3].astype(np.float32)/255; l=c.mean(-1,keepdims=True)
    if m=='dawn': c=np.clip((c-.03)*1.06,0,1); c=c*c*(3-2*c)*.45+c*.55; c*=[1.03,1.,.965]
    else: c=np.clip(c-.02,0,1)**1.08*.94; c*=[1.0,.97,1.03]
    a[...,:3]=np.clip(c*255,0,255); return a
for m in ('dawn','dusk'):
    sh=np.zeros((8*H+5*RH,2*W,4),np.uint8)
    for k in range(16):
        a=grade(np.array(Image.open(f'{S}{m}-{k:02d}.png').convert('RGBA')),m); sh[(k>>1)*H:(k>>1)*H+H,(k%2)*W:(k%2)*W+W]=a
        if k<10:
            r=grade(np.array(Image.open(f'{S}{m}-r{k:02d}.png').convert('RGBA')),m)[::-1][:RH].copy(); f=np.clip(1-(np.arange(RH)-10)/150,0,1)[:,None]; r[...,3]=r[...,3]*f; y=8*H+(k>>1)*RH; sh[y:y+RH,(k%2)*W:(k%2)*W+W]=r
    Image.fromarray(sh).save(f'{R}s/img/hdr320-{m}.webp',quality=84,alpha_quality=90,method=6)
    a=np.array(Image.open(f'{S}{m}-sky.png').convert('RGB')).astype(np.float32)/255; g=np.linspace(0,1,a.shape[0])[:,None,None]
    a=np.clip(a*(1.26 if m=='dawn' else 1.12),0,1); l=a.mean(-1,keepdims=True); a=np.clip(l+(a-l)*1.22,0,1); a=a*(1-(1-g)*.55*(1-np.array([.42,.66,1.])*(1.25 if m=='dawn' else .9)))
    Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(f'{R}s/img/hdr320-{m}-sky.webp',quality=86,method=6)
P=json.load(open(S+'pts.json'))['f']; keep=('nose','wl','lw','tipR','tipL','tail','bt','bb','exR','exL','mw')
js=json.dumps([{n:f[n] for n in keep} for f in P],separators=(',',':')); t=open(R+'hdr320.js').read(); t=re.sub(r'var PT=.*?;\n',lambda _:'var PT='+js+';\n',t,1); open(R+'hdr320.js','w').write(t)
