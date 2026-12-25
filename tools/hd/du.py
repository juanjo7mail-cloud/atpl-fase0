from PIL import Image, ImageDraw, ImageFont; import math
Z=768; FB=__import__('glob').glob('/usr/share/fonts/**/DejaVuSansMono-Bold.ttf',recursive=True)[0]; f=lambda s:ImageFont.truetype(FB,s); G='#22e04a';C='#28c8f0';Y='#ffd21e';W='#f4f4f4';M='#e04be0';A='#ff9a1e'
def new(): i=Image.new('RGB',(Z,Z),'#04060a'); return i,ImageDraw.Draw(i)
def t(d,x,y,s,c=W,z=26,a='mm'): d.text((x,y),s,font=f(z),fill=c,anchor=a)
i,d=new(); cx,cy,r=350,400,200; m=Image.new('L',(Z,Z),0); ImageDraw.Draw(m).rounded_rectangle((cx-r+20,cy-r,cx+r-20,cy+r),70,fill=255); H=Image.new('RGB',(Z,Z),'#1f8fe0'); h=ImageDraw.Draw(H); h.rectangle((0,cy+14,Z,Z),fill='#7d4a22'); h.line((0,cy+14,Z,cy+14),fill=W,width=4)
for k in range(-4,5):
    if k: y=cy+14-k*48; w=60 if k%2==0 else 26; h.line((cx-w,y,cx+w,y),fill=W,width=3); k%2==0 and [h.text((cx+s*(w+26),y),str(abs(k)*5),font=f(22),fill=W,anchor='mm') for s in(-1,1)]
i.paste(H,mask=m); d.rectangle((cx-118,cy-5,cx-52,cy+5),fill='#000',outline=Y,width=3); d.rectangle((cx+52,cy-5,cx+118,cy+5),fill='#000',outline=Y,width=3); d.rectangle((cx-6,cy-6,cx+6,cy+6),fill='#000',outline=Y,width=3); d.line((cx-90,cy-18,cx+90,cy-18),fill=G,width=4); d.line((cx,cy-90,cx,cy+90),fill=G,width=4); d.polygon([(cx,cy-r+4),(cx-13,cy-r+26),(cx+13,cy-r+26)],outline=Y,width=3)
d.rectangle((40,190,120,610),fill='#4a4f56'); [ (d.line((104,cy-k*35,120,cy-k*35),fill=W,width=3), k%2==0 and t(d,70,cy-k*35,str(290+k*10),W,26)) for k in range(-5,6)]; d.polygon([(122,cy),(144,cy-11),(144,cy+11)],fill=Y); t(d,80,166,'290',C,26)
d.rectangle((580,190,660,610),fill='#4a4f56'); [t(d,618,cy-k*68,f'{120+k*5}',W,26) for k in range(-3,4)]; d.rectangle((574,cy-26,676,cy+26),fill='#000',outline=Y,width=3); t(d,626,cy,'120',G,36); t(d,620,166,'FL120',C,26); d.rectangle((700,230,732,570),fill='#4a4f56'); d.line((700,cy,752,cy),fill=G,width=5)
d.rectangle((150,648,550,694),fill='#4a4f56'); [ (d.line((cx+k*36,648,cx+k*36,662),fill=W,width=3), k%2==0 and t(d,cx+k*36,678,str(27+k//2),W,24)) for k in range(-5,6)]; d.line((cx,636,cx,664),fill=Y,width=6)
for x,a,b in ((90,'SPEED',''),(235,'ALT CRZ',''),(380,'NAV','')): t(d,x,40,a,G,26)
[d.line((x,16,x,112),fill=W,width=2) for x in(160,308,452,600)]; t(d,690,34,'AP1',W,24); t(d,690,64,'1FD2',W,24); t(d,690,94,'A/THR',W,24); i.save('pfd.png')
i,d=new(); cx,cy=384,620; R=430
for a in range(-50,51,5):
    q=math.radians(a); l=22 if a%10==0 else 12; p=lambda r:(cx+math.sin(q)*r,cy-math.cos(q)*r); d.line((*p(R),*p(R+l)),fill=W,width=3); a%30==0 and t(d,*p(R+44),str((270+a)//10),W,30)
d.arc((cx-R,cy-R,cx+R,cy+R),218,322,fill=W,width=3); [d.arc((cx-R*k,cy-R*k,cx+R*k,cy+R*k),200,340,fill='#8a949e',width=2) for k in(.25,.5,.75)]; d.line((cx,cy-R-30,cx,cy-R+16),fill=Y,width=7); P=[(cx,cy-30),(cx,cy-190),(cx+95,cy-330),(cx+130,cy-420)]; d.line(P,fill=G,width=5)
for (x,y),n in zip(P[1:],('BRA','NVS','ZMR')): d.polygon([(x,y-12),(x+10,y),(x,y+12),(x-10,y)],outline=G,width=3); t(d,x+22,y,n,G,24,'lm')
d.line((cx,cy-34,cx,cy+34),fill=Y,width=7); d.line((cx-30,cy-8,cx+30,cy-8),fill=Y,width=7); d.line((cx-14,cy+24,cx+14,cy+24),fill=Y,width=7); t(d,30,34,'GS 412 TAS 428',G,26,'lm'); t(d,30,70,'310/24',G,26,'lm'); t(d,738,34,'NVS 274°',W,26,'rm'); t(d,738,70,'38 NM',G,26,'rm'); t(d,738,106,'18:42',W,26,'rm'); t(d,30,716,'VOR1 BRA 24 NM',W,24,'lm'); t(d,738,716,'ILS2',W,24,'rm'); i.save('nd.png')
i,d=new()
for y,n,v,mx in ((150,'N1','84.6',100),(330,'EGT','612',1000)):
    for x in(210,558): u=float(v)/mx; d.arc((x-80,y-80,x+80,y+80),160,380,fill=W,width=5); d.arc((x-80,y-80,x+80,y+80),366,380,fill='#e0301e',width=9); q=math.radians(160+220*u*.9); d.line((x+math.cos(q)*30,y+math.sin(q)*30,x+math.cos(q)*88,y+math.sin(q)*88),fill=G,width=6); t(d,x+30,y+46,v,G,32)
    t(d,384,y,n,W,28)
for y,n,v in ((450,'N2','92.1'),(500,'FF','1240')): t(d,384,y,n,W,28); [t(d,x,y,v,G,32) for x in(210,558)]
t(d,40,560,'FOB: 8640 KG',W,28,'lm'); d.line((20,590,748,590),fill=W,width=3); t(d,60,640,'SEAT BELTS',G,28,'lm'); t(d,60,680,'NO SMOKING',G,28,'lm'); i.save('ewd.png')
i,d=new(); t(d,384,40,'CRUISE',W,32); 
for y,a,b in ((130,'F.USED','1310   1306   KG'),(190,'OIL','17.2   17.0   QT'),(250,'VIB N1','0.4    0.3'),(380,'LDG ELEV','AUTO  2000 FT'),(440,'CAB V/S','+150 FT/MIN'),(500,'CAB ALT','3400 FT'),(560,'CKPT 22  FWD 23  AFT 23','')): t(d,60,y,a,W,27,'lm'); t(d,330,y,b,G,27,'lm')
d.line((20,650,748,650),fill=W,width=3); t(d,40,690,'TAT -2°C',G,26,'lm'); t(d,40,726,'SAT -9°C',G,26,'lm'); t(d,384,706,'18 H 42',G,26); t(d,730,706,'GW 63200 KG',G,26,'rm'); i.save('sd.png')
w=Image.new('RGB',(1600,400)); [w.paste(Image.open(n+'.png').resize((398,398)),(k*400,0)) for k,n in enumerate(('pfd','nd','ewd','sd'))]; w.save('/tmp/du.png')
