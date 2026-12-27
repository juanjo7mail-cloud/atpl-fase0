# -*- coding: utf-8 -*-
"""Cabecera v2 · a pie de pista: avión de línea en rotación. Uso: hero2.py w|t dawn|dusk escala muestras.  Modelos y texturas propios (Blender/Cycles)."""
import bpy, math, sys, os, numpy as np
from mathutils import Vector, Matrix
var,mode=sys.argv[1:3]; q=float(sys.argv[3]); smp=int(sys.argv[4]); D=mode=='dawn'; OUT='/home/claude/hero3/out'; rad=math.radians; R=np.random.default_rng(5)
RS={'w':(2200,900),'t':(1080,960)}[var]
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=smp; c.use_denoising=True; c.use_adaptive_sampling=True; c.adaptive_threshold=.02
c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transparent_max_bounces=12; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.25 if D else .35
W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True
class N:
    def __init__(s,t): s.t=t
    def __call__(s,k,inp=None,**kw):
        n=s.t.nodes.new(k); [setattr(n,a,b) for a,b in kw.items()]
        for a,v in (inp or {}).items(): s.put(v,n.inputs[a])
        return n
    def put(s,v,i):
        if hasattr(v,'links'): s.t.links.new(v,i)
        else: i.default_value=v if not(isinstance(v,tuple) and len(v)==3 and i.type=='RGBA') else v+(1,)
    def m(s,op,a,b=0.,c=None):
        n=s.t.nodes.new('ShaderNodeMath'); n.operation=op; [s.put(v,n.inputs[i]) for i,v in enumerate((a,b)+((c,) if c is not None else ()))]; return n.outputs[0]
    def ramp(s,f,st):
        n=s.t.nodes.new('ShaderNodeValToRGB'); s.put(f,n.inputs[0]); r=n.color_ramp
        while len(r.elements)<len(st): r.elements.new(.5)
        for e,(p,c) in zip(r.elements,st): e.position=p; e.color=(tuple(c) if hasattr(c,'__len__') else (c,)*3)+(1,)
        return n.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        n=s.t.nodes.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode; [s.put(v,n.inputs[i]) for i,v in ((0,f),(6,a),(7,b))]; return n.outputs[2]
def mat(name,base=(.8,)*3,rough=.5,metal=0.,coat=0.,emis=None,es=1.):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=[x for x in t.nodes if x.type=='BSDF_PRINCIPLED'][0]; b.name='P'
    for k,v in (('Base Color',tuple(base)+(1,)),('Roughness',rough),('Metallic',metal),('Coat Weight',coat)): b.inputs[k].default_value=v
    if emis: b.inputs['Emission Color'].default_value=tuple(emis)+(1,); b.inputs['Emission Strength'].default_value=es
    return m
P=lambda m:(m.node_tree.nodes['P'],N(m.node_tree),m.node_tree)
def mesh(name,v,f,m=None,smooth=True,mi=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v],[],[tuple(x) for x in f]); me.update(); [me.materials.append(x) for x in (m if isinstance(m,(list,tuple)) else [m])]
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if mi is not None: me.polygons.foreach_set('material_index',list(map(int,mi)))
    o=bpy.data.objects.new(name,me); s.collection.objects.link(o); return o
def loft(name,secs,m,cap=True,mi=None,smooth=True):
    n=len(secs[0]); v=[p for x in secs for p in x]; f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(secs)-1) for j in range(n)]
    if cap: f+= [tuple(range(n))[::-1],tuple((len(secs)-1)*n+j for j in range(n))]; mi=(list(mi)+[0,0]) if mi is not None else None
    return mesh(name,v,f,m,smooth,mi)
def tube(name,a,b,r,m,n=12,r2=None):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))).normalized(); w=u.cross(d); r2=r if r2 is None else r2
    return loft(name,[[p+(u*math.cos(t)+w*math.sin(t))*k for t in np.linspace(0,2*np.pi,n,endpoint=False)] for p,k in ((a,r),(b,r2))],m)
def box(m,x,y,z,a,b,h): return mesh('bx',[(x+i*a,y+j*b,z+k*h) for i in(-1,1) for j in(-1,1) for k in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,False)
def quad(x0,x1,y0,y1,z,m,nm='q'): return mesh(nm,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],m,False)
def balls(pts,r,col,es,name='lt'):
    m=mat(name,col,.4,emis=col,es=es); bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=1); b=bpy.context.object; b.data.materials.append(m); b.location=(0,0,-500)
    for p in pts:
        o=b.copy(); s.collection.objects.link(o); o.location=p; o.scale=(r,)*3
        if name=='land': o.visible_diffuse=False; o.visible_glossy=False; o.visible_shadow=False
def smst(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
# ---- cámara: a 32 m del borde de la pista, altura de los ojos
w=var=='w'; CAM=(-37,-14,2.9) if w else (-37,-14,2.7); YAW=19.5 if w else 28.; PIT=5.2 if w else 1.5; LENS=33. if w else 40.
cd=bpy.data.cameras.new('c'); cd.lens=LENS; cd.clip_end=9000; cd.dof.use_dof=True; cd.dof.focus_distance=70; cd.dof.aperture_fstop=1.2; cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); cam.location=CAM
dv=Vector((math.sin(rad(YAW))*math.cos(rad(PIT)),math.cos(rad(YAW))*math.cos(rad(PIT)),math.sin(rad(PIT)))); cam.rotation_euler=(-dv).to_track_quat('Z','Y').to_euler(); s.camera=cam
# ---- cielo: degradado + resplandor + cirros
SAZ=-30; t=W.node_tree; t.nodes.clear(); n=N(t); tc=n('ShaderNodeTexCoord'); g=tc.outputs['Generated']; sp=n('ShaderNodeSeparateXYZ',{0:g}); z=n.m('MAXIMUM',sp.outputs[2],0.)
st=[(0,(1.,.47,.17)),(.035,(1.,.53,.25)),(.10,(.80,.50,.40)),(.20,(.38,.42,.60)),(.38,(.10,.22,.48)),(.8,(.03,.09,.27))] if D else [(0,(.95,.38,.14)),(.03,(.66,.31,.22)),(.09,(.27,.22,.34)),(.20,(.075,.13,.31)),(.45,(.018,.04,.14)),(.8,(.008,.02,.08))]
sk=n.ramp(z,st); a=n('ShaderNodeVectorMath',{0:g,1:(math.sin(rad(SAZ)),math.cos(rad(SAZ)),.06)},operation='DOT_PRODUCT').outputs['Value']; am=n.m('MAXIMUM',a,0.)
gl=n.mix(1.,n.mix(n.m('POWER',am,9.),(0,0,0),(.95,.42,.14) if D else (.55,.16,.05)),n.mix(n.m('POWER',am,90.),(0,0,0),(2.6,1.35,.55) if D else (.8,.28,.09)),'ADD')
zz=n.m('ADD',z,.10); v=n('ShaderNodeCombineXYZ',{0:n.m('DIVIDE',sp.outputs[0],zz),1:n.m('DIVIDE',sp.outputs[1],zz)}); mp=n('ShaderNodeMapping',{0:v.outputs[0]}); mp.inputs['Rotation'].default_value=(0,0,rad(28)); mp.inputs['Scale'].default_value=(.34,1.5,1)
nz=n('ShaderNodeTexNoise',{'Vector':mp.outputs[0],'Scale':1.25,'Detail':12.,'Roughness':.62,'Distortion':.55}); n2=n('ShaderNodeTexNoise',{'Vector':v.outputs[0],'Scale':.55,'Detail':3.})
cf=n.m('MULTIPLY',n.ramp(nz.outputs[0],[(.46,0.),(.74,1.)]),n.ramp(n2.outputs[0],[(.38,.12),(.62,1.)])); cf=n.m('MULTIPLY',cf,n.ramp(z,[(.02,0.),(.09,.9),(.5,.8)]))
cc=n.ramp(z,[(0,(1.35 if D else .75,.62 if D else .24,.36 if D else .17)),(.16,(1.15 if D else .46,.66 if D else .20,.56 if D else .26)),(.5,(.88 if D else .10,.74 if D else .11,.78 if D else .22))])
sk=n.mix(cf,n.mix(1.,sk,gl,'ADD'),cc); [setattr(x,'clamp_result',False) for x in t.nodes if x.type=='MIX']
n('ShaderNodeOutputWorld',{'Surface':n('ShaderNodeBackground',{'Color':sk,'Strength':.62 if D else .50}).outputs[0]})
l=bpy.data.lights.new('sun','SUN'); l.energy=9. if D else .55; l.angle=rad(1.2); l.color=(1,.62,.34) if D else (1,.62,.48); o=bpy.data.objects.new('sun',l); s.collection.objects.link(o); az=rad(-72); el=rad(9); o.rotation_euler=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el))).to_track_quat('Z','Y').to_euler()
HZ=(.62,.36,.25) if D else (.19,.115,.15)
def haze(m,dist,mx,start=60):
    t=m.node_tree; n=N(t); out=[x for x in t.nodes if x.type=='OUTPUT_MATERIAL'][0]; src=out.inputs['Surface'].links[0].from_socket; cd=n('ShaderNodeCameraData'); f=n.m('SUBTRACT',1.,n.m('EXPONENT',n.m('MULTIPLY',n.m('MAXIMUM',n.m('DIVIDE',n.m('SUBTRACT',cd.outputs['View Distance'],float(start)),float(dist)),0.),-1.)))
    f=n.m('MULTIPLY',n.m('MINIMUM',f,mx),n('ShaderNodeLightPath').outputs['Is Camera Ray']); e=n('ShaderNodeEmission',{'Color':HZ+(1,)}); t.links.new(n('ShaderNodeMixShader',{0:f,1:src,2:e.outputs[0]}).outputs[0],out.inputs['Surface'])
# ---- terreno y césped
gm=mat('grass',(.08,.10,.04),.95); p,n,t=P(gm); ge=n('ShaderNodeNewGeometry').outputs['Position']; nz=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.09,'Detail':12.,'Roughness':.72}); t.links.new(n.ramp(nz.outputs[0],[(.30,(.040,.055,.018)),(.52,(.085,.10,.035)),(.72,(.16,.145,.06))]),p.inputs['Base Color']); b=n('ShaderNodeBump',{'Height':n('ShaderNodeTexNoise',{'Vector':ge,'Scale':3.,'Detail':8.}).outputs[0],'Strength':.9,'Distance':.25}); t.links.new(b.outputs[0],p.inputs['Normal']); haze(gm,1500,.86,150)
X,Y=np.meshgrid(np.linspace(-3500,4200,300),np.linspace(-60,6500,260)); hh=np.zeros_like(X)
for k in range(1,7):
    a=R.uniform(0,6.28,5); 
    for ai in a: hh+=np.sin((X*np.cos(ai)+Y*np.sin(ai))*.0011*1.75**k+R.uniform(0,6.28))/5/1.75**k
Z=-.10+np.maximum(hh+.25,0)*520*smst(2600,5200,Y); i=np.arange(X.size).reshape(X.shape); mesh('gnd',np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),gm)
NB=230000; bl=mat('blade',(.10,.14,.04),.7); p,n,t=P(bl); ge2=n('ShaderNodeNewGeometry'); t.links.new(n.ramp(ge2.outputs['Random Per Island'],[(0,(.045,.075,.018)),(.55,(.11,.13,.04)),(1,(.26,.21,.09))]),p.inputs['Base Color'])
dd=4.0+120*R.random(NB)**2.3; an=rad(YAW)+(R.random(NB)-.5)*rad(84); bx=CAM[0]+dd*np.sin(an); by=CAM[1]+dd*np.cos(an); k=(bx<-31.5); bx,by,dd=bx[k],by[k],dd[k]; NB=len(bx); h=(.10+.20*R.random(NB)**2)*(1-smst(45,120,dd)*.8); wd=(.0035+.004*R.random(NB))*(1+dd*.09); th=R.random(NB)*6.28; le=R.normal(0,.35,(NB,2))*h[:,None]
B=np.stack([bx,by,np.full(NB,-.1)],1); S_=np.stack([np.cos(th),np.sin(th),np.zeros(NB)],1)*wd[:,None]; M_=B+np.stack([le[:,0]*.35,le[:,1]*.35,h*.6],1); T_=B+np.stack([le[:,0],le[:,1],h],1); V_=np.stack([B-S_,B+S_,M_+S_*.7,M_-S_*.7,T_],1).reshape(-1,3); f0=np.arange(NB)[:,None]*5
me=bpy.data.meshes.new('bl'); me.from_pydata(V_.tolist(),[],(f0+[0,1,2,3]).tolist()+(f0+[3,2,4]).tolist()); me.materials.append(bl); s.collection.objects.link(bpy.data.objects.new('bl',me))
# ---- pista de 45 m con arcenes, marcas, goma y juntas
ap=mat('asph',(.05,)*3,.6); p,n,t=P(ap); ge=n('ShaderNodeNewGeometry').outputs['Position']; sx=n('ShaderNodeSeparateXYZ',{0:ge}); x_,y_=sx.outputs[0],sx.outputs[1]; fine=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':9.,'Detail':10.,'Roughness':.8}).outputs[0]; big=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.07,'Detail':8.,'Roughness':.65}).outputs[0]
mp=n('ShaderNodeMapping',{0:ge}); mp.inputs['Scale'].default_value=(2.2,.012,1); stk=n('ShaderNodeTexNoise',{'Vector':mp.outputs[0],'Scale':1.6,'Detail':5.}).outputs[0]
col=n.mix(1.,n.ramp(big,[(.3,(.030,.031,.034)),(.7,(.062,.062,.064))]),n.ramp(fine,[(.25,.62),(.75,1.4)]),'MULTIPLY'); wh=n.m('SUBTRACT',n.m('ABSOLUTE',x_),4.4); rb=n.m('EXPONENT',n.m('MULTIPLY',n.m('MULTIPLY',wh,wh),-.32)); rb=n.m('MULTIPLY',rb,n.ramp(stk,[(.40,0.),(.60,1.)])); col=n.mix(n.m('MULTIPLY',rb,.80),col,(.012,.012,.013))
jt=n.m('LESS_THAN',n.m('PINGPONG',n.m('ADD',x_,3.75),3.75),.03); col=n.mix(n.m('MULTIPLY',jt,.6),col,(.02,.02,.02)); t.links.new(col,p.inputs['Base Color']); t.links.new(n.ramp(n.m('ADD',n.m('MULTIPLY',big,.75),n.m('MULTIPLY',fine,.25)),[(.36,.24),(.55,.44),(.75,.62)] if D else [(.34,.10),(.55,.24),(.78,.42)]),p.inputs['Roughness']); b=n('ShaderNodeBump',{'Height':fine,'Strength':.35,'Distance':.012}); t.links.new(b.outputs[0],p.inputs['Normal']); haze(ap,1700,.80,150)
wp=mat('wpaint',(.74,.74,.72),.5); p,n,t=P(wp); ge=n('ShaderNodeNewGeometry').outputs['Position']; mp=n('ShaderNodeMapping',{0:ge}); mp.inputs['Scale'].default_value=(3.,.25,1); wn=n('ShaderNodeTexNoise',{'Vector':mp.outputs[0],'Scale':1.6,'Detail':10.,'Roughness':.75}).outputs[0]; t.links.new(n.ramp(wn,[(.34,(.20,.20,.20)),(.50,(.70,.70,.68)),(.7,(.80,.80,.78))]),p.inputs['Base Color']); haze(wp,1700,.80,150)
quad(-30,30,-200,3600,0,ap,'rwy'); X0=22.5
for sx_ in(-1,1): quad(sx_*X0-.45,sx_*X0+.45,-200,3500,.012,wp)
for y0 in np.arange(-190,3400,50): quad(-.45,.45,y0,y0+30,.012,wp)
for sx_ in(-1,1): quad(sx_*6.5-4.,sx_*6.5+4. ,150,195,.012,wp) if 0 else None
for y0,nb in ((38,3),(188,2),(338,1)):
    for sx_ in(-1,1):
        for j in range(nb): quad(sx_*(9+j*3.3)-.9 if sx_>0 else -(9+j*3.3)-.9,(sx_*(9+j*3.3))+.9,y0,y0+22.5,.013,wp)
# ---- luces: borde (blanco), eje (blanco), rodaje (azul), PAPI, aproximación lejana
K=1. if D else 1.5; dk=mat('dk',(.05,.05,.055),.4,.6); ypaint=mat('yl',(.65,.34,.02),.45)
for sx_ in(-1,1):
    ys=[y for y in np.arange(-60,3300,60)]; 
    for y in ys:
        if y<700: tube('ls',(sx_*25,y,0),(sx_*25,y,.24),.05,ypaint,10); tube('lb',(sx_*25,y,.22),(sx_*25,y,.30),.13,dk,14)
    for y in ys: r=max(.085,(abs(y)+40)*.00062); balls([(sx_*25,y,.37)],r,(1,.80,.50),(26 if y<200 else 34)*K)
for y in np.arange(-15,1500,15): r=max(.045,(abs(y)+40)*.00036); balls([(.75,y,.03)],r,(1,.90,.70),22*K)
balls([(-31.5-.0*y,y,.35) for y in ()],.1,(.1,.3,1),20*K)
for j,cx in enumerate((-38,-47,-56,-65)): 
    box(dk,cx,330,.55,.8,.55,.30); balls([(cx,329.3,.6)],.34,(1,.97,.9) if j>1 else (1,.05,.03),40*K)
tb=[(x,y,.35) for y in range(430,1200,30) for x in(150,175)]; balls(tb,.30,(.08,.25,1),24*K)
# ---- fondo: torre, terminal, hangares, árboles, ciudad
wa=mat('wall',(.42,.42,.43),.6); haze(wa,1800,.8,200); gx=mat('gl',(.02,.03,.04),.08); lit=mat('lit',(1,.72,.38),.5,emis=(1,.70,.36),es=2.6 if D else 6.)
def ring(x,y,z,r,n=28): return [Vector((x+r*math.cos(a),y+r*math.sin(a),z)) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
TX,TY=(118,640) if w else (102,640)
loft('tw',[ring(TX,TY,z,r) for z,r in((0,7),(14,5),(46,4.2),(54,6),(58,9.5))],wa); loft('cab',[ring(TX,TY,z,r,16) for z,r in((58,8.8),(64.5,10.8))],gx,smooth=False); loft('roof',[ring(TX,TY,z,r) for z,r in((64.5,11.4),(66,11.2),(67,4))],wa); loft('cl',[ring(TX,TY,z,8.95+.3*(z-60)) for z in(60.,60.7)],lit,cap=False); tube('ma',(TX,TY,67),(TX,TY,82),.3,wa); balls([(TX,TY,82.5)],.9,(1,.04,.03),40)
for x,y,a,b_,h in ((330,760,120,30,9),(640,820,130,35,11),(180,900,60,25,8),(860,760,90,35,14),(-60,1500,140,40,10),(-420,1700,160,40,12)):
    box(wa,x,y,h,a,b_,h); 
    for i in range(int(a/4)):
        if R.random()<.78: box(lit,x-a+4+i*8,y-b_-.3,h*.75,3.1,.1,h*.16)
tr=mat('tree',(.022,.032,.014),.95); haze(tr,1500,.80,150)
xs=np.arange(-900,2600,7.); v=[];f=[]
for j,(yb,hm) in enumerate(((1350,11),(1900,15))):
    hs=hm*(.55+.6*np.abs(np.convolve(R.random(len(xs)),np.ones(3)/3,'same'))+.25*R.random(len(xs))); b0=len(v); v+=[(x,yb+R.uniform(-12,12),0) for x in xs]+[(x+R.uniform(-3,3),yb,h_) for x,h_ in zip(xs,hs)]; f+=[(b0+i,b0+i+1,b0+len(xs)+i+1,b0+len(xs)+i) for i in range(len(xs)-1)]
mesh('trees',v,f,tr,False)
cy=[(x,y,z) for x,y,z in zip(R.uniform(-1700,2600,260),R.uniform(2100,2900,260),R.uniform(3,20,260))]; balls(cy,1.25,(1,.62,.28),9 if D else 22,'city')
# ---- A320neo: modelo de FlightGear A320-family (GPLv2) con librea propia (livery.py)
sys.path.insert(0,'/home/claude/hero3'); import acimp; import xml.etree.ElementTree as ET
FG='/home/claude/ext/A320-family/Models/'; IMG={}
def img(p,cs=None):
    if p not in IMG: IMG[p]=bpy.data.images.load(p); 
    if cs: IMG[p].colorspace_settings.name=cs
    return IMG[p]
def liner():
    C={}
    def paint(kind):
        m=mat('A_'+kind,(.8,)*3,.22,0,coat=1.); p,n,t=P(m); T=n('ShaderNodeTexImage',{},image=img('/home/claude/hero3/fus.png')); c=T.outputs[0]; ob=n('ShaderNodeTexCoord').outputs['Object']; p.inputs['Coat Roughness'].default_value=.04
        q=n('ShaderNodeSeparateXYZ',{0:ob}); X_,Y_,Z_=q.outputs; NV,AM=(.010,.036,.145),(.95,.40,.03); LV=globals().get('LIV'); NV=LV or NV
        if kind=='dor': T=n('ShaderNodeRGB'); T.outputs[0].default_value=(.82,.84,.86,1); c=T.outputs[0]
        if kind in('fus','fin','dor'):   # cola y panza azul marino con filete ámbar, en coordenadas del avión
            f=n.m('ADD',n.m('MULTIPLY',Y_,-1.),n.m('MULTIPLY',Z_,.62)); up_=n.m('MULTIPLY',n.m('POWER',n.m('MAXIMUM',n.m('MULTIPLY',n.m('ADD',n.m('MULTIPLY',Y_,-1.),-3.),.1),0.),2.),1.75)
            g=n.m('SUBTRACT',n.m('ADD',up_,-1.12),Z_)      # >0: por debajo de la línea de panza
            if kind=='fin': g=n.m('MULTIPLY',g,0.)
            s1=n.m('MAXIMUM',n.m('GREATER_THAN',f,12.45),n.m('GREATER_THAN',g,.0)); s2=n.m('MAXIMUM',n.m('GREATER_THAN',f,12.80),n.m('GREATER_THAN',g,.11))
            c=n.mix(s1,c,n.mix(1.,c,AM,'MULTIPLY')); c=n.mix(s2,c,n.mix(1.,T.outputs[0],NV,'MULTIPLY'))
            if not LV:   # etiqueta SBF en la deriva, legible por los dos lados
                sg=n.m('SUBTRACT',n.m('MULTIPLY',n.m('GREATER_THAN',X_,0.),2.),1.); dy=n.m('ADD',Y_,15.75); dz=n.m('ADD',Z_,-5.15); ca,sa=math.cos(rad(9)),math.sin(rad(9)); uu=n.m('MULTIPLY',sg,dy); u=n.m('ADD',n.m('DIVIDE',n.m('ADD',n.m('MULTIPLY',uu,ca),n.m('MULTIPLY',dz,sa)),3.1),.5); v=n.m('ADD',n.m('DIVIDE',n.m('SUBTRACT',n.m('MULTIPLY',dz,ca),n.m('MULTIPLY',uu,sa)),1.65),.5)
                tg=n('ShaderNodeTexImage',{'Vector':n('ShaderNodeCombineXYZ',{0:u,1:v,2:0.}).outputs[0]},image=img('/home/claude/hero3/tag.png'),extension='CLIP'); c=n.mix(n.m('MULTIPLY',tg.outputs[1],n.m('GREATER_THAN',Z_,3.0)),c,tg.outputs[0])
        if kind=='wing':   # sharklets
            ax_=n.m('ABSOLUTE',X_); w1=n.m('MULTIPLY',n.m('GREATER_THAN',ax_,16.15),n.m('GREATER_THAN',Z_,.02)); w2=n.m('MULTIPLY',n.m('GREATER_THAN',ax_,16.15),n.m('GREATER_THAN',Z_,.20)); c=n.mix(w1,c,AM); c=n.mix(w2,c,NV)
        dn=n('ShaderNodeTexNoise',{'Vector':ob,'Scale':.9,'Detail':8.,'Roughness':.7}); c=n.mix(.55,c,n.mix(1.,c,n.ramp(dn.outputs[0],[(.32,.86),(.62,1.)]),'MULTIPLY')); t.links.new(c,p.inputs['Base Color'])
        t.links.new(n.ramp(dn.outputs[0],[(.3,.30),(.7,.17)]),p.inputs['Roughness']); bw=n('ShaderNodeRGBToBW',{0:T.outputs[0]}); wv_=n('ShaderNodeTexNoise',{'Vector':ob,'Scale':1.7,'Detail':2.}); b1=n('ShaderNodeBump',{'Height':wv_.outputs[0],'Strength':.10,'Distance':.012}); b=n('ShaderNodeBump',{'Height':bw.outputs[0],'Strength':.35,'Distance':.006,'Normal':b1.outputs[0]}); t.links.new(b.outputs[0],p.inputs['Normal'])
        if kind=='fus': wt=n('ShaderNodeTexImage',{},image=img('/home/claude/hero3/win.png','Non-Color')); p.inputs['Emission Color'].default_value=(1,.74,.42,1); t.links.new(n.m('MULTIPLY',wt.outputs[0],0. if D else 5.),p.inputs['Emission Strength'])
        return m
    def texm(k,path,rough,metal,coat=0.):
        m=mat('A_'+k,(.8,)*3,rough,metal,coat); p,n,t=P(m); T=n('ShaderNodeTexImage',{},image=img(path)); t.links.new(T.outputs[0],p.inputs['Base Color']); return m
    def mf(name,tex,ml):
        t=tex.split('/')[-1]
        if name=='Windsheild':
            if 'ws' not in C:
                m=mat('ws',(.012,.016,.022),.03,0,coat=1.); C['ws']=m; p,n,tt=P(m); p.inputs['Specular IOR Level'].default_value=.8
                if not D: z_=n('ShaderNodeSeparateXYZ',{0:n('ShaderNodeTexCoord').outputs['Object']}).outputs[2]; p.inputs['Emission Color'].default_value=(1,.60,.30,1); tt.links.new(n.ramp(n.m('MULTIPLY',n.m('SUBTRACT',z_,.2),1.7),[(0,.30),(.55,.13),(1,.03)]),p.inputs['Emission Strength'])
            return C['ws']
        if 'LEAP' in name:
            k='lip' if 'Intake' in name else 'fan' if 'Fan' in name else 'exh' if 'Exhaust' in name else 'eng'
            if k not in C:
                C[k]=texm(k,FG+'Liveries/CFM-NEO/2k/CFM-LEAP-white.png',*{'lip':(.16,.9),'fan':(.32,.75),'exh':(.38,.8),'eng':(.20,0.,1.)}[k])
                if k=='eng': p_,n_,t_=P(C[k]); T_=[x for x in t_.nodes if x.type=='TEX_IMAGE'][0]; t_.links.new(n_.mix(1.,T_.outputs[0],globals().get('LIV') or (.010,.036,.145),'MULTIPLY'),p_.inputs['Base Color'])
            return C[k]
        if t=='Fuse-Main.png':
            k='fus' if name=='Fuselage' or 'Door' in name and 'gear' not in name.lower() or name[:5]=='Cargo' and name[-1] in '123' else 'fin' if name in('Rudder',) else 'wing'
            if k not in C: C[k]=paint(k)
            return C[k]
        if t=='LandingGears.png': 
            if 'gear' not in C: C['gear']=texm('gear',FG+'Fuselage/res/LandingGears.png',.42,.25)
            return C['gear']
        if t=='Static-Elements.png':
            if 'st' not in C: C['st']=texm('st',FG+'Fuselage/res/Static-Elements.png',.45,0.)
            return C['st']
        if t=='placards.png':
            if 'pl' not in C:
                m=texm('pl',FG+'Fuselage/res/placards.png',.4,0.); p,n,tt=P(m); T=[x for x in tt.nodes if x.type=='TEX_IMAGE'][0]; tt.links.new(T.outputs[1],p.inputs['Alpha']); C['pl']=m
            return C['pl']
        if 'DefaultWhite' in ml and 'Door' in name:
            if 'dor' not in C: C['dor']=paint('dor')
            return C['dor']
        k='m'+ml[-60:]
        if k not in C:
            print(name,ml[:170]); q=ml.split(); g=float(q[q.index('trans')+1]) if 'trans' in q else 0; rgb=tuple(float(x)**2.2 for x in q[q.index('rgb')+1:q.index('rgb')+4]) if 'rgb' in q else (.3,)*3
            C[k]=mat(k,(.010,.013,.018) if g>.2 else rgb,.04 if g>.2 else .4,0,coat=1. if g>.2 else 0.)
        return C[k]
    bad=lambda n: n in('WingtipFence','Rat') or 'FanSpinning' in n or n.startswith('Cargo') and 'Inner' in n
    Rr=acimp.load(FG+'Fuselage/res/A320-216.ac',mf,lambda n:not bad(n)); Rr.update(acimp.load(FG+'Fuselage/res/CFMLEAP1A.ac',mf,lambda n:not bad(n)))
    fg=lambda e,k:float(e.find(k).text); f2b=lambda x,y,z:Vector((y,-x,z)); fl,slt=.42,.80; done={}
    for an in ET.parse(FG+'Fuselage/fuselage.xml').getroot().iter('animation'):
        ty=an.find('type'); pr=an.find('property'); 
        if ty is None or pr is None or ty.text not in('rotate','translate'): continue
        v={'sim/multiplay/generic/float[12]':fl,'sim/multiplay/generic/float[11]':slt}.get(pr.text)
        if v is None: continue
        ax=an.find('axis'); it=an.find('interpolation'); val=v
        if it is not None: e=[(fg(x,'ind'),fg(x,'dep')) for x in it.findall('entry')]; val=float(np.interp(v,[x[0] for x in e],[x[1] for x in e]))
        elif an.find('factor') is not None: val=v*fg(an,'factor')
        try:
            if ty.text=='rotate':
                if ax.find('x1-m') is not None: a_=f2b(*(fg(ax,k) for k in('x1-m','y1-m','z1-m'))); b_=f2b(*(fg(ax,k) for k in('x2-m','y2-m','z2-m')))
                else: ce=an.find('center'); a_=f2b(*(fg(ce,k) for k in('x-m','y-m','z-m'))); b_=a_+f2b(*(fg(ax,k) for k in 'xyz'))
                Mx=Matrix.Translation(a_)@Matrix.Rotation(rad(val*SGN),4,(b_-a_).normalized())@Matrix.Translation(-a_)
            else: d_=f2b(*(fg(ax,k) for k in 'xyz')); Mx=Matrix.Translation(d_.normalized()*val)
        except AttributeError as ex: continue
        for o_ in an.findall('object-name'):
            if o_.text in Rr: Rr[o_.text].matrix_world=Rr[o_.text].matrix_world@Mx; done[o_.text]=1
    print('móviles',sorted(done)); O=list(Rr.values())
    e=bpy.data.objects.new('liner',None); s.collection.objects.link(e); [setattr(o,'parent',e) for o in O]
    for sx,cl_ in((-1,(1,.02,.02)),(1,(.02,1,.2))):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.10,location=(sx*16.25,-1.05,.30)); o=bpy.context.object; o.data.materials.append(mat('nav',cl_,.3,emis=cl_,es=80)); o.parent=e
    return e
SGN=1
bpy.context.view_layer.update(); ac=liner(); AX,AY,AZ=(0.,49,9.4) if w else (0.,49,9.8); HD,PI_,BK=180-1.5,9.,-1.
A=Matrix.Rotation(rad(-HD),3,'Z')@Matrix.Rotation(rad(PI_),3,'X')@Matrix.Rotation(rad(BK),3,'Y'); ac.matrix_world=Matrix.Translation((AX,AY,AZ))@A.to_4x4()
Lp=[]; GC=bpy.data.collections.new('suelo'); [GC.objects.link(o) for o in bpy.data.objects if o.name.split('.')[0] in('rwy','q','gnd','bl')]
for p_ in ((-2.75,4.6,-1.55),(2.75,4.6,-1.55),(-.16,14.2,-2.55),(.16,14.2,-2.55)):
    q_=Vector((AX,AY,AZ))+A@Vector(p_); balls([tuple(q_)],.11,(1,.96,.88),22 if D else 26,'land'); Lp.append(q_)
    l=bpy.data.lights.new('sp','SPOT'); l.energy=60000 if D else 170000; l.spot_size=rad(24); l.spot_blend=.7; l.color=(1,.94,.84); l.shadow_soft_size=.15; o=bpy.data.objects.new('sp',l); s.collection.objects.link(o); fd=A@Vector((0,1,-.30)); o.location=q_+fd*.35; o.light_linking.receiver_collection=GC; o.rotation_euler=(-fd).to_track_quat('Z','Y').to_euler()
s.render.resolution_x,s.render.resolution_y=RS; s.render.resolution_percentage=int(q*100); s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='32'
from bpy_extras.object_utils import world_to_camera_view as wv
for q_,e_,c_,z_ in (((-62,6,16),(5200 if D else 15000),(1,.90,.78),16),((-20,-30,30),(0 if D else 9000),(.62,.76,1),24)):
    if e_: l=bpy.data.lights.new('ar','AREA'); l.energy=e_; l.size=z_; l.color=c_; o=bpy.data.objects.new('ar',l); s.collection.objects.link(o); o.location=q_; o.rotation_euler=(Vector(q_)-Vector((AX,AY,AZ))).to_track_quat('Z','Y').to_euler(); o.visible_camera=False
if len(sys.argv)>5: b_=list(map(float,sys.argv[5].split(','))); s.render.use_border=s.render.use_crop_to_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=b_; mode+='x'
import json; bpy.context.view_layer.update(); eng=[Vector((AX,AY,AZ))+A@Vector((sx*5.75,.8,-2.35)) for sx in(-1,1)]; json.dump({'l':[list(wv(s,cam,x))[:2] for x in Lp],'e':[list(wv(s,cam,x))[:2] for x in eng],'e2':[list(wv(s,cam,x+A@Vector((0,-26,1.5))))[:2] for x in eng]},open(f'{OUT}/{var}-{mode}.json','w'))
s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'; s.render.image_settings.color_depth='16'; s.render.filepath=f'{OUT}/{var}-{mode}.png'; import time; t0=time.time(); bpy.ops.render.render(write_still=True); print('OK',round(time.time()-t0),'s')
