# -*- coding: utf-8 -*-
"""Tira de horizonte (ortográfica, enlazable) con terminal, hangares, torre y arbolado. Uso: skyln.py dawn|dusk muestras"""
import sys
mode=sys.argv[1]; SM=sys.argv[2]; src=open('/home/claude/hero3/hero3.py',encoding='utf8').read(); sys.argv=['x','w',mode,'1',SM]
cut=lambda a,b: src[src.index(a):src.index(b)]
exec(src[:src.index('# ---- cámara')])
VZ=0.; sky=cut('# ---- cielo','HZ=').replace('SAZ=-30','SAZ=38').replace('az=rad(-72)','az=rad(128)').replace('el=rad(9)','el=rad(12)'); exec(sky); exec(cut('# ---- A320neo','SGN=1')); SGN=1
L_=3400.; Hh=170.; PXM=1.3; LX=np.arange(0,L_+.1,4.); per=lambda x,ks,ph:sum(a*np.sin(2*np.pi*k*x/L_+p) for (k,a),p in zip(ks,ph))
em=lambda n,c,e=1.:mat(n,(0,0,0),1.,emis=c,es=e)
HA=((.40,.31,.33),(.27,.225,.235)) if D else ((.050,.036,.060),(.022,.018,.032))
def ridge(y,h0,ks,m,seed,rough):
    q=np.random.default_rng(seed); h=h0+per(LX,ks,q.uniform(0,6.28,len(ks))); f=np.convolve(np.tile(q.random(len(LX)-1),3),np.ones(3)/3,'same')[len(LX)-1:2*(len(LX)-1)]; h[:-1]+=rough*f; h[-1]=h[0]; n=len(LX); mesh('r',[(x,y,-5) for x in LX]+[(x,y,z) for x,z in zip(LX,h)],[(i,i+1,n+i+1,n+i) for i in range(n-1)],m,False)
ridge(3000,50,((1,14),(2,12),(5,7),(11,4),(23,2)),em('h1',HA[0]),1,1.5); ridge(2500,27,((2,14),(3,10),(7,6),(17,2.5)),em('h2',HA[1]),2,3.)
tr=mat('tree',(.035,.05,.022) if D else (.02,.026,.018),.95); q=np.random.default_rng(4)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); tb=bpy.context.object; tb.data.materials.append(tr); tb.location=(0,0,-900)
import random; random.seed(3)
for v in tb.data.vertices: v.co*=1+random.uniform(-.24,.24)
def tree(x,y,h):
    for k in range(3): o=tb.copy(); s.collection.objects.link(o); w_=h*random.uniform(.26,.42); o.location=(x+random.uniform(-.25,.25)*h,y,h*random.uniform(.45,.72)); o.scale=(w_,w_,h*random.uniform(.26,.40)); o.rotation_euler=(0,0,random.uniform(0,6))
for i in range(1100):
    x=q.uniform(8,L_-8); c_=.5+.5*math.sin(x*2*math.pi/L_*7+1); 
    if q.random()<.25+.75*c_: tree(x,1500+q.uniform(0,60),q.uniform(7,15)*(.7+.5*c_))
wa=mat('wall',(.46,.46,.47),.55); wd=mat('walld',(.16,.17,.19),.5); gx=mat('gl',(.02,.03,.04),.06); lit=mat('lit',(1,.72,.38),.5,emis=(1,.70,.36),es=.55 if D else 1.5); lc=mat('litc',(.7,.85,1),.5,emis=(.75,.86,1),es=.5 if D else 1.1)
def ring(x,y,z,r,n=28): return [Vector((x+r*math.cos(a),y+r*math.sin(a),z)) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
def terminal(x0,w_,h_):
    y=1300; box(wa,x0+w_/2,y+20,h_/2,w_/2,20,h_/2); box(wd,x0+w_/2,y+18,h_+.9,w_/2+5,24,.9)
    for i in range(int(w_/6)):
        for r in range(max(1,int(h_/6))): box(lit if q.random()<(.34 if D else .66) else gx,x0+3+i*6,y-.4,3.6+r*5.6,2.2,.2,1.75)
    for i in range(int(w_/52)): xx=x0+26+i*52; box(wa,xx,y-22,6.2,2.2,22,1.7); box(lit,xx,y-44.3,6.3,1.6,.1,.8); box(wd,xx,y-40,2.3,.8,.8,2.4)
def hangar(x0,w_,h_):
    y=1320; n=14; sec=lambda yy:[(x0+w_/2+w_/2*math.cos(a),yy,h_*.62+h_*.38*math.sin(a)) for a in np.linspace(0,math.pi,n)]+[(x0,yy,0),(x0+w_,yy,0)]; loft('hg',[sec(y),sec(y+40)],wa,smooth=False); box(wd,x0+w_/2,y-.3,h_*.30,w_*.44,.2,h_*.30); box(lc,x0+w_*.33,y-.7,h_*.28,w_*.17,.1,h_*.27)
def tower(x,h):
    y=1200; loft('tw',[ring(x,y,z,r) for z,r in((0,6.5),(12,4.6),(h-20,4.0),(h-11,6),(h-7.5,9))],wa); loft('cb',[ring(x,y,z,r,14) for z,r in((h-7.5,8.4),(h-2,10.4))],gx,smooth=False); loft('cl',[ring(x,y,z,8.7) for z in(h-6.4,h-5.4)],lit,cap=False); loft('rf',[ring(x,y,z,r) for z,r in((h-2,11),(h-.6,10.6),(h+.6,3.5))],wa); tube('ma',(x,y,h),(x,y,h+14),.35,wa); balls([(x,y,h+14.5)],1.1,(1,.04,.03),6)
terminal(420,430,17); terminal(890,150,12); tower(1150,66); hangar(1330,92,24); hangar(1436,92,24); hangar(1542,70,19); terminal(1980,300,15); hangar(2330,84,22); terminal(2760,210,13); tower(2600,52)
a0=liner(); a0.location=(0,0,-900)
def park(x,y,hd):
    e=bpy.data.objects.new('p',None); s.collection.objects.link(e); e.location=(x,y,4.4); e.rotation_euler=(0,0,rad(hd))
    for o in a0.children:
        c2=o.copy(); s.collection.objects.link(c2); c2.parent=e; c2.matrix_local=o.matrix_local
for x,h_ in((500,12),(605,-8),(710,10),(2050,-14),(2160,8),(1690,96),(2850,12)): park(x,1236,h_)
pol=[(x,1225,z) for x in(560,665,770,2010,2110,2225,1385,1490,2900,960) for z in(24.,)]; 
for p in pol: tube('po',(p[0],p[1],0),p,.25,wd,6)
balls(pol,1.0 if D else 1.35,(1,.86,.62),3 if D else 9,'mast'); balls([(x,1100,1.) for x in np.arange(20,L_,60)],.45,(.10,.30,1),6,'twy'); balls([(q.uniform(0,L_),2200,q.uniform(3,34)*q.random()) for _ in range(230)],.55,(1,.55,.22),.8 if D else 2.6,'cty')
quad(-300,L_+300,900,2300,-.05,mat('gr',(.09,.10,.06),.9))
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; cd.type='ORTHO'; cd.ortho_scale=L_; cd.clip_end=9000; cam.location=(L_/2,0,Hh/2); cam.rotation_euler=(rad(90),0,0)
c.samples=int(SM); s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'; s.render.resolution_x,s.render.resolution_y=int(L_*PXM),int(Hh*PXM); s.render.resolution_percentage=100; s.render.filepath=f'{OUT}/spr/line-{mode}.png'; bpy.ops.render.render(write_still=True); print('LINEA')
