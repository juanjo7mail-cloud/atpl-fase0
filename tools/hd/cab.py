import bpy,sys,math,glob,os; sys.path.insert(0,'/home/claude/hero3'); import acimp
from mathutils import Vector
MODE,W,S=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); N=MODE=='night'
FD='/home/claude/ext/A320-family/Models/FlightDeck/res/'; bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=S; s.cycles.use_denoising=True; s.cycles.max_bounces=5; C={}
def mf(n,t,m):
    k=t.split('/')[-1]; g='trans' in m and float(m.split()[m.split().index('trans')+1])>.3; key=(k,g)
    if key in C: return C[key]
    a=bpy.data.materials.new(k or 'x'); a.use_nodes=True; T=a.node_tree; b=[x for x in T.nodes if x.type=='BSDF_PRINCIPLED'][0]; b.inputs['Roughness'].default_value=.55
    p=glob.glob(FD+'**/'+k,recursive=True) if k else []
    if p:
        i=T.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(p[0]); T.links.new(i.outputs[0],b.inputs['Base Color'])
        if i.image.channels==4 or p[0].endswith('png'): T.links.new(i.outputs[1],b.inputs['Alpha'])
        if N and k in('fd_glare.png','fd_buttons.png'): T.links.new(i.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.10
    elif g: b.inputs['Alpha'].default_value=0.
    C[key]=a; return a
R=acimp.load(FD+'fd_complete.ac',mf,lambda n:not any(k in n.lower() for k in('axis','hud','visor_','dummy','_led','_on','light_on','brt.led')) and not n.lower().endswith(('.on','.light','led','1e')))
IN='/home/claude/ext/A320-family/Models/Instruments/'
def scr(p,im):
    if not os.path.exists(IN+p): print('falta',p); return
    def sm(*a):
        m=bpy.data.materials.new('scr'); m.use_nodes=True; T=m.node_tree; b=[x for x in T.nodes if x.type=='BSDF_PRINCIPLED'][0]; i=T.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load('/home/claude/hero3/'+im+'.png'); T.links.new(i.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55 if N else 1.5; b.inputs['Base Color'].default_value=(.004,.005,.007,1); b.inputs['Roughness'].default_value=.12; return m
    for n,o in acimp.load(IN+p,sm).items():
        uv=o.data.uv_layers[0].data; U=[tuple(q.uv) for q in uv]; x0,x1=min(u for u,_ in U),max(u for u,_ in U); y0,y1=min(v for _,v in U),max(v for _,v in U)
        # uv nuevas por posicion: izquierda-derecha = X, abajo-arriba = Z
        V=o.data.vertices; X=[v.co.x for v in V]; Zz=[v.co.z for v in V]
        for l in o.data.loops: v=V[l.vertex_index].co; uv[l.index].uv=((v.x-min(X))/(max(X)-min(X)),(v.z-min(Zz))/(max(Zz)-min(Zz)))
        o.location.y-=.0008
for p,i_ in (('PFD/res/PFD1.ac','pfd'),('PFD/res/PFD2.ac','pfd'),('ND/res/ND.ac','nd'),('ND/res/ND_R.ac','nd'),('Upper-ECAM/res/Upper-ECAM.ac','ewd'),('Lower-ECAM/res/Lower-ECAM.ac','sd')): scr(p,i_)
if len(sys.argv)>4 and sys.argv[4]=='list':
    for n,o in sorted(R.items(),key=lambda q:-len(q[1].data.polygons))[:60]: print(n,len(o.data.polygons),[round(v,2) for v in o.bound_box[0]],[round(v,2) for v in o.bound_box[6]],[m.name for m in o.data.materials])
E='.'
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.68,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.035 if N else 2.6
l=bpy.data.lights.new('s','SUN'); l.energy=.0 if N else 6.; l.angle=.02; o=bpy.data.objects.new('s',l); s.collection.objects.link(o); o.rotation_euler=Vector((-.75,-.35,.75)).to_track_quat('Z','Y').to_euler()
for p,e,c_,z in (((0,-1.6,1.5),(.35 if N else 26),(1,.86,.7) if N else (.9,.95,1),1.2),((-.2,-.45,1.28),(.25 if N else 7),(1,.72,.45) if N else (1,1,1),.5)):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=z; l.color=c_; o=bpy.data.objects.new('a',l); s.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(p)-Vector((-.3,.6,.4))).to_track_quat('Z','Y').to_euler()
s.view_settings.view_transform='AgX'; s.view_settings.exposure=.6
s.render.film_transparent=True; c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; c.clip_start=.02
EYE=Vector((-.53,-.08,.73)); co.location=EYE; r=math.radians
if sys.argv[-1]=='pano':
    co.rotation_euler=(r(90),0,0); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; c.longitude_min,c.longitude_max,c.latitude_min,c.latitude_max=r(-112),r(72),r(-52),r(36); s.render.resolution_x,s.render.resolution_y=W,round(W*88/184)
else: co.rotation_euler=(r(76),0,r(14)); c.lens=15; s.render.resolution_x,s.render.resolution_y=W,int(W*.56)
s.render.image_settings.color_mode='RGBA'; s.render.filepath=f'/home/claude/hero3/out/cab-{MODE}.png'; bpy.ops.render.render(write_still=True)
