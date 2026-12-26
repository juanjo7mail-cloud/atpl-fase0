# -*- coding: utf-8 -*-
"""Cabina vista desde fuera para las señales del piloto (m29–m33): fondo (msh-cab) y marco del parabrisas con alfa (msh-cabm)."""
import bpy,math,numpy as np; from mathutils import Vector
rad=math.radians
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
def mat(n,c,r=.5,m=0,emis=0,noise=0):
    x=bpy.data.materials.new(n); x.use_nodes=True; p=x.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=r; p.inputs['Metallic'].default_value=m
    if emis: p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=emis
    return x
def mesh(n,v,f,m,bev=0,sm=True):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(p) for p in v],[],f); me.validate(); o=bpy.data.objects.new(n,me); s.collection.objects.link(o); me.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'
    for p in me.polygons: p.use_smooth=sm
    if sm and bev: o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def box(m,x,y,z,a,b,c,bev=.01):
    v=[(x+i*a,y+j*b,z+k*c) for i in(-1,1) for j in(-1,1) for k in(-1,1)]; return mesh('b',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,bev)
wall=mat('w',(.16,.17,.18),.7); dark=mat('d',(.018,.02,.024),.55); seat=mat('s',(.035,.05,.085),.85); seat2=mat('s2',(.10,.105,.115),.6); white=mat('wh',(.80,.81,.83),.22); rub=mat('r',(.012,.012,.013),.6); met=mat('m',(.42,.43,.45),.35,.9); lbl=mat('l',(.6,.62,.6),.5)
BG=[]; FR=[]
# ---- interior
BG.append(box(wall,0,1.25,1.4,1.6,.04,1.2)); BG.append(box(seat2,-.62,1.18,1.35,.02,.03,1.1)); BG.append(box(seat2,.30,1.18,1.35,.28,.03,1.0,.02)); BG.append(box(dark,.12,1.14,1.32,.012,.02,.05,.004))
rng=np.random.default_rng(4)
for i in range(14):
    for j in range(7): x=-.56+i*.036; z=1.50+j*.052; BG.append(box(dark,x,1.20,z,.006,.02,.010,.003)); 
BG.append(box(dark,0,.35,2.02,.62,.50,.05,.02))                     # panel superior
for i in range(16):
    for j in range(3): BG.append(box(lbl if rng.random()<.35 else seat2,-.42+i*.056,-.152,1.995+j*.022,.012,.004,.006,.001))
# asiento con reposacabezas y arneses
BG.append(box(seat,0,.27,1.18,.255,.07,.34,.06)); BG.append(box(seat,0,.24,1.66,.135,.045,.085,.04)); [BG.append(box(met,k*.075,.25,1.54,.008,.01,.06,.003)) for k in(-1,1)]; [BG.append(box(seat2,k*.262,.26,1.18,.02,.05,.31,.015)) for k in(-1,1)]
# ---- por delante: repisa del panel, marco y fuselaje
W=[(-.505,1.015),(.505,1.015),(.450,1.80),(-.450,1.80)]
def rr(pts,r,k=10):   # polígono con esquinas redondeadas
    out=[]; n=len(pts)
    for i in range(n):
        p=Vector(pts[i]); a=(Vector(pts[i-1])-p).normalized(); b=(Vector(pts[(i+1)%n])-p).normalized(); A=p+a*r; B=p+b*r
        for t in [float(u) for u in np.linspace(0,1,k)]: out.append((1-t)**2*A+2*t*(1-t)*p+t*t*B)
    return out
Y=lambda x,z:-.50-.30*(1.4-z)*.9+.42*x*x+ (.0)
def ring(p1,p2,d1,d2,m,bev=0):
    n=len(p1); v=[(q.x,Y(q.x,q.y)+d1,q.y) for q in p1]+[(q.x,Y(q.x,q.y)+d2,q.y) for q in p2]; return mesh('r',v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m)
c0=Vector((0,1.4075)); sc=lambda P,a,b:[Vector((c0.x+(q.x-c0.x)*a,c0.y+(q.y-c0.y)*b)) for q in P]
w0=rr(W,.075); w1=sc(w0,1.035,1.05); w2=sc(w0,1.085,1.12); w3=sc(w0,1.10,1.14)
FR+= [ring(w0,w0,.05,.0,rub),ring(w0,w1,.0,-.006,rub),ring(w1,w2,-.006,-.012,met),ring(w2,w3,-.012,-.016,rub)]
prev=w3
for a,b in((1.3,1.5),(1.8,2.2),(3.,4.)):
    q=sc(w0,a,b); FR.append(ring(prev,q,-.016,-.016,white)); prev=q
bolt=[]
for i in range(0,len(w0),2): pass
def along(P,n):
    P=P+[P[0]]; L=[0]
    for a,b in zip(P,P[1:]): L.append(L[-1]+(b-a).length)
    for t in [float(u) for u in np.linspace(0,L[-1],n,endpoint=False)]:
        k=max(i for i in range(len(L)) if L[i]<=t); k=min(k,len(P)-2); yield P[k].lerp(P[k+1],(t-L[k])/max(1e-6,L[k+1]-L[k]))
for q in along(sc(w0,1.06,1.085),64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.0052,depth=.004,location=(q.x,Y(q.x,q.y)-.012,q.y),rotation=(rad(90),0,0)); o=bpy.context.object; o.data.materials.append(rub); o.visible_shadow=False; FR.append(o)
# limpiaparabrisas
def rod(a,b,r,m):
    a,b=Vector(a),Vector(b); d=b-a; bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=r,depth=d.length,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.data.materials.append(m); FR.append(o)
rod((.60,-.69,.955),(.10,-.70,1.035),.007,rub); rod((.36,-.70,1.022),(-.22,-.71,1.052),.0045,rub)
FR.append(box(dark,0,-.36,.985,.62,.12,.055,.03))   # repisa del panel (glareshield)
# ---- luz y cámara (la misma que en marsh.js)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.68,.90,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
l=bpy.data.lights.new('s','SUN'); l.energy=2.6; l.angle=rad(1.5); l.color=(1,.95,.87); o=bpy.data.objects.new('s',l); s.collection.objects.link(o); o.rotation_euler=(rad(48),0,rad(-38))
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; cam.location=(0,-4.3,1.42); cam.rotation_euler=(cam.location-Vector((0,0,1.37))).to_track_quat('Z','Y').to_euler(); cd.sensor_width=36; cd.lens=36/(2*math.tan(rad(8.5))); cd.dof.use_dof=True; cd.dof.focus_distance=4.; cd.dof.aperture_fstop=1.6
s.render.engine='CYCLES'; s.cycles.samples=48; s.cycles.use_denoising=True; s.render.resolution_x=s.render.resolution_y=720; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
for o in FR: o.visible_camera=False
s.render.filepath='/tmp/cab.png'; bpy.ops.render.render(write_still=True)
for o in FR: o.visible_camera=True
for o in BG: o.hide_render=True
s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; s.render.filepath='/tmp/cabm.png'; bpy.ops.render.render(write_still=True)
