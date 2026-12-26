exec(open('/home/claude/mh/human.py').read())
NAVY=srgb('#1c2a47'); YEL=srgb('#dff01c'); GREY=srgb('#d5dade'); ORA=srgb('#ff6a13')
su=suit(); 
g=pin(su,lambda c: 1. if c.z>1.462 and abs(c.x)<.12 or abs(c.z-.985)<.02 or ta(c)>.97 and abs(c.x)>.4 else (.6 if c.z<.115 else 0)); cloth(su,[body],40,vertex_group_mass=g,shrink_min=-.05); smooth(su,1,.35)
def csuit(c,n):
    k=NAVY
    if c.z<.95 and (abs(c.z-.40)<.028): k=GREY
    if abs(c.x)>.25 and c.z>.95 and abs(ta(c)-.79)<.07: k=GREY
    return k
add(su,csuit,.85)
ve=obj('chaleco',T,keep=lambda p:p[2]>.76 and p[2]<1.50 and abs(p[0])<.30)
for k in(-1,1): cut(ve,((k*.190,0,1.36),(k*1,0,.10),lambda c,k=k:c.x*k>.09 and c.z>1.02))
cut(ve,((0,-.02,1.476),(0,-.3,1),lambda c:abs(c.x)<.13 and c.z>1.40))
for k in(-1,1): cut(ve,((k*.002,-.1,1.255),(-k*.90,-.05,.42),lambda c,k=k:c.x*k>-.002 and c.y<-.04 and c.z>1.2 and abs(c.x)<.14))
cut(ve,((0,0,.84),(0,0,-1),ALW))
inflate(ve,lambda c:.036 if c.z<1.36 else .026); mod(ve,'SUBSURF',levels=2,render_levels=2,subdivision_type='SIMPLE'); smooth(ve,6,.5)
g=pin(ve,lambda c: 1. if c.z>1.44 else 0); cloth(ve,[body,su],34,vertex_group_mass=g,shrink_min=-.02,bending_stiffness=.9); smooth(ve,1,.35)
def cvest(c,n):
    x,z=abs(c.x),c.z
    if abs(z-1.015)<.027 or abs(z-1.135)<.027: return GREY
    if abs(x-.105)<.025 and z>1.135: return GREY
    return YEL
add(ve,cvest,.6)
bo=obj('botas',T,keep=lambda p:p[2]<.26); cut(bo,((0,0,.19),(0,0,1),ALW)); inflate(bo,lambda c:.013); mod(bo,'SUBSURF',levels=1,render_levels=1); smooth(bo,4,.5)
for v in bo.data.vertices: v.co.z=max(0,v.co.z)
add(bo,lambda c,n:srgb('#3a3632') if c.z<.022 else srgb('#17181b'),.45)
# casco de protección con visera corta y orejeras
import bmesh
hv=[v.co for v in head.data.vertices if v.co.z>ez+.045]; cx=0; cy=(min(p.y for p in hv)+max(p.y for p in hv))/2; rx=max(abs(p.x) for p in hv)+.017; ry=(max(p.y for p in hv)-min(p.y for p in hv))/2+.019; top=max(p.z for p in hv)+.026; z0=ez+.044
def shell():
    vs=[];fs=[];N=48;M=14
    for j in range(M+1):
        a=j/M*math.pi/2; r=math.cos(a)**.82 if j<M else 0; h=math.sin(a)
        for i in range(N):
            t=i/N*2*math.pi; vx=math.cos(t); vy=math.sin(t); vs.append((cx+rx*r*vx,cy+ry*r*vy,z0+(top-z0)*h+.004*math.exp(-(rx*r*vx/.012)**2)*(h>.2)))
    for j in range(M):
        for i in range(N): fs.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    b=len(vs)   # ala: corta alrededor, larga delante
    for k in range(5):
        u=k/4
        for i in range(N):
            t=i/N*2*math.pi; fr=max(0,-math.sin(t))**1.6; e=.008+.050*fr; vs.append((cx+(rx+e*u*.6)*math.cos(t),cy+(ry+e*u)*math.sin(t),z0-.002-(.010+.010*fr)*u*u))
    for k in range(4):
        for i in range(N): fs.append((b+k*N+i,b+(k+1)*N+i,b+(k+1)*N+(i+1)%N,b+k*N+(i+1)%N))
    me=bpy.data.meshes.new('casco'); me.from_pydata(vs,[],fs); me.validate(); o=bpy.data.objects.new('casco',me); s.collection.objects.link(o)
    for p in me.polygons: p.use_smooth=True
    act(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0004); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return o
add(shell(),lambda c,n:srgb('#f2f4f5'),.28,'head')
def cup(sd,r,col,xo):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=22,ring_count=12,radius=1); o=bpy.context.object; o.scale=r; o.location=(sd*xo,ey+.088,ez-.018); act(o); bpy.ops.object.transform_apply(location=True,scale=True)
    for v in o.data.vertices: v.co.x=sd*max(xo-.012,min(xo+.022,abs(v.co.x)))
    for p in o.data.polygons: p.use_smooth=True
    add(o,lambda c,n,col=col:col,.35,'head')
def band(pts,r,col,bone='head'):
    cu=bpy.data.curves.new('b','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=2; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=4
    for q,p in zip(sp.points,pts): q.co=(*p,1)
    o=bpy.data.objects.new('b',cu); s.collection.objects.link(o); act(o); bpy.ops.object.convert(target='MESH'); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=True
    return add(o,lambda c,n:col,.4,bone)
for sd in(-1,1): cup(sd,(.034,.036,.045),srgb('#c8201c'),.088); cup(sd,(.02,.040,.049),srgb('#17181b'),.073); band([(sd*.102,ey+.088,ez+.01),(sd*.104,ey+.088,ez+.045),(sd*(rx+.006),cy,ez+.075)],.004,srgb('#17181b'))
DEC=dict(chaleco=6500,mono=8500,cabeza=10000,manos=6500,botas=1800,casco=1700,Sphere=330,b=160)
VZ=lambda c:c.z>.84
CUTS={'chaleco':[((0,0,z),(0,0,1),ALW) for z in(.988,1.042,1.108,1.162)]+[((k*x,0,0),(1,0,0),lambda c,k=k:c.x*k>0 and c.z>1.10) for k in(-1,1) for x in(.08,.13)],
 'mono':[((0,0,z),(0,0,1),lambda c:c.z<.8) for z in(.372,.428)]+[(tuple(Vector((k*sh[0],sh[1],sh[2]))+Vector((k*(wr-sh)[0],(wr-sh)[1],(wr-sh)[2]))*u),(k*(wr-sh)[0],(wr-sh)[1],(wr-sh)[2]),lambda c,k=k:c.x*k>.24 and c.z>.95) for k in(-1,1) for u in(.72,.86)]}
exec(open('/home/claude/mh/out.py').read()); out('sen')
