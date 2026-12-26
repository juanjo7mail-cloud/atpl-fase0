# Perfil de la senda (062.02.05): final visto de lado. x = eje de pista, umbral en x=0, avión hacia +x. Distancias y alturas comprimidas.
gm=mat('gr',(.05,.06,.03),.95)
def zt(x,y):
    f=max(0.,min(1.,(y-300)/900.)); f=f*f*(3-2*f); h=46*math.sin(x*.0023+1.2)*math.sin(y*.0017+.6)+30*math.sin(x*.0051+y*.0034)+14*math.sin(x*.013+2*math.sin(y*.006)); far=max(0.,(y-1500)/2600.); return f*(24+h*.55)+far*far*150*(1+.55*math.sin(x*.0016+2)+.3*math.sin(x*.0043))-.05
xs_=np.concatenate([np.arange(-6000,-1500,150),np.arange(-1500,1500,30),np.arange(1500,6001,150)]); ys_=np.concatenate([np.arange(-700,300,100),np.arange(300,1800,30),np.arange(1800,5200,120)]); nx_=len(xs_); mesh('ter',[(x,y,zt(x,y)) for y in ys_ for x in xs_],[(j*nx_+i,j*nx_+i+1,(j+1)*nx_+i+1,(j+1)*nx_+i) for j in range(len(ys_)-1) for i in range(nx_-1)],gm,True); p,n,t=P(gm); ge=n('ShaderNodeNewGeometry').outputs['Position']
fld=n('ShaderNodeTexVoronoi',{'Vector':ge,'Scale':.0085}); fine=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.35,'Detail':12.,'Roughness':.75}).outputs[0]
base=n.ramp(fine,[(.3,(.030,.046,.014)),(.55,(.052,.085,.028)),(.75,(.098,.112,.044))]); sp_=n('ShaderNodeSeparateXYZ',{0:fld.outputs['Color']}); par=n.ramp(sp_.outputs[0],[(.0,(.45,.75,.40)),(.35,(.95,1.1,.65)),(.6,(2.1,1.65,.85)),(.8,(.6,.9,.5)),(1.,(2.6,2.0,1.05))])
t.links.new(n.mix(1.,base,par,'MULTIPLY'),p.inputs['Base Color']); b=n('ShaderNodeBump',{'Height':n('ShaderNodeTexNoise',{'Vector':ge,'Scale':3.,'Detail':8.}).outputs[0],'Strength':1.,'Distance':.35}); t.links.new(b.outputs[0],p.inputs['Normal']); haze(gm,3400,.78,300); fondo_lejos(7,False)
rw=suelo('asph',False); quad(-6,2800,-30,30,0,rw,'rwy')
for k in(-1,1): quad(0,2700,k*22-.45,k*22+.45,.012,wp)
for x in np.arange(75,2600,50): quad(x,x+30,-.45,.45,.012,wp)
for j in range(12): y=(j-5.5)*3.4; quad(6,36,y-.9,y+.9,.013,wp)
for k in(-1,1): quad(150,195,k*9-3,k*9+3,.013,wp)
quad(400,420,30,900,-.01,rw,'twy')
for i in range(4):
    for s_ in(-1,1): linea([(-46+i*11,s_*20),(-34+i*11,0)],1.1,yp) if 0 else None
balls([(x,k*24.5,.45) for k in(-1,1) for x in range(0,2600,60)],.34,(1,.88,.62),20*K,'bor'); balls([(-1,(j-9.5)*2.6,.45) for j in range(20)],.36,(.05,1,.30),22*K,'umb')
# luces de aproximación: barretas cada 30 m y barra transversal a 300 m
post=mat('post',(.75,.30,.05),.5); L=[]
for i in range(1,11):
    x=-i*30; h=.6+i*.12
    for j in range(-2,3): L.append((x,j*1.4,h)); tube('ps',(x,j*1.4,0),(x,j*1.4,h),.06,post,6)
    if i==10:
        for j in range(-9,10):
            if abs(j)>2: L.append((x,j*1.7,h)); tube('ps',(x,j*1.7,0),(x,j*1.7,h),.06,post,6)
balls(L,.40,(1,.93,.78),30*K,'apr')
# PAPI: cuatro cajas a la izquierda de la pista
for i in range(4): y=38+i*9; box(ora,78,y,.55,1.1,1.7,.42); box(dk,76.85,y,.55,.05,1.3,.26); tube('pp',(78,y,0),(78,y,.3),.12,alu,8)
# antena de la senda (GP) y caseta
tube('gp',(82,-72,0),(82,-72,15),.28,ora,10); [box(wh,81.2,-72,z,.25,1.5,.28) for z in(5.,9.6,14.2)]; box(wh,90,-76,1.4,2.8,2.0,1.4); balls([(82,-72,15.6)],.30,(1,.03,.02),30*K,'ob')
q=np.random.default_rng(11); lf=mat('leaf',(.045,.085,.020),.75); lf2=mat('leaf2',(.085,.095,.022),.75); tk=mat('trunk',(.09,.06,.04),.9); TV=[]
def leaf_tree(k):
    qq=np.random.default_rng(k); V=[];F_=[]; C=[(qq.normal(0,.16),qq.normal(0,.16),qq.uniform(.42,.86),qq.uniform(.14,.25)) for _ in range(9)]
    for i in range(3600):
        cx,cy,cz,r=C[qq.integers(9)]; v=qq.normal(0,1,3); v/=np.linalg.norm(v); r*=qq.uniform(.72,1.05); p_=np.array((cx,cy,cz))+v*r*np.array((1,1,.85)); a=qq.normal(0,1,3); a/=np.linalg.norm(a); b_=np.cross(a,v+.3*qq.normal(0,1,3)); b_/=np.linalg.norm(b_)+1e-6; s_=.021; n0=len(V); V+=[tuple(p_+a*s_),tuple(p_+b_*s_),tuple(p_-a*s_),tuple(p_-b_*s_)]; F_.append((n0,n0+1,n0+2,n0+3))
    o=mesh('lt',V,F_,lf if k%3 else lf2,False); o=o or bpy.context.scene.objects[-1]; o.location=(0,0,-900); TV.append(o)
[leaf_tree(k) for k in range(5)]
def tree(x,y,h):
    o=TV[q.integers(5)].copy(); s.collection.objects.link(o); z=zt(x,y); w_=h*q.uniform(.85,1.3); o.location=(x,y,z); o.scale=(w_,w_,h); o.rotation_euler=(0,0,q.uniform(0,6)); tube('tr',(x,y,z-.3),(x,y,z+h*.5),h*.022,tk,6)
for i in range(3000):   # setos y bosquetes, fuera de la franja
    x=q.uniform(-1700,700); y=q.choice([q.uniform(125,165),q.uniform(330,400),q.uniform(560,700),q.uniform(900,1100),q.uniform(1300,1700)]); 
    if .5+.5*math.sin(x*.011+y*.007)>.30: tree(x,y,q.uniform(6,13))
for i in range(60): x=q.uniform(-420,160); y=q.uniform(-215,-120); (tree(x,y,q.uniform(3,6)) if q.random()<.35 else None)
hs=mat('hs',(.62,.55,.46),.7); rf=mat('rf',(.30,.10,.06),.7)
for i in range(16):
    x=-760+i*37+q.uniform(-9,9); y=470+q.uniform(-60,60); h=q.uniform(3,5); w_=q.uniform(5,9); zz=zt(x,y); box(hs,x,y,zz+h,w_,5,h); loft('tj',[[Vector((x+sx,y-6,zz+h*2)),Vector((x+sx,y,zz+h*2+3.4)),Vector((x+sx,y+6,zz+h*2))] for sx in(-w_-.6,w_+.6)],rf,smooth=False)
    if q.random()<.6: box(lit,x+q.uniform(-3,3),y-5.05,zz+h,.9,.06,.8)
WW,HH=1500,1200
camera((95,-265,62),(-74,0,41),26)
bpy.context.view_layer.update(); M_=cam.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(),x=WW,y=HH)@cam.matrix_world.inverted(); print('PM',[[round(M_[i][j],6) for j in range(4)] for i in(0,1,3)])
