"""Librea corporativa v2: título mayor, web en la popa y etiqueta roja SBF para la deriva. Parte de fus_base.png (livery.py)."""
from PIL import Image,ImageDraw,ImageFont; import glob
B=sorted(glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True),key=lambda p:('Italic' in p or 'Oblique' in p,'Sans' not in p,len(p)))[0]
im=Image.open('/home/claude/hero3/fus_base.png').convert('RGB')
def lab(t,sz,sp,sl=.18):
    f=ImageFont.truetype(B,sz); w=f.getlength(t)+sp*len(t); L=Image.new('L',(int(w)+90,int(sz*1.4)),0); D=ImageDraw.Draw(L); x=8
    for c in t: D.text((x,sz*.08),c,font=f,fill=255); x+=f.getlength(c)+sp
    return L.transform(L.size,Image.AFFINE,(1,sl,-sz*.13,0,1,0),Image.BICUBIC)
def put(L,x,y,c):   # las dos bandas del fuselaje: la segunda va girada 180°
    im.paste(Image.new('RGB',L.size,c),(x,y),L); im.paste(Image.new('RGB',L.size,c),(x,1764-y-L.height),L.transpose(Image.ROTATE_180))
L=lab('STUDY BEFORE FLIGHT',98,22); put(L,690,252,(8,28,78))
im.save('/home/claude/hero3/fus.png')
# etiqueta «remove before flight» propia: SBF
W,H=1200,640; t=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(t); d.rounded_rectangle((10,10,W-10,H-10),90,fill=(200,16,46,255)); d.rounded_rectangle((60,60,W-60,H-60),56,outline=(255,255,255,235),width=16)
d.ellipse((120,250,260,390),fill=(255,255,255,255)); d.ellipse((160,290,220,350),fill=(20,40,96,255)); f=ImageFont.truetype(B,400); d.text((310,H/2),'SBF',font=f,fill=(255,255,255,255),anchor='lm'); t.save('/home/claude/hero3/tag.png')
