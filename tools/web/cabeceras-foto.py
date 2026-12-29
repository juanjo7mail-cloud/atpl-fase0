# Cabeceras POH y SOP con las fotos reales de cabina que ya estaban en s/img: recorte 1760×520, tinte azul noche único y dos luces (claro/oscuro). python3 tools/web/cabeceras-foto.py
from PIL import Image, ImageFilter, ImageEnhance
import os
D=os.path.join(os.path.dirname(__file__),'../../s/img/'); NIGHT=(7,20,36)
for out,src,y in (('poh','cruiser-cockpit-a.jpg',92),('sop','pa28-cockpit-b.jpg',96)):
    im=Image.open(D+src).convert('RGB').crop((0,y,1100,y+325)).resize((1760,520),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,70,2))
    for v,k,br in (('dawn',.16,1.0),('dusk',.30,.86)):
        o=Image.blend(ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(.92)).enhance(br),Image.new('RGB',im.size,NIGHT),k); p=f'{D}cab-{out}-{v}.webp'
        q=82
        while True:
            o.save(p,'WEBP',quality=q,method=6)
            if os.path.getsize(p)<118000: break
            q-=4
        print(p[-18:],os.path.getsize(p),q)
