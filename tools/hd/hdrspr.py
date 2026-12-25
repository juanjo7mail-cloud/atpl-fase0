# -*- coding: utf-8 -*-
"""Fotogramas del A320neo para la cabecera animada. Uso: hdrspr.py dawn|dusk muestras lista_de_fotogramas|list"""
import sys,re
mode=sys.argv[1]; SM=sys.argv[2]; WH=sys.argv[3]; src=open('/home/claude/hero3/hero3.py',encoding='utf8').read()
sys.argv=['x','w',mode,'1',SM]
cut=lambda a,b: src[src.index(a):src.index(b)]
exec(src[:src.index('# ---- cámara')]); 
import json,time
A_=24.; D_=85.; H_=7.; PX=14.; W0,H0=700,266   # ángulo hacia el morro, distancia, altura del ojo, px por metro, fotograma
VZ=math.degrees(math.atan2(-math.cos(rad(A_)),-math.sin(rad(A_))))
sky=cut('# ---- cielo','HZ=').replace('SAZ=-30',f'SAZ={VZ+38}').replace('az=rad(-72)',f'az=rad({VZ+118})').replace('el=rad(9)','el=rad(13)')
exec(sky); exec(cut('# ---- A320neo','SGN=1')); SGN=1
bpy.context.view_layer.update(); ac=liner(); bpy.context.view_layer.update()
O=[o for o in ac.children if o.type=='MESH']
def bb(o): p=[o.matrix_world@Vector(c) for c in o.bound_box]; return [round(min(q[i] for q in p),2) for i in range(3)]+[round(max(q[i] for q in p),2) for i in range(3)]
if WH=='list':
    for o in O:
        b=bb(o)
        if b[2]<-1.5: print(o.name,b)
    print('ALL',[min(bb(o)[i] for o in O) for i in range(3)],[max(bb(o)[i+3] for o in O) for i in range(3)]); sys.exit()
MG=[o for o in O if o.name.startswith(('MLG','SideStay')) and 'Door' not in o.name]; NG=[o for o in O if o.name.startswith('NLG') and 'Door' not in o.name or o.name=='NurbsPath.004']
MD=[o for o in O if o.name.startswith('MLGWingDoor')]; SL=[o for o in O if re.match(r'(MLG(SlidingTube|Wheels|TorqueLink.2|SlaveLink.2)|NLG(SlidingTube|Wheels|TorqueLink2))',o.name)]
B0={o:o.matrix_world.copy() for o in O}; 
gp=mat('wet',(.035,.037,.042),.16); g_=quad(-400,400,-400,400,-.002,gp,'wetg'); g_.visible_camera=False
s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'; s.render.resolution_x,s.render.resolution_y=W0,H0; s.render.resolution_percentage=100
T=Vector((0,1.13,0)); cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; cd.clip_end=9000; cd.sensor_width=36; cd.lens=PX*D_/W0*36
CP=T+Vector((D_*math.cos(rad(A_)),D_*math.sin(rad(A_)),0)); vd=Vector((-math.cos(rad(A_)),-math.sin(rad(A_)),0)); cam.rotation_euler=(-vd).to_track_quat('Z','Y').to_euler()
Y0=214   # fila (desde arriba) del suelo bajo el tren
if mode!='x':
    for q_,e_,c_,z_ in (((60,45,20),(12000 if D else 6500),(1,.80,.62) if D else (1,.74,.56),20),((55,-30,30),(4500 if D else 3200),(.70,.82,1),26)):
        l=bpy.data.lights.new('ar','AREA'); l.energy=e_; l.size=z_; l.color=c_; o=bpy.data.objects.new('ar',l); s.collection.objects.link(o); o.location=q_; o.rotation_euler=(Vector(q_)-Vector((0,2,4))).to_track_quat('Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=False
F=[(0,.30,0),(0,.16,0),(2,.14,0),(4,.12,0),(6,.09,0),(8,.05,0),(10,.02,0),(12,0,0),(14,0,0),(15,0,0)]+[(15,0,g) for g in(.18,.36,.54,.72,.9,1)]
PT={'nose':(0,14.2,-2.75),'wl':(2.75,4.6,-1.55),'tipR':(17.3,-1.6,1.4),'tipL':(-17.3,-1.6,1.4),'tail':(0,-18.7,1.1),'bt':(0,1.5,2.15),'bb':(0,1.0,-2.45),'exR':(5.75,.6,-2.35),'exL':(-5.75,.6,-2.35),'mw':(0,1.13,-4.39),'lw':(-2.75,4.6,-1.55)}
from bpy_extras.object_utils import world_to_camera_view as wv
J={'A':A_,'D':D_,'H':H_,'px':PX,'w':W0,'h':H0,'y0':Y0,'f':[]}
def pose(p,c_,g):
    ac.matrix_world=Matrix.Identity(4); bpy.context.view_layer.update()
    for o in O: o.matrix_world=B0[o]
    for o in SL: o.matrix_world=Matrix.Translation((0,0,c_))@B0[o]
    for o in MG+MD:
        sx=1 if B0[o].translation.x+sum(v[0] for v in o.bound_box)>0 else -1
        a=rad(86*g)*sx; pv=Vector((sx*3.87,1.4,-1.35)); o.matrix_world=Matrix.Translation(pv)@Matrix.Rotation(a,4,'Y')@Matrix.Translation(-pv)@o.matrix_world
    pv=Vector((0,13.6,-2.2)); [setattr(o,'matrix_world',Matrix.Translation(pv)@Matrix.Rotation(rad(95*g),4,'X')@Matrix.Translation(-pv)@o.matrix_world) for o in NG]
    for o in MG+NG: o.hide_render=g>=1
    ax=Vector((0,1.13,-3.85+c_)); ac.matrix_world=Matrix.Translation((0,1.13,.54))@Matrix.Rotation(rad(p),4,'X')@Matrix.Translation(-ax)
    bpy.context.view_layer.update()
def shot(name,z):
    cam.location=(CP.x,CP.y,z); hz=Y0-H_*PX   # fila del horizonte
    
    if z<0: hz=H0-10+H_*PX   # al voltearla, el contacto queda en la fila 10
    cd.shift_y=-(H0/2-hz)/W0
    s.render.filepath=name; t0=time.time(); bpy.ops.render.render(write_still=True); print(name,round(time.time()-t0,1))
os.makedirs(OUT+'/spr',exist_ok=True)
for k,(p,c_,g) in enumerate(F):
    pose(p,c_,g); cam.location=(CP.x,CP.y,H_); cd.shift_y=-(H0/2-(Y0-H_*PX))/W0; bpy.context.view_layer.update()
    g_.location.z=-(k>6)*5.
    J['f'].append(dict(p=p,c=c_,g=g,**{n:[round(wv(s,cam,ac.matrix_world@(Vector(v)))[0]*W0,1),round((1-wv(s,cam,ac.matrix_world@Vector(v))[1])*H0,1)] for n,v in PT.items()}))
    if WH!='all' and str(k) not in WH.split(','): continue
    shot(f'{OUT}/spr/{mode}-{k:02d}.png',H_)
    if k<10: shot(f'{OUT}/spr/{mode}-r{k:02d}.png',-H_)
json.dump(J,open(OUT+'/spr/pts.json','w'))

# tira de cielo con la misma óptica (sin avión)
for o in bpy.data.objects:
    if o.type in('MESH','LIGHT'): o.hide_render=True
s.render.film_transparent=False; s.render.resolution_x,s.render.resolution_y=3000,260; cd.lens=1.1*425/3000*36; cam.location=(CP.x,CP.y,7); cd.shift_y=(130-6)/3000; c.samples=64; s.render.image_settings.color_mode='RGB'; s.render.filepath=f'{OUT}/spr/{mode}-sky.png'; bpy.ops.render.render(write_still=True); print('CIELO')
