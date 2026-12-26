# -*- coding: utf-8 -*-
"""Cabeceras temáticas ATPL. Uso: cabe.py 010|021m|031|061|070|081|090 dawn|dusk muestras escala%"""
import sys,re,random
SC,mode,SM,ES=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]); src=open('/home/claude/hero3/hero3.py',encoding='utf8').read(); sky_=open('/home/claude/hero3/skyln.py',encoding='utf8').read(); sys.argv=['x','w',mode,'1',SM]
cut=lambda a,b,q=src: q[q.index(a):q.index(b)]
exec(src[:src.index('# ---- cámara')]); random.seed(3); q=np.random.default_rng(4)
c.max_bounces=6; c.transparent_max_bounces=24
CFG=dict(fl=.42,sl=.80,sp=0.,rv=0.); 
if SC in('031','070','010','050'): CFG.update(fl=0.,sl=0.)
if SC=='081': CFG.update(fl=1.,sl=1.,sp=0.)
if SC in('061','062a'): CFG.update(fl=1.,sl=1.)
SZ={'010':(-25,35,14),'031':(-40,-150,16),'061':(8,-60,12),'070':(-20,-60,20),'081':(30,-70,14),'090':(18,-80,12),'050':(30,-120,18),'062p':(-10,-95,16),'msh':(-35,-140,48),'062a':(-10,-95,16),'021m':(-30,-150,18)}[SC]   # acimut del resplandor, del sol-foco y elevación
exec(cut('# ---- cielo','HZ=').replace('SAZ=-30',f'SAZ={SZ[0]}').replace('az=rad(-72)',f'az=rad({SZ[1]})').replace('el=rad(9)',f'el=rad({SZ[2]})')); exec(cut('HZ=','# ---- terreno'))
code=cut('# ---- A320neo','SGN=1').replace('fl,slt=.42,.80',"fl,slt=CFG['fl'],CFG['sl']").replace(".get(pr.text)",".get(pr.text, CFG['sp'] if '/spoiler-' in (pr.text or '') else None)"); exec(code); SGN=1
BZ=1300
exec(cut("tr=mat('tree'","for i in range(1100)",sky_)); exec(cut("wa=mat('wall'","terminal(420",sky_).replace('y=1300;','y=BZ;').replace('y=1320;','y=BZ+20;').replace('y=1200;','y=TWY;').replace('y=BZ; box(wa','y=BZ; box(wa')); TWY=300
lit=lit
a0=None
def plane():
    global a0
    if a0 is None: a0=liner(); a0.location=(0,0,-900); bpy.context.view_layer.update()
    return a0
def park(x,y,hd,z=4.4,p=0,b=0,rm=lambda n:False):
    plane(); e=bpy.data.objects.new('p',None); s.collection.objects.link(e); e.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(rad(hd),4,'Z')@Matrix.Rotation(rad(p),4,'X')@Matrix.Rotation(rad(b),4,'Y')
    for o in a0.children:
        if rm(o.name): continue
        c2=o.copy(); s.collection.objects.link(c2); c2.parent=e; c2.matrix_local=o.matrix_local
    return e
def camera(loc,to,lens,f=0):
    global cam,cd
    cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; cd.clip_end=20000; cd.clip_start=.02; cd.lens=lens; cam.location=loc; cam.rotation_euler=(Vector(loc)-Vector(to)).to_track_quat('Z','Y').to_euler()
    if f: cd.dof.use_dof=True; cd.dof.focus_distance=f; cd.dof.aperture_fstop=2.8
def area(loc,to,e,size,col=(1,1,1),cam_=False):
    l=bpy.data.lights.new('ar','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('ar',l); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(loc)-Vector(to)).to_track_quat('Z','Y').to_euler(); o.visible_camera=cam_; o.visible_glossy=False; return o
def spot(loc,to,e,ang,col=(1,.94,.84)):
    l=bpy.data.lights.new('sp','SPOT'); l.energy=e; l.spot_size=rad(ang); l.spot_blend=.7; l.color=col; l.shadow_soft_size=.2; o=bpy.data.objects.new('sp',l); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(loc)-Vector(to)).to_track_quat('Z','Y').to_euler(); return o
def text(t,loc,size,m,rot=(90,0,0),ext=.004,al='CENTER'):
    cu=bpy.data.curves.new('tx','FONT'); cu.body=t; cu.size=size; cu.extrude=ext; cu.align_x=al; cu.align_y='CENTER'; cu.materials.append(m)
    import glob
    fp=[f for f in glob.glob('/usr/share/fonts/**/*Bold*.ttf',recursive=True) if 'Sans' in f and 'Oblique' not in f and 'Italic' not in f and 'Mono' not in f]
    if fp: cu.font=bpy.data.fonts.load(sorted(fp,key=len)[0],check_existing=True)
    o=bpy.data.objects.new('tx',cu); s.collection.objects.link(o); o.location=loc; o.rotation_euler=tuple(rad(v) for v in rot); return o
def suelo(kind='apron',wet=True):   # losa de hormigón / asfalto con charcos
    m=mat('suelo',(.12,)*3,.5); p,n,t=P(m); ge=n('ShaderNodeNewGeometry').outputs['Position']; sx=n('ShaderNodeSeparateXYZ',{0:ge}); fine=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':9.,'Detail':10.,'Roughness':.8}).outputs[0]; big=n('ShaderNodeTexNoise',{'Vector':ge,'Scale':.10,'Detail':8.,'Roughness':.62}).outputs[0]
    base=[(.3,(.075,.075,.078)),(.7,(.15,.148,.142))] if kind=='apron' else [(.3,(.030,.031,.034)),(.7,(.062,.062,.064))]
    col=n.mix(1.,n.ramp(big,base),n.ramp(fine,[(.25,.7),(.75,1.3)]),'MULTIPLY')
    if kind=='apron':
        for ax in(0,1): col=n.mix(n.m('MULTIPLY',n.m('LESS_THAN',n.m('PINGPONG',sx.outputs[ax],3.),.035 if SC!='msh' else .02),.65),col,(.025,.025,.025))
    t.links.new(col,p.inputs['Base Color']); t.links.new(n.ramp(big,[(.40,.05),(.52,.22),(.66,.45)] if wet else [(.3,.5),(.7,.7)]),p.inputs['Roughness']); b=n('ShaderNodeBump',{'Height':fine,'Strength':.22,'Distance':.010}); t.links.new(b.outputs[0],p.inputs['Normal']); haze(m,1700,.8,150); return m
def linea(pts,w,m,z=.012):   # franja pintada siguiendo puntos
    v=[]; 
    for i,pq in enumerate(pts):
        a=Vector(pts[max(0,i-1)]); b=Vector(pts[min(len(pts)-1,i+1)]); d=(b-a).normalized(); nn=Vector((-d.y,d.x)); v+=[(pq[0]+nn.x*w/2,pq[1]+nn.y*w/2,z),(pq[0]-nn.x*w/2,pq[1]-nn.y*w/2,z)]
    mesh('ln',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(pts)-1)],m,False)
yp=mat('ypaint',(.70,.42,.03),.45); wp=mat('wpaint',(.72,.72,.70),.5); dk=mat('dk',(.05,.05,.055),.4,.5); red=mat('red',(.60,.03,.02),.4); ora=mat('ora',(.85,.20,.03),.4); wh=mat('wh',(.80,.80,.80),.4); alu=mat('alu',(.62,.63,.65),.32,.85); rub=mat('rub',(.02,.02,.022),.8); gls=mat('gls',(.02,.03,.04),.04,0,coat=1.); yel=mat('yel',(.78,.50,.03),.35,0,coat=.5)
def wheel(x,y,z,r,w_,ax='x'): 
    a=(x-w_/2,y,z) if ax=='x' else (x,y-w_/2,z); b=(x+w_/2,y,z) if ax=='x' else (x,y+w_/2,z); tube('wh',a,b,r,rub,24); a2=(x-w_/2-.01,y,z) if ax=='x' else (x,y-w_/2-.01,z); b2=(x+w_/2+.01,y,z) if ax=='x' else (x,y+w_/2+.01,z); tube('wh',a2,b2,r*.55,alu,18)
K=1. if D else 1.6; WW,HH=1760,520; POST={}
def fondo_lejos(seed=7,trees=True):
    qq=np.random.default_rng(seed); em=lambda n,c_:mat(n,(0,0,0),1.,emis=c_,es=1.); HA=((.40,.31,.33),(.27,.225,.235)) if D else ((.050,.036,.060),(.022,.018,.032))
    for yb,h0,am,col in ((5200,190,90,HA[0]),(3800,80,50,HA[1])):
        xs=np.arange(-6000,6001,40.); h=h0+am*(.6*np.sin(xs*.0011+seed)+.35*np.sin(xs*.0031+1)+.15*np.sin(xs*.009+2))+qq.random(len(xs))*h0*.05; n_=len(xs); mesh('r',[(x,yb,-5) for x in xs]+[(x,yb,z) for x,z in zip(xs,h)],[(i,i+1,n_+i+1,n_+i) for i in range(n_-1)],em('h'+str(yb),col),False)
    if trees:
        for i in range(420): tree(qq.uniform(-900,1300),qq.uniform(900,1000),qq.uniform(7,14))
exec(open(f'/home/claude/hero3/esc/{SC}.py',encoding='utf8').read())
s.render.resolution_x,s.render.resolution_y=WW,HH; s.render.resolution_percentage=ES; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if s.render.film_transparent else 'RGB'; s.render.image_settings.color_depth='8'; os.makedirs(OUT+'/cab',exist_ok=True)
import json,time; from bpy_extras.object_utils import world_to_camera_view as wv
bpy.context.view_layer.update(); json.dump({k:[[wv(s,cam,Vector(p))[0],1-wv(s,cam,Vector(p))[1]] for p in v] for k,v in POST.items()},open(f'{OUT}/cab/{SC}-{mode}.json','w'))
s.render.filepath=f'{OUT}/cab/{SC}-{mode}.png'; t0=time.time(); bpy.ops.render.render(write_still=True); print('ESCENA',SC,mode,round(time.time()-t0),'s')
