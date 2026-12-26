quad(-600,900,-40,1000,0,suelo('apron'),'q'); quad(-6000,6000,1000,6000,-.1,mat('gr',(.05,.06,.03),.95)); fondo_lejos(); BZ=210; TWY=260; terminal(-200,420,15); tower(-30,46)
# avión visto por estribor, bodega delantera abierta
A0=park(9.5,31,-78); M_=A0.matrix_world; W_=lambda x,y,z: M_@Vector((x,y,z))
print('PUERTA',[tuple(round(v,2) for v in W_(*p_)) for p_ in((1.95,9.2,-2.1),(1.95,7.3,-2.1))])
hd=rad(-78); ux=Vector((math.sin(-hd),math.cos(hd),0)); 
e=bpy.data.objects.new('carga',None); s.collection.objects.link(e); L0=len(bpy.data.objects); prev=set(bpy.data.objects)
# coordenadas locales: x hacia fuera del costado de estribor, y a lo largo del avión, z desde el suelo
Yd=8.3; hole=mat('hole',(.03,.028,.025),.8); box(hole,1.80,Yd,2.55,.16,.95,.66); lm=mat('lm',(1,.8,.5),.5,emis=(1,.82,.58),es=2.2); box(lm,1.86,Yd,3.17,.10,.7,.02)
for k in(-1,1): box(alu,1.97,Yd+k*.98,2.55,.03,.04,.68)
box(wh,2.55,Yd,3.62,.75,.93,.04)   # puerta abierta hacia arriba
def uld(x,y,z,t='AKH 2051 SBF'):
    w_=.76; l_=.98; h_=1.12; sec=lambda xx:[(xx,y-l_,z+.02),(xx,y+l_*.62,z+.02),(xx,y+l_,z+.42),(xx,y+l_,z+h_),(xx,y-l_,z+h_)]; loft('uld',[sec(x-w_),sec(x+w_)],alu,smooth=False)
    for k in(-w_,w_):
        for yy in(-l_+.03,0,l_*.6): box(wh,x+k,y+yy,z+h_/2+.05,.02,.035,h_/2-.05)
        box(wh,x+k,y,z+h_-.03,.02,l_,.03); box(wh,x+k,y-.2,z+.05,.02,l_*.8,.03)
    text(t,(x+w_+.03,y-.45,z+.72),.17,mat('navy',(.02,.06,.22),.5),(90,0,90))
# plataforma elevadora: puente + plataforma principal, tijeras, barandillas, cabina
def plat(x,y,z,a,b):
    box(yel,x,y,z-.14,a,b,.13); 
    for i in range(int(a*2/.22)): tube('rod',(x-a+.12+i*.22,y-b+.1,z+.02),(x-a+.12+i*.22,y+b-.1,z+.02),.045,alu,10)
def scis(x,y,z0,z1,a):
    for k in(-1,1): box_=[(x-a,y+k*.95,z0),(x+a,y+k*.95,z1)]; tube('sc',*box_,.075,dk,8); tube('sc',(x+a,y+k*.95,z0),(x-a,y+k*.95,z1),.075,dk,8)
zf=1.96; plat(3.35,Yd,zf,1.1,1.25); scis(3.35,Yd,.65,zf-.25,.85); plat(6.4,Yd,zf-.0,1.75,1.3); scis(6.4,Yd,.65,zf-.25,1.4)
box(yel,5.3,Yd,.55,3.2,1.32,.20); [wheel(x,Yd+k*1.25,.38,.38,.3,'y') for x in(2.9,7.6) for k in(-1,1)]
for x in np.linspace(2.4,8.0,8): tube('rl',(x,Yd-1.42,zf-.1),(x,Yd-1.42,zf+1.05),.028,yel,8)
for z in(zf+.55,zf+1.05): tube('rl',(2.4,Yd-1.42,z),(8.0,Yd-1.42,z),.028,yel,8)
box(yel,3.1,Yd+1.75,zf+.25,.5,.42,.55); box(gls,3.1,Yd+1.76,zf+1.1,.47,.40,.34); box(yel,3.1,Yd+1.75,zf+1.48,.54,.46,.04); tube('rot',(3.1,Yd+1.75,zf+1.5),(3.1,Yd+1.75,zf+1.68),.07,mat('amb',(1,.5,.02),.3,emis=(1,.45,.02),es=12),12)
uld(3.2,Yd,zf+.05); uld(6.2,Yd,zf+.05,'AKH 4417 SBF')
# tren de carros con contenedores y tractor
for i in range(3):
    x=11.6+i*0; y=Yd-2.6-i*2.9; box(dk,x,y,.42,.85,1.2,.06); [wheel(x+k*.8,y+j*.8,.2,.2,.14) for k in(-1,1) for j in(-1,1)]; uld(x,y,.50,('AKH 1180 SBF','AKH 3302 SBF','AKH 2764 SBF')[i]); tube('br',(x,y+1.2,.4),(x,y+1.75,.4),.035,dk,6)
y=Yd+2.2; box(wh,11.6,y,.62,.68,1.15,.30); box(wh,11.6,y-.15,1.75,.6,.6,.04); [tube('p',(11.6+a*.55,y-.15+b*.55,.9),(11.6+a*.55,y-.15+b*.55,1.75),.03,dk,6) for a in(-1,1) for b in(-1,1)]; [wheel(11.6+k*.62,y+j*.75,.3,.3,.2) for k in(-1,1) for j in(-1,1)]
for x_,y_ in((2.6,15.2),(2.6,-1.5),(9.5,14.5)): loft('cono',[[(x_+r*math.cos(a),y_+r*math.sin(a),z) for a in np.linspace(0,6.283,16,endpoint=False)] for z,r in((0,.19),(.7,.035))],ora)
MM=Matrix.Translation((M_.translation.x,M_.translation.y,0))@Matrix.Rotation(rad(-78),4,'Z')
for o in set(bpy.data.objects)-prev:
    if o.location.z>-100: o.matrix_world=MM@o.matrix_world
P_=MM@Vector((6,Yd,2)); area((P_.x-14,P_.y-22,16),P_,5200 if D else 7000,9,(1,.88,.74)); area((P_.x+18,P_.y-10,18),P_,2600 if D else 3800,10,(.80,.88,1))
for x in(-20,60): tube('po',(x,120,0),(x,120,22),.3,dk); balls([(x+k,119,22) for k in(-1.5,0,1.5)],.45,(1,.9,.7),12*K,'mast')
camera((P_.x+10.,P_.y-21,2.9),(P_.x-7.6,P_.y+2,3.2),32,24)
