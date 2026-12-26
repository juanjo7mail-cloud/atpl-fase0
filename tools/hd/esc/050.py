# avión de línea virando para rodear el cumulonimbo (alfa; se compone sobre nub/cb.py)
CFG.update(fl=0.,sl=0.); GR=('MLG','NLG','SideStay','NurbsPath.004')
e=park(0,0,0,z=0.,p=2,b=-20,rm=lambda n:n.startswith(GR)); s.render.film_transparent=True; WW,HH=1000,460
for o in list(s.objects):
    if o.type=='MESH' and o.name.startswith(('tree','wall','term')): o.hide_render=True
area((-60,-50,40),(0,0,0),9500 if D else 5200,40,(1,.78,.55) if D else (1,.55,.45)); area((10,-60,50),(0,0,0),4200 if D else 2600,40,(.70,.82,1))
camera((-48,-62,16),(0,-1,0),56)
