# Cabeceras de asignatura con fotos reales de Wikimedia Commons: recorte 1760×520, tinte azul noche único y dos luces (claro/oscuro), < 120 KB.
# Uso: python3 tools/web/cabeceras-foto.py CARPETA   (CARPETA/<id>.jpg = original a 1920 px de ancho). Autoría y licencia: s/img/cab-creditos.json
from PIL import Image, ImageFilter, ImageEnhance
import os, sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../s/img/'); NIGHT=(7,20,36); T=(1760,520)
# id: (inicio vertical del recorte, espejo, brillo)
C={'010':(.03,0,1.06),'021':(.30,0,.86),'031':(.30,0,.90),'040':(.20,0,.94),'050':(.40,0,1.22),'061':(.14,0,.92),'070':(.36,0,.86),'081':(.17,0,1.0),'090':(.08,1,.84),'poh':(.14,0,.90),'sop':(.13,0,.96)}
def veil(a): # velo azul noche: 0,72 a la izquierda (donde va el título) hasta el tinte base en el 52 %
    r=Image.new('L',(T[0],1)); r.putdata([int(255*max(a,a+(.72-a)*(1-x/(T[0]*.52)))) for x in range(T[0])]); return r.resize(T)
for k,(y,m,br) in C.items():
    im=Image.open(f'{sys.argv[1]}/{k}.jpg').convert('RGB'); h=im.width*T[1]/T[0]; t=im.height*y
    im=im.crop((0,int(t),im.width,int(t+h))).resize(T,Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,30 if k in('poh','sop') else 45,3))
    if m: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    for v,a,b in (('dawn',.14,1.0),('dusk',.30,.84)):
        o=Image.composite(Image.new('RGB',T,NIGHT),ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.92)).enhance(br*b),veil(a)); p=f'{D}cab-{k}-{v}.webp'; q=84
        while True:
            o.save(p,'WEBP',quality=q,method=6)
            if os.path.getsize(p)<118000 or q<45: break
            q-=3
        print(os.path.basename(p),os.path.getsize(p),q)
