# deshielo en rampa: cielo cubierto, nieve en el suelo y cayendo
W.node_tree.nodes.clear(); n=N(W.node_tree); z=n.m('MAXIMUM',n('ShaderNodeSeparateXYZ',{0:n('ShaderNodeTexCoord').outputs['Generated']}).outputs[2],0.); n('ShaderNodeOutputWorld',{'Surface':n('ShaderNodeBackground',{'Color':n.ramp(z,[(0,(.62,.66,.74)),(.25,(.40,.46,.56)),(1,(.28,.34,.44))] if D else [(0,(.075,.085,.12)),(.25,(.030,.040,.065)),(1,(.012,.018,.035))]),'Strength':.85 if D else .8}).outputs[0]})
bpy.data.objects['sun'].hide_render=True; HZ=(.55,.60,.68) if D else (.060,.070,.10)
sn=mat('nieve',(.80,.82,.86),.75); p,n,t=P(sn); ge=n('ShaderNodeNewGeometry').outputs['Position']; big=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.16,'Detail':9.,'Roughness':.62}).outputs[0]; mp=n('ShaderNodeMapping',{0:ge}); mp.inputs['Scale'].default_value=(1.4,.05,1); mp.inputs['Rotation'].default_value=(0,0,rad(14)); st_=n('ShaderNodeTexNoise',{'Vector':mp.outputs[0],'Scale':1.2,'Detail':5.}).outputs[0]
mk_=n.m('ADD',n.m('MULTIPLY',big,.62),n.m('MULTIPLY',st_,.38)); t.links.new(n.ramp(mk_,[(.40,(.045,.048,.055)),(.50,(.42,.44,.48)),(.60,(.80,.83,.88))]),p.inputs['Base Color']); t.links.new(n.ramp(mk_,[(.40,.08),(.55,.8)]),p.inputs['Roughness']); b=n('ShaderNodeBump',{'Height':mk_,'Strength':.7,'Distance':.12}); t.links.new(b.outputs[0],p.inputs['Normal']); haze(sn,230,.96,35); quad(-1500,1500,-40,3000,0,sn,'q')
BZ=190; TWY=170; [haze(m_,170,.95,30) for m_ in(wa,wd,lit,gx,dk,wh,yel,red,alu,tr)]
terminal(-170,360,15); tower(-52,46); hangar(150,84,22)
park(3.5,38,-128)
for m_ in bpy.data.materials:
    if m_.name.startswith('A_'): haze(m_,260,.9,35)
# camión de deshielo con pluma y cesta
snowtop=mat('nv2',(.85,.87,.90),.8)
def truck(x,y,hd,bh,br):
    prev=set(bpy.data.objects); box(dk,0,0,.75,1.15,3.9,.16); [wheel(k*1.1,j,.52,.52,.36) for k in(-1,1) for j in(-2.6,-1.4,2.7)]; box(wh,0,3.0,1.75,1.2,.95,.85); box(gls,0,3.6,2.05,1.08,.38,.38); box(red,0,-.9,1.75,1.18,2.55,.82); box(wh,0,-.9,2.62,1.18,2.55,.05); box(yel,0,-.9,1.35,1.20,2.57,.08); [balls([(k*.85,3.97,1.2)],.12,(1,.93,.8),40*K,'faro') for k in(-1,1)]; tube('rot',(0,3.0,2.6),(0,3.0,2.8),.10,mat('amb2',(1,.5,.02),.3,emis=(1,.42,.02),es=30),12)
    a=Vector((0,-2.6,2.7)); b_=a+Vector((br*.35,2.2,bh-3.2)); c_=b_+Vector((br*.65,2.0,1.1)); tube('pl',a,b_,.19,yel,10); tube('pl',b_,c_,.14,yel,10); box(red,c_.x,c_.y,c_.z+.1,.62,.62,.55); box(gls,c_.x,c_.y,c_.z+.98,.60,.60,.40); box(red,c_.x,c_.y,c_.z+1.42,.66,.66,.05); nz_=c_+Vector((.65,.35,.35))
    MM=Matrix.Translation((x,y,0))@Matrix.Rotation(rad(hd),4,'Z')
    for o in set(bpy.data.objects)-prev:
        if o.location.z>-100: o.matrix_world=MM@o.matrix_world
    return MM@nz_
nz1=truck(-6.5,24.5,-62,5.6,2.6); nz2=truck(21,52,120,8.,3.)
wing=Vector((nz1.x+7.5,nz1.y+4.2,3.5)); POST['noz']=[tuple(nz1),tuple(wing)]
for y_,x_ in((70,-22),(70,30),(120,5)): tube('po',(x_,y_,0),(x_,y_,17),.22,dk); balls([(x_+k,y_-.5,17) for k in(-1.1,0,1.1)],.42,(1,.93,.80),14*K,'mast'); spot((x_,y_-1,16.5),(4,36,2),30000*K if D else 60000,85,(1,.94,.84))
area((-16,8,12),(3,34,3),2600 if D else 2200,9,(.86,.92,1)); spot(tuple(nz1+Vector((-1,-1,1.6))),tuple(wing),2500*K,50)
# copos
cp=[]; fm=mat('copo',(.9,.92,.95),.8,emis=(.8,.86,.95),es=.35 if D else .22); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); fb=bpy.context.object; fb.data.materials.append(fm); fb.location=(0,0,-900)
for i in range(3200):
    y=3+38*q.random()**1.4; x=(q.random()-.5)*y*1.5+1; z=q.random()*(3+y*.40); o=fb.copy(); s.collection.objects.link(o); o.location=(x,y,z); r=.004+.006*q.random()+y*.0004; o.scale=(r,r,r*1.6); o.visible_shadow=False
camera((-3.2,.5,2.5),(-7.2,30,4.6),27,30); cd.dof.aperture_fstop=1.8
