# Portada (primer fotograma exacto) de cada vídeo de cabecera + miniatura borrosa y versión. python3 tools/web/portadas.py
# Hay que ejecutarlo cada vez que se cambie un .mp4 de s/video/: actualiza s/video/*.webp, home.css, takeoff.js e index.html.
import subprocess,hashlib,base64,io,re,os
from PIL import Image,ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
N=['atpl-day','atpl-night','init-day','init-night']; pv={};mv={};lq={}; h=lambda b:hashlib.sha256(b).hexdigest()[:8]
for n in N:
    f=f's/video/hero-{n}.mp4'; mv[n]=h(open(f,'rb').read())
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',f,'-frames:v','1','-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int,format=rgb24','-f','rawvideo','-'])
    im=Image.frombytes('RGB',(1920,1080),raw)
    for q in range(86,30,-3):
        b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6)
        if b.tell()<76000: break
    open(f's/video/hero-{n}.webp','wb').write(b.getvalue()); pv[n]=h(b.getvalue())
    m=io.BytesIO(); im.filter(ImageFilter.GaussianBlur(40)).resize((32,18),Image.LANCZOS).save(m,'WEBP',quality=40,method=6); lq[n]='data:image/webp;base64,'+base64.b64encode(m.getvalue()).decode()
    print(n,'calidad',q,b.tell(),'bytes · miniatura',m.tell())
def pon(f,ini,fin,txt):
    t=open(f,encoding='utf8').read(); i=t.index(ini)+len(ini); j=t.index(fin,i); open(f,'w',encoding='utf8').write(t[:i]+txt+t[j:])
u=lambda n:f'background-image:url(s/video/hero-{n}.webp?v={pv[n]}),url({lq[n]})'
pon('home.css','/*PORTADAS*/','/*FIN PORTADAS*/','.tovp,.top::before{%s}html.hv13 .tovp,html.hv13 .top::before{%s}html.hvn .tovp,html.hvn .top::before{%s}html.hvn.hv13 .tovp,html.hvn.hv13 .top::before{%s}'%(u('init-day'),u('atpl-day'),u('init-night'),u('atpl-night')))
j='{'+','.join(f'"hero-{n}":["{mv[n]}","{pv[n]}"]' for n in N)+'}'
pon('takeoff.js','/*VERSIONES*/','/*FIN*/',j)
pon('index.html','/*PORTADAS*/','/*FIN*/','{'+','.join(f'"{n}":"{pv[n]}"' for n in N)+'}')
