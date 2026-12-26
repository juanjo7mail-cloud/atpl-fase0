# Fondo de las señales de marshalling (010.05.03): plataforma con marcas y el morro del A320neo de la web en el puesto contiguo.
# El señalero va en (0,0,0); su figura la dibuja marsh.js en vivo con esta misma cámara.
gm=mat('losa',(.2,.2,.2),.85); p,n,t=P(gm); ge=n('ShaderNodeNewGeometry').outputs['Position']; sx=n('ShaderNodeSeparateXYZ',{0:ge})
f1=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':22.,'Detail':8.,'Roughness':.8}).outputs[0]; f2=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.9,'Detail':6.,'Roughness':.65}).outputs[0]; f3=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.23,'Detail':3.}).outputs[0]
k_=1. if D else 1.
col=n.mix(1.,n.ramp(f2,[(.25,(.135,.132,.124)),(.75,(.235,.230,.215))]),n.ramp(f1,[(.25,(.72,.72,.72)),(.75,(1.25,1.25,1.25))]),'MULTIPLY'); col=n.mix(1.,col,n.ramp(f3,[(.35,(.72,.72,.74)),(.6,(1.05,1.05,1.05))]),'MULTIPLY')
for ax,of in((0,2.6),(1,.4)): col=n.mix(n.m('LESS_THAN',n.m('PINGPONG',n.m('ADD',sx.outputs[ax],of),2.6),.022),col,(.035,.035,.035))
t.links.new(col,p.inputs['Base Color']); p.inputs['Specular IOR Level'].default_value=.18; b=n('ShaderNodeBump',{'Height':f1,'Strength':.4,'Distance':.01}); t.links.new(b.outputs[0],p.inputs['Normal']); quad(-200,200,-40,160,0,gm,'losa')
linea([(0,-30),(0,1.2)],.16,yp); linea([(-.55,1.28),(.55,1.28)],.16,yp)                     # guía y barra de parada
for k in(-1,1): linea([(k*5.2,-20),(k*5.2,34)],.12,wp); linea([(k*5.38,-20),(k*5.38,34)],.05,red)
linea([(-60,40),(60,40)],.15,wp)
linea([(7.6,-6),(9.6,10),(10.6,24),(10.8,60)],.16,yp)
park(9.9,52,164)
for x in(-7,-5.6,14.5): loft('cn',[[Vector((x+r*math.cos(a),17+r*math.sin(a),z)) for a in np.linspace(0,2*math.pi,17)[:-1]] for r,z in((.17,.03),(.03,.62))],ora) if 0 else (tube('cn',(x,17,.03),(x,17,.6),.10,ora,14),tube('cb',(x,17,0),(x,17,.04),.2,dk,16),tube('cw',(x,17,.3),(x,17,.42),.105,wh,14))
BZ=95; TWY=70; terminal(-40,120,13)
fondo_lejos()
# luz propia: mediodía despejado o noche con focos de plataforma (sin el tinte del amanecer de las cabeceras)
for o in list(bpy.data.objects):
    if o.type=='LIGHT' and o.data.type=='SUN': bpy.data.objects.remove(o)
w=bpy.data.worlds.new('w2'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; tc=w.node_tree.nodes.new('ShaderNodeTexCoord'); sp=w.node_tree.nodes.new('ShaderNodeSeparateXYZ'); cr=w.node_tree.nodes.new('ShaderNodeValToRGB'); w.node_tree.links.new(tc.outputs['Generated'],sp.inputs[0]); w.node_tree.links.new(sp.outputs[2],cr.inputs[0]); w.node_tree.links.new(cr.outputs[0],bg.inputs[0])
cr.color_ramp.elements[0].color=(.62,.72,.84,1) if D else (.020,.026,.050,1); cr.color_ramp.elements[1].color=(.16,.33,.72,1) if D else (.003,.005,.014,1); cr.color_ramp.elements[1].position=.6; bg.inputs[1].default_value=.55 if D else 1.
if D:
    l=bpy.data.lights.new('sol','SUN'); l.energy=6.5; l.angle=rad(.6); l.color=(1,.95,.87); o=bpy.data.objects.new('sol',l); s.collection.objects.link(o); o.rotation_euler=(rad(46),0,rad(-52))
else:
    for x,y in((-22,20),(20,14),(-6,66),(24,44)): spot((x,y,17),(x*.25,y-(0 if y>40 else 8),0),16000,110,(1,.90,.74))
    spot((-7,-10,9),(0,1,0),1500,45,(.9,.95,1))
s.view_settings.exposure=.35 if D else .3
WW,HH=800,800
camera((0,-7.6,1.55),(0,0,1.245),50); cd.sensor_width=36; cd.lens=36/(2*math.tan(rad(9.6))); cd.dof.use_dof=True; cd.dof.focus_distance=9.; cd.dof.aperture_fstop=2.0
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
if D:
    dr=-(o.matrix_world.to_3x3()@Vector((0,0,-1))); print('RAY',dr,s.ray_cast(dg,Vector((0,0,1)),dr))
