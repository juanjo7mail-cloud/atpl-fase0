# -*- coding: utf-8 -*-
"""Fotogramas del A320neo para la cabecera animada. Uso: hdrspr.py a320|pa28 dawn|dusk muestras all|0,3,…|line"""
import sys,re
AC=sys.argv.pop(1); PA=AC=='pa28'
mode=sys.argv[1]; SM=sys.argv[2]; WH=sys.argv[3]; src=open('/home/claude/hero3/hero3.py',encoding='utf8').read()
sys.argv=['x','w',mode,'1',SM]
cut=lambda a,b: src[src.index(a):src.index(b)]
exec(src[:src.index('# ---- cámara')]); 
import json,time
A_=24.; D_,H_,PX=(22.,1.9,130.) if PA else (85.,7.,34.); W0,H0=(1660,660) if PA else (1700,646)   # ángulo hacia el morro, distancia, altura del ojo, px por metro, fotograma
VZ=math.degrees(math.atan2(-math.cos(rad(A_)),-math.sin(rad(A_))))
sky=cut('# ---- cielo','HZ=').replace('SAZ=-30',f'SAZ={VZ+38}').replace('az=rad(-72)',f'az=rad({VZ+118})').replace('el=rad(9)','el=rad(13)')
exec(sky); CFG=dict(fl=.42,sl=.80,sp=0.,rv=0.)
code=cut('# ---- A320neo','SGN=1')
for a_,b_ in (('fl,slt=.42,.80',"fl,slt=CFG['fl'],CFG['sl']"),(".get(pr.text)",".get(pr.text, CFG['sp'] if '/spoiler-' in (pr.text or '') else CFG['rv']*1. if 'reverser-pos' in (pr.text or '') else None)"),("FG+'Fuselage/fuselage.xml').getroot().iter('animation')","FG+'Fuselage/fuselage.xml').getroot().iter('animation')")): assert a_ in code,a_; code=code.replace(a_,b_)
code=code.replace("for an in ET.parse(FG+'Fuselage/fuselage.xml').getroot().iter('animation')","for an in list(ET.parse(FG+'Fuselage/fuselage.xml').getroot().iter('animation'))+list(ET.parse(FG+'Fuselage/a320.cfm.leap.xml').getroot().iter('animation'))")
exec(code); SGN=1
def bb(o): p=[o.matrix_world@Vector(c) for c in o.bound_box]; return [round(min(q[i] for q in p),2) for i in range(3)]+[round(max(q[i] for q in p),2) for i in range(3)]
def armar(cfg):
    global ac,O,MG,NG,MD,SL,B0
    if CFG.get('_')==cfg: return
    if CFG.get('_'):
        for o in list(ac.children)+[ac]: bpy.data.objects.remove(o,do_unlink=True)
    CFG.update(fl=cfg[0],sl=cfg[1],sp=cfg[2],rv=cfg[3]); CFG['_']=cfg; bpy.context.view_layer.update(); ac=liner(); bpy.context.view_layer.update(); O=[o for o in ac.children if o.type=='MESH']
    MG=[o for o in O if o.name.startswith(('MLG','SideStay')) and 'Door' not in o.name]; NG=[o for o in O if o.name.startswith('NLG') and 'Door' not in o.name or o.name=='NurbsPath.004']
    MD=[o for o in O if o.name.startswith('MLGWingDoor')]; SL=[o for o in O if re.match(r'(gear.(F.low|low)|gear.F.scissor1|Wheel|Circle.05[345])' if PA else r'(MLG(SlidingTube|Wheels|TorqueLink.2|SlaveLink.2)|NLG(SlidingTube|Wheels|TorqueLink2))',o.name)]
    B0={o:o.matrix_world.copy() for o in O}; 

gp=mat('wet',(.035,.037,.042),.16); g_=quad(-400,400,-400,400,-.002,gp,'wetg'); g_.visible_camera=False
s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'; s.render.resolution_x,s.render.resolution_y=W0,H0; s.render.resolution_percentage=100
MY,WR,WZ=(.755,.225,-1.27) if PA else (1.13,.54,-4.39); T=Vector((0,MY,0)); cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; cd.clip_end=9000; cd.sensor_width=36; cd.lens=PX*D_/W0*36
CP=T+Vector((D_*math.cos(rad(A_)),D_*math.sin(rad(A_)),0)); vd=Vector((-math.cos(rad(A_)),-math.sin(rad(A_)),0)); cam.rotation_euler=(-vd).to_track_quat('Z','Y').to_euler()
Y0=520   # fila (desde arriba) del suelo bajo el tren
if mode!='x':
    KS=D_/85
    for q_,e_,c_,z_ in (((60,45,20),(12000 if D else 6500),(1,.80,.62) if D else (1,.74,.56),20),((55,-30,30),(4500 if D else 3200),(.70,.82,1),26)):
        l=bpy.data.lights.new('ar','AREA'); q_=tuple(x*KS for x in q_); l.energy=e_*KS*KS; l.size=z_*KS; l.color=c_; o=bpy.data.objects.new('ar',l); s.collection.objects.link(o); o.location=q_; o.rotation_euler=(Vector(q_)-Vector((0,2,4))*KS).to_track_quat('Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=False
A_1=(.42,.8,0,0); FU=(1.,1.,0,0)
F=[(11,0,1,A_1),(7,0,1,A_1),(2.5,0,1,(0,0,0,0)),(3,0,1,A_1),(3.5,0,.72,A_1),(3.5,0,.36,A_1),(3.5,0,0,A_1),(3,0,0,FU),(5.5,0,0,FU),(4.5,.10,0,FU),(3,.18,0,(1,1,25,0)),(1.5,.24,0,(1,1,45,.5)),(0,.28,0,(1,1,45,1)),(0,.30,0,FU)]
R0=7
PT={'nose':(0,14.2,-2.75),'wl':(2.75,4.6,-1.55),'tipR':(17.3,-1.6,1.4),'tipL':(-17.3,-1.6,1.4),'tail':(0,-18.7,1.1),'bt':(0,1.5,2.15),'bb':(0,1.0,-2.45),'exR':(5.75,.6,-2.35),'exL':(-5.75,.6,-2.35),'mw':(0,1.13,-4.39),'lw':(-2.75,4.6,-1.55)}
if PA: PT={'nose':(0,3.6,-.05),'wl':(0,3.05,-.375),'tipR':(5.34,.9,.2),'tipL':(-5.34,.9,.2),'tail':(0,-3.61,1.4),'bt':(-.035,-3.2,1.55),'mw':(0,.755,-1.27),'nw':(0,2.585,-1.27),'pc':(0,3.22,-.05),'pt':(0,3.22,.90),'pf':(.95,3.22,-.05)}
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
    ax=Vector((0,MY,WZ+WR+c_)); ac.matrix_world=Matrix.Translation((0,MY,WR))@Matrix.Rotation(rad(p),4,'X')@Matrix.Translation(-ax)
    bpy.context.view_layer.update()
def shot(name,z):
    cam.location=(CP.x,CP.y,z); hz=Y0-H_*PX   # fila del horizonte
    
    if z<0: hz=H0-90+H_*PX   # al voltearla, el contacto queda en la fila 90
    cd.shift_y=-(H0/2-hz)/W0
    s.render.filepath=name; t0=time.time(); bpy.ops.render.render(write_still=True); print(name,round(time.time()-t0,1))
os.makedirs(OUT+'/spr',exist_ok=True)
for k,(p,c_,g,cf) in enumerate(F):
    armar(cf); pose(p,c_,g); cam.location=(CP.x,CP.y,H_); cd.shift_y=-(H0/2-(Y0-H_*PX))/W0; bpy.context.view_layer.update()
    g_.location.z=-(k<R0)*5.
    J['f'].append(dict(p=p,c=c_,g=g,**{n:[round(wv(s,cam,ac.matrix_world@(Vector(v)))[0]*W0,1),round((1-wv(s,cam,ac.matrix_world@Vector(v))[1])*H0,1)] for n,v in PT.items()}))
    if WH!='all' and str(k) not in WH.split(','): continue
    shot(f'{OUT}/spr/a320b-{mode}-{k:02d}.png',H_)
    if k>=R0: shot(f'{OUT}/spr/a320b-{mode}-r{k:02d}.png',-H_)
json.dump(J,open(f'{OUT}/spr/a320b.json','w'))
