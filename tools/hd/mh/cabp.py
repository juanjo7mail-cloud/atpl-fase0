from PIL import Image,ImageDraw,ImageFilter
R='/home/claude/atpl-fase0/s/img/'
Image.open('/tmp/cab.png').convert('RGB').save(R+'msh-cab.webp',quality=80)
m=Image.open('/tmp/cabm.png').convert('RGBA'); S=m.size[0]
g=Image.new('L',m.size,0); d=ImageDraw.Draw(g); d.polygon([(S*.16,0),(S*.33,0),(S*.12,S),(-S*.05,S)],fill=34); d.polygon([(S*.38,0),(S*.42,0),(S*.21,S),(S*.17,S)],fill=22); d.polygon([(S*.93,0),(S*1.2,0),(S*.95,S),(S*.74,S)],fill=26); g=g.filter(ImageFilter.GaussianBlur(5))
gl=Image.new('RGBA',m.size,(214,230,248,0)); gl.putalpha(g); gl.alpha_composite(m); gl.save(R+'msh-cabm.webp',quality=84,alpha_quality=90)
