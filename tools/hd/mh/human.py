# -*- coding: utf-8 -*-
"""Figura humana de las señales de marshalling. Malla base y esqueleto: MakeHuman (CC0). Ropa propia: mono, chaleco, botas, casco, orejeras y camisa de piloto.
Uso: python3.13 human.py señalero|piloto  → out/<n>.npz (vértices, normales, color, huesos y pesos)"""
import sys,os; sys.path.insert(0,'/home/claude/mh')
import bpy,bmesh,numpy as np,math,time
from mathutils import Vector
from mathutils.bvhtree import BVHTree
import base
KIND=sys.argv[-1]; V,F,G,J,sk,W=base.load()
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
rng=np.random.default_rng(5)
WM={}   # vértice → [(hueso,peso)]
for b,l in W.items():
    for i,w in l: WM.setdefault(i,[]).append((b,w))
grp=lambda *g:[f for f,q in zip(F,G) if q in g]
def obj(n,faces,vv=None,keep=None):
    """objeto con las caras dadas (índices de MakeHuman) y sus pesos"""
    P=V if vv is None else vv
    if keep is not None: faces=[f for f in faces if all(keep(P[i]) for i in f)]
    ids=sorted({i for f in faces for i in f}); m={i:k for k,i in enumerate(ids)}
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(P[i]) for i in ids],[],[[m[i] for i in f] for f in faces]); me.update(); o=bpy.data.objects.new(n,me); s.collection.objects.link(o)
    vg={}
    for k,i in enumerate(ids):
        for b,w in WM.get(i,[]):
            g=vg.get(b) or vg.setdefault(b,o.vertex_groups.new(name=b)); g.add([k],w,'REPLACE')
    for p in me.polygons: p.use_smooth=True
    return o
def act(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def app(o,n): act(o); bpy.ops.object.modifier_apply(modifier=n)
def mod(o,t,**k):
    m=o.modifiers.new(t,t); [setattr(m,a,v) for a,v in k.items()]; app(o,m.name); return o
def inflate(o,f):
    """separa cada vértice a lo largo de su normal; f(co)→ metros"""
    me=o.data; n=[v.normal.copy() for v in me.vertices]
    for v,q in zip(me.vertices,n): v.co=v.co+q*f(v.co)
    me.update()
def smooth(o,it=4,f=.5): return mod(o,'SMOOTH',iterations=it,factor=f)
body=obj('cuerpo',grp('body'))
T=grp('helper-tights')
arm=lambda c:abs(c.x if hasattr(c,'x') else c[0])
def cloth(o,cols,fr=45,**k):
    for c in cols:
        if 'COLLISION' not in [m.type for m in c.modifiers]:
            m=c.modifiers.new('col','COLLISION'); c.collision.thickness_outer=.004; c.collision.thickness_inner=.02; c.collision.cloth_friction=12
    m=o.modifiers.new('cl','CLOTH'); q=m.settings; q.quality=6; q.mass=.35; q.tension_stiffness=18; q.compression_stiffness=14; q.shear_stiffness=6; q.bending_stiffness=.25; q.tension_damping=8; q.air_damping=2
    for a,v in k.items(): setattr(q,a,v)
    m.collision_settings.distance_min=.004; m.collision_settings.use_self_collision=False; m.point_cache.frame_end=fr
    t=time.time()
    for f in range(1,fr+1): s.frame_set(f)
    act(o); bpy.ops.object.modifier_apply(modifier='cl'); s.frame_set(1); print('tela',o.name,len(o.data.vertices),round(time.time()-t),'s',flush=True)
def pin(o,f):
    g=o.vertex_groups.new(name='PIN')
    for v in o.data.vertices:
        w=f(v.co)
        if w>0: g.add([v.index],w,'REPLACE')
    return 'PIN'
sh=J[sk['bones']['upperarm01.L']['head']]; wr=J[sk['bones']['wrist.L']['head']]; el=J[sk['bones']['lowerarm01.L']['head']]
def ta(c):   # 0 en el hombro, 1 en la muñeca, por el brazo
    
    if c[2]<.95 or abs(c[0])<.12: return 0.
    d=wr-sh; p=np.array((abs(c[0]),c[1],c[2]))-sh; return float(p@d/(d@d))
PARTS=[]   # (objeto, función de color(co,n)→rgb lineal, rugosidad, hueso fijo)
def srgb(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4))
mixc=lambda a,b,t:tuple(x+(y-x)*max(0,min(1,t)) for x,y in zip(a,b))
def add(o,col,rg=.8,bone=None): PARTS.append((o,col,rg,bone)); return o
SKIN=srgb('#c98f6c'); LIP=srgb('#a8604f'); HAIR=srgb('#2a1d15')
hc=J[sk['bones']['head']['head']]; ht=J[sk['bones']['head']['tail']]
eyeL=J['l-eye____head'] if 'l-eye____head' in J else None
eyes=[V[list({i for f in grp('helper-'+k+'-eye') for i in f})].mean(0) for k in 'lr']
# ---- cabeza y cuello (piel) y manos
head=obj('cabeza',grp('body'),keep=lambda p:p[2]>1.40 and abs(p[0])<.13); mod(head,'SUBSURF',levels=1,render_levels=1)
ez=eyes[0][2]; ey=eyes[0][1]; print('ojos',eyes, 'techo',ht)
def cskin(c,n):
    x,y,z=abs(c.x),c.y,c.z; k=SKIN
    f=y<ey+.045
    k=mixc(k,srgb('#c67a5e'),.35*math.exp(-((x-.045)**2+(z-(ez-.045))**2)/.0006)*f)                      # mejillas
    k=mixc(k,srgb('#8f6a55'),.42*(1 if f else .3)*(1/(1+math.exp((z-(ez-.062))/.006)))*(1/(1+math.exp((hc[2]-.02-z)/-.01+0)) if 0 else 1)*(z>1.50))   # sombra de barba
    lz=ez-.077
    if f and x<.026 and abs(z-lz)<.0095*(1-(x/.030)**2)+.001: k=mixc(k,LIP,.75)
    hl=ez+.062-(max(0,x-.03))*.35
    if (y>ey+.055 and z>ez-.045+ (0 if y>ey+.10 else .0) and z>ez-.05-(.05 if y>ey+.13 else 0)) and not (x>.066 and ey+.055<y<ey+.115 and z<ez+.022): k=HAIR
    if z>hl: k=HAIR
    return k
add(head,cskin,.52)
bvH=BVHTree.FromObject(head,bpy.context.evaluated_depsgraph_get())
for sd in(-1,1):   # cejas: cinta fina apoyada en la cara
    R_=[]
    for u in np.linspace(0,1,12):
        x=.013+.041*u; zc=ez+.0205+.0035*math.sin(u*2.2)-.004*u*u; w=.0036*(1-.62*u)*(1 if u>.05 else .7); R_.append([(lambda r:(sd*x,(r[0].y if r[0] else ey)-.0010,zc+k*w))(bvH.ray_cast(Vector((sd*x,-1,zc+k*w)),Vector((0,1,0)))) for k in(-1,-.3,.3,1)])
    me=bpy.data.meshes.new('ceja'); me.from_pydata([p for r in R_ for p in r],[],[(j*4+i,j*4+i+1,j*4+i+5,j*4+i+4) if sd>0 else (j*4+i,j*4+i+4,j*4+i+5,j*4+i+1) for j in range(11) for i in range(3)]); me.update(); o=bpy.data.objects.new('ceja',me); s.collection.objects.link(o)
    for p in o.data.polygons: p.use_smooth=True
    if o.data.polygons[0].normal.y>0: o.data.flip_normals()
    add(o,lambda c,n:srgb('#33241a'),.8,'head')
for i,e in enumerate(eyes):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=14,radius=.0128,location=e); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    act(o); bpy.ops.object.transform_apply(location=True)
    add(o,lambda c,n,e=e:(.012,.012,.012) if math.hypot(c.x-e[0],c.z-e[2])<.0026 and c.y<e[1] else (srgb('#5b3a22') if math.hypot(c.x-e[0],c.z-e[2])<.0062 and c.y<e[1] else srgb('#e9e2dc')),.15,'head')
hands=obj('manos',grp('body'),keep=lambda p:ta(p)>.90); mod(hands,'SUBSURF',levels=1,render_levels=1)
add(hands,lambda c,n:mixc(SKIN,srgb('#c67a5e'),.25*(ta(c)>1.12)),.55)
fold=lambda c:0
def cut(o,*pl):
    """corta la malla por planos (punto, normal): se elimina el lado de la normal → bordes limpios"""
    b=bmesh.new(); b.from_mesh(o.data)
    for co,no,cond in pl:
        g=[f for f in b.faces if cond(f.calc_center_median())]; g=g+list({e for f in g for e in f.edges})+list({v for f in g for v in f.verts})
        bmesh.ops.bisect_plane(b,geom=g,plane_co=co,plane_no=no,clear_outer=True)
    b.to_mesh(o.data); b.free(); o.data.update(); return o
ALW=lambda c:True
def suit(topz=1.468,leg=True):
    o=obj('mono',T,keep=lambda p:(p[2]>(.085 if leg else .80)) and p[2]<1.56)
    cut(o,((0,-.03,topz+.022),(0,-.42,1),lambda c:abs(c.x)<.14 and c.z>1.38))
    inflate(o,lambda c:(.013+.016*max(0,min(1,(.95-c.z)/.2))+.006*(c.z<.5)) if abs(c.x)<.21 or c.z<.95 else .013+.007*max(0,min(1,ta(c)*3)))
    mod(o,'SUBSURF',levels=1,render_levels=1,subdivision_type='SIMPLE'); smooth(o,3,.4)
    return o
