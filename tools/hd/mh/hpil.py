exec(open('/home/claude/mh/human.py').read())
WH=srgb('#eef1f5'); NAVY=srgb('#141c33'); GOLD=srgb('#d8b24a'); BLK=srgb('#17181b')
su=suit(1.484,False); g=pin(su,lambda c: 1. if c.z>1.475 and abs(c.x)<.12 or c.z<.90 or ta(c)>.97 and abs(c.x)>.4 else 0); cloth(su,[body],40,vertex_group_mass=g,shrink_min=-.05); smooth(su,1,.35); add(su,lambda c,n:WH,.8)
# pelo corto
hairv=obj('pelo',grp('body'),keep=lambda p:p[2]>ez-.05 and cskin(Vector(p),None)==HAIR and not abs(p[2]-ez-.0215)<.012 or (p[2]>ez+.055 and p[2]>1.6)); mod(hairv,'SUBSURF',levels=1,render_levels=1); smooth(hairv,2,.5); inflate(hairv,lambda c:.004+.012*max(0,min(1,(c.z-ez-.03)/.05))+.0022*math.sin(c.x*260+c.y*90)*math.sin(c.y*150)); add(hairv,lambda c,n:HAIR,.55)
def tubo(pts,r,col,bone,flat=None):
    cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=4
    for q,p in zip(sp.points,pts): q.co=(*p,1)
    o=bpy.data.objects.new('b',cu); s.collection.objects.link(o); act(o); bpy.ops.object.convert(target='MESH'); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    return add(o,lambda c,n:col,.4,bone)
bv0=BVHTree.FromObject(su,bpy.context.evaluated_depsgraph_get())
def front(x,z,d=.004):   # punto sobre la camisa, por delante
    r=bv0.ray_cast(Vector((x,-1,z)),Vector((0,1,0))); return (x,(r[0].y if r[0] else -.12)-d,z)
def ribbon(n,rows,col,bone,rg=.6):
    vs=[p for r in rows for p in r]; k=len(rows[0]); fs=[(j*k+i,j*k+i+1,(j+1)*k+i+1,(j+1)*k+i) for j in range(len(rows)-1) for i in range(k-1)]
    me=bpy.data.meshes.new(n); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new(n,me); s.collection.objects.link(o); m=o.modifiers.new('S','SOLIDIFY'); m.thickness=.003; m.offset=1; app(o,'S')
    for p in o.data.polygons: p.use_smooth=True
    act(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return add(o,lambda c,n:col,rg,bone)
zn=1.470
ribbon('corbata',[[front(w*u,z,.007) for u in(-1,-.5,0,.5,1)] for z,w in [(zn-.035-i*.028,.017+.0016*i) for i in range(15)]]+[[front(.0,zn-.035-15*.028,.007) for u in range(5)]],NAVY,'spine02')
ribbon('nudo',[[front(w*u,z,.014) for u in(-1,-.5,0,.5,1)] for z,w in((zn+.004,.019),(zn-.012,.017),(zn-.032,.012))],NAVY,'spine02')
# cuello de la camisa: dos puntas
nk=lambda a,z,r:(r*1.02*math.sin(a),-.045-r*math.cos(a),z)
ribbon('cuello',[[nk(a,1.505+.018*(1-math.cos(a))/2,.068) for a in np.linspace(.12,2*math.pi-.12,40)],[nk(a,1.462+.030*(1-math.cos(a))/2-.018*math.exp(-min(a,2*math.pi-a)*3),.086+.004*math.exp(-min(a,2*math.pi-a)*3)) for a in np.linspace(.30,2*math.pi-.30,40)]],WH,'spine01')
for sd in(-1,1):   # palas con tres galones
    top_=lambda x,y:(lambda r:(x,y,(r[0].z if r[0] else 1.45)+.004))(bv0.ray_cast(Vector((x,y,2)),Vector((0,0,-1))))
    xs=np.linspace(.098,.178,9); ribbon('pala',[[top_(sd*x,-.022+u*.026) for x in xs] for u in(-1,-.33,.33,1)],NAVY,'clavicle.'+('L' if sd>0 else 'R'))
    for x0 in(.128,.146,.164): ribbon('galon',[[tuple(np.array(top_(sd*(x0+d),-.022+u*.0265))+(0,0,.0028)) for d in(0,.009)] for u in(-1,-.33,.33,1)],GOLD,'clavicle.'+('L' if sd>0 else 'R'),.35)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=22,ring_count=12,radius=1); o=bpy.context.object; o.scale=(.022,.034,.040); o.location=(sd*.086,ey+.088,ez-.018); act(o); bpy.ops.object.transform_apply(location=True,scale=True)
    for p in o.data.polygons: p.use_smooth=True
    add(o,lambda c,n:BLK,.4,'head')
topz=max(v.co.z for v in head.data.vertices)+.018
tubo([(-.094,ey+.088,ez+.01),(-.098,ey+.088,ez+.07),(-.062,ey+.088,topz-.012),(0,ey+.088,topz+.006),(.062,ey+.088,topz-.012),(.098,ey+.088,ez+.07),(.094,ey+.088,ez+.01)],.006,BLK,'head')
tubo([(-.095,ey+.07,ez-.04),(-.085,ey+.02,ez-.075),(-.055,ey-.018,ez-.088),(-.022,ey-.030,ez-.088)],.0026,BLK,'head'); tubo([(-.030,ey-.030,ez-.088),(-.014,ey-.030,ez-.088)],.007,BLK,'head')
DEC=dict(mono=6500,cabeza=11000,manos=7500,pelo=3000,Sphere=300,b=500); CUTS={}
exec(open('/home/claude/mh/out.py').read()); out('pil')
