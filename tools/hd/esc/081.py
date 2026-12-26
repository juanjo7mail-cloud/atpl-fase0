# ala en flecha desde la cabina de pasaje: flaps y slats fuera, sharklet y torbellinos. Fondo: mar de nubes (se compone después)
e=park(0,0,0,z=0.); s.render.film_transparent=True
def cinta(pts,w0,w1,al,nm):   # filamento de condensación
    m=bpy.data.materials.new(nm); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); n=N(t); g=n('ShaderNodeTexCoord').outputs['Generated']; lw=n('ShaderNodeLayerWeight',{0:.35}); nz=n('ShaderNodeTexNoise',{'Vector':n('ShaderNodeNewGeometry').outputs['Position'],'Scale':1.6,'Detail':6.}); f=n.m('MULTIPLY',n.m('POWER',n.m('SUBTRACT',1.,lw.outputs[1]),2.2),n.m('MULTIPLY',n.ramp(nz.outputs[0],[(.25,.35),(.65,1.)]),al)); em=n('ShaderNodeEmission',{'Color':(1,.90,.82,1) if D else (.55,.50,.60,1),'Strength':.95 if D else .55}); n('ShaderNodeOutputMaterial',{'Surface':n('ShaderNodeMixShader',{0:f,1:n('ShaderNodeBsdfTransparent').outputs[0],2:em.outputs[0]}).outputs[0]})
    k=len(pts); sec=[]
    for i,p_ in enumerate(pts): r=w0+(w1-w0)*i/(k-1); sec.append([Vector(p_)+Vector((r*math.cos(a),0,r*math.sin(a))) for a in np.linspace(0,6.283,20,endpoint=False)])
    o=loft(nm,sec,m,cap=False); o.visible_shadow=False
# puntas: sharklet y borde exterior del flap
cinta([(17.86+.05*math.sin(i*.5)-.02*i,-4.42-i*1.1,2.56-.03*i) for i in range(40)],.03,.42,.85,'v1'); cinta([(12.3+.12*math.sin(i*.6+1)+.01*i,-2.9-i*1.1,-.35-.05*i) for i in range(40)],.04,.50,.60,'v2')
area((26,-22,14),(9,-1,0),6500 if D else 3800,14,(1,.80,.60)); area((4,-14,10),(9,-1,0),1500 if D else 1100,8,(.80,.88,1))
camera((2.35,-8.6,1.75),(9.6,-.6,.28),26)
