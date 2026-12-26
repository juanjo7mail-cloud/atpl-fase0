quad(-6000,6000,-60,7000,-.05,None or mat('gr',(.05,.06,.03),.95)); gm=bpy.data.materials['gr']; p,n,t=P(gm); ge=n('ShaderNodeNewGeometry').outputs['Position']; t.links.new(n.ramp(n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.35,'Detail':12.,'Roughness':.75}).outputs[0],[(.3,(.030,.042,.014)),(.55,(.075,.085,.03)),(.75,(.16,.13,.06))]),p.inputs['Base Color']); b=n('ShaderNodeBump',{'Height':n('ShaderNodeTexNoise',{'Vector':ge,'Scale':5.,'Detail':8.}).outputs[0],'Strength':1.,'Distance':.3}); t.links.new(b.outputs[0],p.inputs['Normal']); haze(gm,1700,.85,150); fondo_lejos()
RX=26.; rw=suelo('asph'); quad(RX-30,RX+30,78,2700,0,rw,'rwy')
for k in(-1,1): quad(RX+k*22-.45,RX+k*22+.45,95,2650,.012,wp)
for y in np.arange(150,2600,50): quad(RX-.45,RX+.45,y,y+30,.012,wp)
for j in range(12): x=RX+(j-5.5)*3.4; quad(x-.9,x+.9,101,131,.013,wp)
balls([(RX+k*24.5,y,.4) for k in(-1,1) for y in range(95,2600,60)],.17,(1,.62,.16),26*K,'bor'); balls([(RX+(j-7.5)*3.,93,.35) for j in range(16)],.15,(1,.04,.02),26*K,'fin'); balls([(RX,y,.05) for y in range(110,1500,30)],.12,(1,.05,.03),18*K,'eje')
# LOCALIZER: fila de antenas log-periódicas mirando a la pista, vista por detrás
def lpda(x,y):
    tube('m',(x,y,0),(x,y,2.35),.055,ora,10); box(wh,x,y,.25,.16,.16,.25); tube('b',(x,y-1.2,2.4),(x,y+1.5,2.4),.05,ora,8); tube('b',(x,y-1.0,2.2),(x,y+1.4,2.2),.035,wh,8); tube('s',(x,y,1.5),(x,y+.9,2.2),.03,ora,6)
    for i in range(8): yy=y-1.05+i*.33; w_=.95-.085*i; tube('e',(x-w_,yy,2.4),(x+w_,yy,2.4),.021,wh if i%2 else ora,6)
for i in range(14): lpda(RX-1.0+(i-6.5)*2.35,34)
tube('viga',(RX-22,34,.55),(RX+12,34,.55),.05,alu,8); box(wh,RX+18,40,1.25,2.6,1.5,1.25); box(ora,RX+18,40,2.6,2.75,1.65,.10); box(dk,RX+17,38.45,1.0,.5,.05,.95); tube('an',(RX+20,40,2.6),(RX+20,40,5.5),.03,alu,6); balls([(RX-21,34,2.75),(RX+11,34,2.75),(RX+20,40,5.6)],.11,(1,.03,.02),40*K,'obs')
# DVOR: contraantena elevada con corona de antenas
VX,VY=58,92; dd=[(VX+13*math.cos(a),VY+13*math.sin(a)) for a in np.linspace(0,6.283,48,endpoint=False)]
loft('ca',[[Vector((VX+r*math.cos(a),VY+r*math.sin(a),z)) for a in np.linspace(0,6.283,56,endpoint=False)] for z,r in((4.1,15.),(4.25,15.))],alu); [tube('p',(VX+r*math.cos(a),VY+r*math.sin(a),0),(VX+r*math.cos(a),VY+r*math.sin(a),4.1),.11,wh,8) for r,n_ in((14,14),(7,8)) for a in np.linspace(0,6.283,n_,endpoint=False)]
[tube('a',(x,y,4.25),(x,y,5.35),.13,wh,8) for x,y in dd]; loft('rad',[[Vector((VX+r*math.cos(a),VY+r*math.sin(a),z)) for a in np.linspace(0,6.283,24,endpoint=False)] for z,r in((4.25,.75),(5.5,.75),(6.2,.45),(6.4,.05))],wh); box(wh,VX,VY,1.4,3,2.4,1.4); balls([(VX,VY,6.6)],.13,(1,.03,.02),40*K,'obs2')
AP=(RX+4,150,17.); park(*AP,180,z=AP[2],p=3) if 0 else park(AP[0],AP[1],183,AP[2],3.,1.5)
M_=Matrix.Translation(AP)@Matrix.Rotation(rad(183),4,'Z')@Matrix.Rotation(rad(3),4,'X'); LL=[M_@Vector(v_) for v_ in((-2.75,4.6,-1.55),(2.75,4.6,-1.55),(0,14.2,-2.55))]; balls([tuple(v_) for v_ in LL],.17,(1,.96,.88),40*K,'land'); POST['land']=[tuple(v_) for v_ in LL]
area((RX-30,150,60),AP,60000 if D else 70000,40,(1,.80,.62)); area((RX-22,8,14),(RX-4,34,1.5),2600 if D else 3600,8,(1,.86,.70))
camera((RX-16.,16,3.1),(RX-14.5,60,4.9),30,30)
