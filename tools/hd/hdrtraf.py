# -*- coding: utf-8 -*-
"""Tráfico de la cabecera animada: aviones rodando y vehículos, vistos con la cámara de hdrspr. Uso: hdrtraf.py dawn|dusk muestras"""
import sys
mode,SM=sys.argv[1],sys.argv[2]; sys.argv=['x','a320',mode,SM,'none']
src=open('/home/claude/hero3/hdrspr3.py',encoding='utf8').read(); exec(src[:src.index("os.makedirs(OUT+'/spr'")])
g_.hide_render=True
D2=236.; HE=7.
def cam2(px,w,h,yb):   # px por metro a D2; yb = fila del suelo
    cam.location=(D2*math.cos(rad(A_)),D2*math.sin(rad(A_)),HE); cam.rotation_euler=(-vd).to_track_quat('Z','Y').to_euler(); cd.lens=px*D2/w*36; s.render.resolution_x,s.render.resolution_y=w,h; hz=yb-HE*px; cd.shift_y=-(h/2-hz)/w; cd.shift_x=0
for l in list(bpy.data.objects):   # luces de estudio, más lejos
    if l.type=='LIGHT' and l.data.type=='AREA': l.data.energy*=1.6
def shoot(n): s.render.filepath=f'{OUT}/spr/tr-{n}-{mode}.png'; t0=time.time(); bpy.ops.render.render(write_still=True); print('TR',n,round(time.time()-t0,1),flush=True)
# ---- aviones
FUS='/home/claude/hero3/fus.png'
for n,liv,flip in (('sbf',None,0),('teal',(.012,.20,.21),1),('red',(.42,.012,.02),0)):
    globals()['LIV']=liv
    if liv:
        im=bpy.data.images.load('/home/claude/hero3/fus_base.png',check_existing=True); IMG[FUS]=im
    CFG.pop('_',None) if n=='sbf' else None
    for o in (list(ac.children)+[ac] if 'ac' in globals() and CFG.get('_') is None and n!='sbf' else []): bpy.data.objects.remove(o,do_unlink=True)
    if n!='sbf':
        for o in list(ac.children)+[ac]: bpy.data.objects.remove(o,do_unlink=True)
        CFG.pop('_',None)
    armar((0,0,0,0)); pose(0,.28,0)
    if flip: ac.matrix_world=Matrix.Rotation(math.pi,4,'Z')@ac.matrix_world
    bpy.context.view_layer.update(); cam2(12,520,190,170); shoot(n)
for o in list(ac.children)+[ac]: bpy.data.objects.remove(o,do_unlink=True)
# ---- vehículos
def M(n,c,r=.4,m=0,e=0): return mat('v_'+n,c,r,m,emis=c if e else None,es=e) if e else mat('v_'+n,c,r,m)
yel,blk,whi,gls,tyr,blu,red_,met,lamp_=M('y',(.86,.50,.02),.3),M('b',(.015,.015,.017),.5),M('w',(.80,.81,.82),.3),M('g',(.02,.03,.04),.06),M('t',(.012,.012,.012),.8),M('bl',(.012,.05,.20),.3),M('r',(.50,.02,.02),.3),M('m',(.55,.56,.58),.3,.8),M('l',(1.,.92,.75),.3,e=6)
sig=M('s',(1.,.62,.05),.4,e=(1.2 if D else 5.)); lit_=M('li',(1.,.80,.52),.4,e=(.25 if D else 2.2))
V_=[]
def bx(m,x,y,z,a,b,c,bev=.06):
    me=bpy.data.meshes.new('b'); import bmesh; b_=bmesh.new(); bmesh.ops.create_cube(b_,size=2); [setattr(v,'co',Vector((v.co.x*a,v.co.y*b,v.co.z*c))) for v in b_.verts]; b_.to_mesh(me); b_.free(); o=bpy.data.objects.new('b',me); s.collection.objects.link(o); o.location=(x,y,z); me.materials.append(m)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=min(bev,a*.9,b*.9,c*.9); q.segments=3
    V_.append(o); return o
def wh(y,r=.36,hw=.85):
    for k in(-1,1): bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=r,depth=.24,location=(k*hw,y,r),rotation=(0,rad(90),0)); o=bpy.context.object; o.data.materials.append(tyr); V_.append(o); bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=r*.6,depth=.26,location=(k*hw,y,r),rotation=(0,rad(90),0)); o=bpy.context.object; o.data.materials.append(met); V_.append(o)
def clean():
    for o in V_: bpy.data.objects.remove(o,do_unlink=True)
    V_.clear()
def txt(t,x,y,z,size,m,rz):
    cu=bpy.data.curves.new('t','FONT'); cu.body=t; cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=.01; cu.materials.append(m); o=bpy.data.objects.new('t',cu); s.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(rad(90),0,rad(rz)); V_.append(o)
# Follow-me: ranchera amarilla con damero y panel
bx(yel,0,0,.78,.92,2.45,.36,.16); bx(yel,0,.25,1.36,.80,1.05,.34,.20); bx(gls,0,.25,1.38,.83,.92,.22,.10); bx(blk,0,0,.45,.94,2.3,.10,.04); [wh(y) for y in(-1.5,1.55)]
for i in range(11):
    for j in range(2):
        if (i+j)%2==0: bx(blk,.925,-2.0+i*.40,.70+j*.20,.01,.20,.10,0)
bx(blk,.55,-1.35,1.75,.06,1.0,.42,.04); txt('FOLLOW ME',.63,-1.35,1.74,.44,sig,90); bx(lamp_,.6,2.43,.80,.14,.04,.08,.02); bx(yel,0,.3,1.78,.12,.12,.08,.03)
cam2(24,190,90,78); shoot('fm'); clean()
# cisterna de combustible
bx(whi,0,3.3,1.55,1.15,.95,1.05,.16); bx(gls,0,3.55,2.0,1.17,.60,.36,.08); bx(blk,0,-.4,.75,1.05,4.4,.16,.04); [wh(y,.5,1.0) for y in(3.2,-1.6,-2.9)]
bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=1.12,depth=6.3,location=(0,-1.2,2.08),rotation=(rad(90),0,0)); o=bpy.context.object; o.data.materials.append(whi); [setattr(p,'use_smooth',True) for p in o.data.polygons]; V_.append(o); bx(blu,1.06,-1.2,2.08,.08,3.0,.16,.02); txt('JET A-1',1.17,-1.2,2.52,.55,blu,90); bx(lamp_,.8,4.24,1.05,.16,.04,.10,.02); bx(met,1.1,1.5,1.2,.10,.5,.4,.04)
cam2(24,260,110,96); shoot('fuel'); clean()
# autobús de plataforma
bx(whi,0,0,1.72,1.45,6.8,1.28,.22); bx(gls,0,0,2.08,1.47,6.5,.52,.06); bx(blu,0,0,.88,1.47,6.75,.16,.04); [bx(whi,1.46,y,2.08,.03,.07,.54,.01) for y in np.arange(-5.4,5.5,1.35)]; [bx(lit_,1.44,y,2.06,.05,.52,.40,.02) for y in np.arange(-4.7,5.,1.35)]; [wh(y,.46,1.25) for y in(-4.6,4.3)]; bx(lamp_,.95,6.8,.95,.18,.04,.1,.02)
cam2(24,380,110,96); shoot('bus'); clean()
