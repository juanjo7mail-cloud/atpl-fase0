# fanal de la torre de control: consola, radar y frecuencia; el avión en final
quad(-6000,6000,-300,7000,0,mat('gr',(.06,.075,.03),.95)); haze(bpy.data.materials['gr'],2400,.8,200); fondo_lejos(); 
for i in range(200): tree(q.uniform(-900,1300),q.uniform(840,1000),q.uniform(6,11))
ang=rad(24); rw=suelo('asph'); prev=set(bpy.data.objects); quad(-24,24,-900,1500,.02,rw,'rwy'); [quad(k*21-.45,k*21+.45,-900,1500,.05,wp) for k in(-1,1)]; [quad(-.45,.45,y,y+30,.05,wp) for y in range(-900,1470,50)]; quad(-90,-72,-900,1500,.02,rw,'twy')
balls([(k*24.5,y,.6) for k in(-1,1) for y in range(-900,1500,60)],.55,(1,.86,.60),18*K,'bor'); balls([(0,y,.3) for y in range(-900,1500,30)],.35,(1,.95,.85),12*K,'eje'); balls([(-68,y,.4) for y in range(-600,900,30)],.35,(.08,.25,1),18*K,'az')
MM=Matrix.Translation((20,300,0))@Matrix.Rotation(rad(-74),4,'Z')
for o in set(bpy.data.objects)-prev:
    if o.location.z>-100: o.matrix_world=MM@o.matrix_world
for x,y,h_ in((-62,196,150),(-14,200,170),(34,196,186),(82,200,200)): park(x,y,h_)
BZ=156; terminal(-300,170,13)
p_=MM@Vector((0,-330,0)); av=park(37,205,128,z=43.5,p=3.); POST['land']=[tuple(av.matrix_world@Vector(v_)) for v_ in((0,14.2,-2.55),(2.75,4.6,-1.55))]; balls(POST['land'],.42,(1,.96,.88),40*K,'land')
Z0=42.; prev=set(bpy.data.objects)
frm=mat('frm',(.10,.105,.115),.45,.3); con=mat('con',(.085,.09,.10),.42,0,coat=.2); lam=mat('lam',(.26,.25,.24),.5)
# acristalamiento inclinado hacia fuera
NP=9; R0_,R1_=5.2,6.1; AN=np.linspace(rad(200),rad(-20),NP)
for a in AN: tube('mont',(R0_*math.cos(a),R0_*math.sin(a),.95),(R1_*math.cos(a),R1_*math.sin(a),3.25),.045,frm,8)
for z_,r_ in((.95,R0_),(3.25,R1_)): [tube('tr',(r_*math.cos(a),r_*math.sin(a),z_),(r_*math.cos(b),r_*math.sin(b),z_),.06,frm,8) for a,b in zip(AN[:-1],AN[1:])]
mesh('techo',[(0,-3,3.3)]+[(R1_*1.03*math.cos(a),R1_*1.03*math.sin(a),3.3) for a in AN],[(0,i+1,i+2) for i in range(NP-1)],frm,False)
for a,b in zip(AN[:-1],AN[1:]): mesh('antepecho',[(R0_*math.cos(v_),R0_*math.sin(v_),z_) for v_ in(a,b) for z_ in(-.2,.95)],[(0,2,3,1)],con,False)
# consola curva
def anillo(r0,r1,z0,z1,m,a0=160,a1=20,n=28): aa=np.linspace(rad(a0),rad(a1),n); mesh('an',[(r*math.cos(a),r*math.sin(a),z) for a in aa for r,z in((r0,z0),(r1,z1))],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)],m,False)
anillo(2.75,3.75,.74,.74,lam); anillo(2.75,2.75,.74,.62,con); anillo(3.75,3.95,.74,1.0,con); anillo(3.95,4.3,1.0,1.0,con)
def pantalla(a,w_,h_,im,r=3.35,z=1.12,til=12,es=1.):
    P0=Vector((r*math.cos(rad(a)),r*math.sin(rad(a)),z)); M_=Matrix.Translation(P0)@Matrix.Rotation(rad(a-90),4,'Z')@Matrix.Rotation(rad(-til),4,'X'); pr=set(bpy.data.objects); box(dk,0,.03,0,w_/2+.018,.022,h_/2+.018); tube('pie',(0,.06,-h_/2),(0,.09,-h_/2-.16),.025,dk,8); m=mat('scr_'+im,(.004,.005,.007),.15); pp,n,t=P(m); T=n('ShaderNodeTexImage',{},image=bpy.data.images.load(f'/home/claude/hero3/esc/{im}.png',check_existing=True)); t.links.new(T.outputs[0],pp.inputs['Emission Color']); pp.inputs['Emission Strength'].default_value=es*(1.25 if D else .75)
    o=mesh('pt',[(-w_/2,.005,-h_/2),(w_/2,.005,-h_/2),(w_/2,.005,h_/2),(-w_/2,.005,h_/2)],[(0,1,2,3)],m,False); uv=o.data.uv_layers.new(); [setattr(uv.data[i],'uv',c_) for i,c_ in enumerate(((0,0),(1,0),(1,1),(0,1)))]
    bpy.context.view_layer.update(); [setattr(x,'matrix_world',M_@x.matrix_world) for x in set(bpy.data.objects)-pr]
pantalla(84,.80,.60,'radar',3.25,1.05,14,1.15); pantalla(67,.46,.36,'freq',3.25,1.04,20); pantalla(104,.60,.36,'fajas',3.25,1.04,20); pantalla(50,.60,.38,'meteo',3.3,1.06,18)
# micrófono de cuello, cascos y teléfono
tube('mb',(.62,2.92,.74),(.62,2.92,.78),.06,dk,16); pp_=[(.62-.02*i*i*.35,2.92-.012*i,.78+.055*i) for i in range(7)]; [tube('mc',a,b,.007,dk,6) for a,b in zip(pp_[:-1],pp_[1:])]; tube('mm',pp_[-1],Vector(pp_[-1])+Vector((-.05,-.02,.02)),.016,dk,10); balls([(.62,2.87,.785)],.008,(1,.05,.03),12,'tx')
bpy.ops.mesh.primitive_torus_add(major_radius=.092,minor_radius=.011,location=(-.35,2.95,.83),rotation=(rad(68),0,rad(18))); bpy.context.object.data.materials.append(dk); [tube('au',Vector((-.35+k*.088,2.95+k*.028,.79)),Vector((-.35+k*.125,2.95+k*.040,.79)),.042,rub,18) for k in(-1,1)]
for o in set(bpy.data.objects)-prev: 
    if o.location.z>-100: o.matrix_world=Matrix.Translation((0,0,Z0))@o.matrix_world
area((0,1.0,Z0+3.1),(0,3,Z0+.7),26 if D else 5,1.8,(1,.90,.78)); area((-2.5,1.2,Z0+2.6),(0,3.2,Z0+1),18 if D else 4,1.2,(.8,.9,1)); area((20,120,80),(62,205,54),16000,20,(1,.85,.7)); area((60,90,60),(60,170,4),50000 if D else 42000,40,(1,.84,.70))
camera((.05,.75,Z0+1.72),(-.72,3.4,Z0+1.34),24,2.6); cd.dof.aperture_fstop=5.6
