def out(name,shot=True):
    """une, recalcula normales, hornea oclusión en el color y guarda"""
    for q in PARTS:
        o=q[0]; n=len(o.data.polygons); m=next((v for k,v in DEC.items() if o.name.startswith(k)),0)
        nt=sum(len(p.vertices)-2 for p in o.data.polygons)
        if m and nt>m: mod(o,'DECIMATE',ratio=m/nt)
        print('pieza',o.name,nt,'→',sum(len(p.vertices)-2 for p in o.data.polygons))
        for co,no,cond in CUTS.get(o.name,[]):   # líneas de corte para que las bandas tengan borde limpio
            b=bmesh.new(); b.from_mesh(o.data); g=[f for f in b.faces if cond(f.calc_center_median())]; g=g+list({e for f in g for e in f.edges})+list({v for f in g for v in f.verts}); bmesh.ops.bisect_plane(b,geom=g,plane_co=co,plane_no=no); b.to_mesh(o.data); b.free(); o.data.update()
    PV=[];PN=[];PC=[];PR=[];PI=[];PB=[]; BN={}; off=0; polys=[];allv=[]
    for o,col,rg,bone in PARTS:
        me=o.data; b=len(allv); allv+=[v.co.copy() for v in me.vertices]; polys+=[[b+i for i in p.vertices] for p in me.polygons]
    bv=BVHTree.FromPolygons(allv,polys); 
    H=[]; 
    for i in range(48):
        z=(i+.5)/48; r=math.sqrt(1-z*z); a=i*2.399963; H.append(Vector((r*math.cos(a),r*math.sin(a),z)))
    t=time.time()
    for o,col,rg,bone in PARTS:
        me=o.data; me.calc_loop_triangles(); names={g.index:g.name for g in o.vertex_groups}
        AO=[];BW=[];NN=[]
        for v in me.vertices:
            n=v.normal.normalized(); q=n.to_track_quat('Z','Y'); p=v.co+n*.0025; w=0;h=0
            for d in H:
                w+=d.z; r=bv.ray_cast(p,q@d,.22)
                if r[0] is not None: h+=d.z*(1-(r[3]/.22)**.7)
            AO.append(1-.92*h/w); NN.append(tuple(n))
            if bone: BW.append([(bone,1.)])
            else:
                l=sorted([(names[g.group],g.weight) for g in v.groups if names[g.group] in sk['bones'] and g.weight>.001],key=lambda x:-x[1]); BW.append(l or [('spine01',1.)])
        crisp=o.name in CUTS; seen={}
        for tr in me.loop_triangles:
            fc=col(sum((me.vertices[i].co for i in tr.vertices),Vector())/3,None) if crisp else None; T3=[]
            for i in tr.vertices:
                c=fc or col(me.vertices[i].co,None); k=(i,c)
                if k not in seen: seen[k]=len(PV); PV.append(tuple(me.vertices[i].co)); PN.append(NN[i]); PC.append((*c,AO[i])); PR.append(rg); PB.append(BW[i])
                T3.append(seen[k])
            PI.append(T3)
    print('AO',round(time.time()-t),'s  vértices',len(PV),'triángulos',len(PI))
    import pickle; os.makedirs('/home/claude/mh/out',exist_ok=True); pickle.dump(dict(V=PV,N=PN,C=PC,R=PR,I=PI,B=PB,J={k:tuple(v) for k,v in J.items()},bones={k:(v['parent'],tuple(J[v['head']]),tuple(J[v['tail']])) for k,v in sk['bones'].items()}),open(f'/home/claude/mh/out/{name}.pkl','wb'))
    if shot:
        for o in list(s.collection.objects):
            if o not in [p[0] for p in PARTS]: bpy.data.objects.remove(o)
        [bpy.data.objects.remove(p[0]) for p in PARTS]
        me=bpy.data.meshes.new('f'); me.from_pydata(PV,[],PI); me.normals_split_custom_set_from_vertices(PN); o=bpy.data.objects.new('f',me); s.collection.objects.link(o); at=me.color_attributes.new('c','FLOAT_COLOR','POINT')
        for i,c in enumerate(PC): at.data[i].color=(*c[:3],1)
        [setattr(p,'use_smooth',True) for p in me.polygons]
        m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; at=nt.nodes.new('ShaderNodeVertexColor'); at.layer_name='c'; p=nt.nodes['Principled BSDF']; nt.links.new(at.outputs[0],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.6; me.materials.append(m)
        s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=True; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.6,.75,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
        l=bpy.data.lights.new('s','SUN'); l.energy=4; o=bpy.data.objects.new('s',l); s.collection.objects.link(o); o.rotation_euler=(math.radians(46),0,math.radians(-45))
        cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam; s.view_settings.view_transform='AgX'
        for i,(loc,to,lens,w_,h_) in enumerate((((-1.2,-6,1.3),(0,0,.95),95,620,1000),((-.35,-1.6,1.62),(0,0,1.60),110,620,620))):
            cam.location=loc; cam.rotation_euler=(Vector(loc)-Vector(to)).to_track_quat('Z','Y').to_euler(); cd.lens=lens; s.render.resolution_x,s.render.resolution_y=w_,h_; s.render.filepath=f'/tmp/h{i}.png'; bpy.ops.render.render(write_still=True)
