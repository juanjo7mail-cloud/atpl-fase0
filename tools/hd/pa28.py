# PA-28-161 Warrior II · modelo exterior de FlightGear PA28-Warrior (GPLv2, IDG) con librea propia
sys.path.insert(0,'/home/claude/hero3'); import acimp
PM='/home/claude/ext/PA28-Warrior/Models/'
def warrior():
    C={}
    def body():
        m=mat('paint',(.8,)*3,.22,0,coat=1.); p,n,t=P(m); T=n('ShaderNodeTexImage',{},image=bpy.data.images.load('/home/claude/hero3/pa28.png')); ob=n('ShaderNodeTexCoord').outputs['Object']; dn=n('ShaderNodeTexNoise',{'Vector':ob,'Scale':3.2,'Detail':8.,'Roughness':.7}); c=n.mix(.45,T.outputs[0],n.mix(1.,T.outputs[0],n.ramp(dn.outputs[0],[(.32,.82),(.62,1.)]),'MULTIPLY')); t.links.new(c,p.inputs['Base Color']); t.links.new(n.ramp(dn.outputs[0],[(.3,.34),(.7,.18)]),p.inputs['Roughness']); p.inputs['Coat Roughness'].default_value=.05
        w_=n('ShaderNodeTexNoise',{'Vector':ob,'Scale':5.,'Detail':2.}); bw=n('ShaderNodeRGBToBW',{0:T.outputs[0]}); b1=n('ShaderNodeBump',{'Height':w_.outputs[0],'Strength':.12,'Distance':.004}); t.links.new(b1.outputs[0],p.inputs['Normal']); return m
    def mf(name,tex,ml):
        t=tex.split('/')[-1]
        if name in('windows','window.doorF'):
            if 'gl' not in C:
                m=mat('glz',(.015,.02,.025),.02,0,coat=1.); p,n,tt=P(m); p.inputs['Alpha'].default_value=.42; p.inputs['Specular IOR Level'].default_value=.9; C['gl']=m
            return C['gl']
        if t=='PA28-WarriorII.png':
            k='tyre' if name.startswith('Wheel') else 'gear' if name.startswith('gear') and 'fairing' not in name else 'b'
            if k not in C:
                if k=='b': C[k]=body()
                else:
                    m=mat(k,(.5,)*3,.75 if k=='tyre' else .35,0. if k=='tyre' else .5); p,n,tt=P(m); T=n('ShaderNodeTexImage',{},image=bpy.data.images.load('/home/claude/hero3/pa28.png',check_existing=True)); tt.links.new(T.outputs[0],p.inputs['Base Color']); C[k]=m
            return C[k]
        if t in('interior.png','panel.png','panel-parts.png'):
            if t not in C: m=mat(t,(.5,)*3,.8); p,n,tt=P(m); T=n('ShaderNodeTexImage',{},image=bpy.data.images.load(PM+t)); tt.links.new(T.outputs[0],p.inputs['Base Color']); C[t]=m
            return C[t]
        k=ml[-70:]; q=ml.split(); rgb=tuple(float(x)**2.2 for x in q[q.index('rgb')+1:q.index('rgb')+4]) if 'rgb' in q else (.3,)*3
        if k not in C: C[k]=mat(k,rgb,.35)
        return C[k]
    keep=lambda n: n not in('propblur','propdisc','Propeller') and not re.match(r'(annun|Plane|placard|AP|dg|compass|screws|Rudder?Trim|cabin|carb|defrost|mixture|throttle|Fuel|paneldim|avionics|Friction|Parking)',n)
    Rr=acimp.load(PM+'PA28-161.ac',mf,keep); e=bpy.data.objects.new('pa',None); s.collection.objects.link(e)
    # despegue: 10° de flap
    for o in Rr.values(): o.parent=e
    for n_ in('LeftFlap','RightFlap'):
        a_=Vector((0,.25,-.38)); Rr[n_].matrix_world=Matrix.Translation(a_)@Matrix.Rotation(rad(12),4,'X')@Matrix.Translation(-a_)
    if not D:   # luz tenue de cabina
        l=bpy.data.lights.new('cab','POINT'); l.energy=3.; l.color=(1,.62,.34); l.shadow_soft_size=.15; o=bpy.data.objects.new('cab',l); s.collection.objects.link(o); o.location=(0,.9,.55); o.parent=e
    return e
