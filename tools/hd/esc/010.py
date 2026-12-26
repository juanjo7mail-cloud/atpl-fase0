quad(-900,1500,-30,1000,0,suelo('asph'),'q'); quad(-6000,6000,1000,6000,-.1,mat('gr',(.05,.06,.03),.95))
gr=mat('grassx',(.06,.08,.03),.95); haze(gr,1500,.8,150); quad(-300,300,8,19,.02,gr)
fondo_lejos(); BZ=330; TWY=235; terminal(-60,520,15); tower(74,52); hangar(330,92,24)
# señales verticales: posición (negra), dirección (amarilla), obligatoria (roja)
def sign(x,w_,t,fm,tm): box(dk,x,15.5,.98,w_/2+.07,.16,.56); box(fm,x,15.32,.98,w_/2,.02,.49); text(t,(x,15.29,.96),.80,tm); [tube('pt',(x+k*w_*.32,15.5,0),(x+k*w_*.32,15.5,.45),.05,dk) for k in(-1,1)]
e_=lambda n,c_,k:mat(n,c_,.4,emis=c_,es=k); YL=e_('YL',(.95,.55,.02),.9 if D else 1.5); BK=mat('BK',(.01,.01,.01),.4); RD=e_('RD',(.72,.015,.01),1. if D else 1.6); WT=e_('WT',(1,1,1),1.1 if D else 2.); YT=e_('YT',(1,.62,.03),1.2 if D else 2.)
sign(4.2,3.3,'09-27',RD,WT); sign(6.5,1.15,'B',BK,YT); 
park(41,86,150); park(88,150,196); park(135,185,190); park(18,190,176)
cv_=[(10-60*math.cos(a),78+60*math.sin(a)-60) for a in np.linspace(0,1.45,40)]
pts=[(-8+.0*i,24+i*4) for i in range(6)]+[(-8+46*(1-math.cos(a)),48+46*math.sin(a)) for a in np.linspace(0,1.5,26)]+[(42+i*6,94.5+i*.4) for i in range(1,40)]; linea(pts,.35,yp)
balls([(x,y,.05) for x,y in pts[::2]],.08,(.05,1,.25),14*K,'eje'); balls([(x,22.5,.35) for x in range(-40,120,7)]+[(x,126,.3) for x in range(-60,240,8)],.09,(.08,.22,1),22*K,'azul')
for x in(20,110,200): tube('po',(x,300,0),(x,300,26),.3,dk); balls([(x-1.5,299,26),(x,299,26),(x+1.5,299,26)],.7,(1,.90,.70),14*K,'mast'); 
spot((60,60,24),(45,95,3),90000*K,70); area((-30,20,25),(45,90,4),9000 if D else 14000,18,(1,.86,.68)); area((90,40,30),(60,110,4),5000 if D else 9000,20,(.75,.85,1))
camera((0,0,2.1),(5.6,30,4.1),30,24); cd.dof.aperture_fstop=3.5
