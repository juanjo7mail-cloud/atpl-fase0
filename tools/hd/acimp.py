"""Lector del formato AC3D (FlightGear) para Blender. Ejes: +Y morro, +Z arriba, -X izquierda."""
import bpy, os, math, re
def read(path):
    L=open(path,errors='ignore').read().split('\n'); i=0; M=[]; out=[]
    def obj(off):
        nonlocal i
        o=dict(name='',tex='',loc=(0,0,0),rot=None,v=[],s=[],crease=45.); typ=L[i].split()[1]; i+=1; tr=None
        while i<len(L):
            t=L[i]; k=t.split(None,1)[0] if t.strip() else ''
            if k=='name': o['name']=t.split(None,1)[1].strip().strip('"'); i+=1
            elif k=='texture': o['tex']=t.split(None,1)[1].strip().strip('"'); i+=1
            elif k=='loc': o['loc']=tuple(map(float,t.split()[1:4])); i+=1
            elif k=='rot': o['rot']=tuple(map(float,t.split()[1:10])); i+=1
            elif k=='crease': o['crease']=float(t.split()[1]); i+=1
            elif k=='data': n=int(t.split()[1]); i+=1; q=0
            
            elif k=='numvert':
                n=int(t.split()[1]); o['v']=[tuple(map(float,L[i+1+j].split()[:3])) for j in range(n)]; i+=n+1
            elif k=='numsurf':
                n=int(t.split()[1]); i+=1
                for _ in range(n):
                    fl=int(L[i].split()[1],16); i+=1; mt=0
                    if L[i].startswith('mat'): mt=int(L[i].split()[1]); i+=1
                    r=int(L[i].split()[1]); i+=1; R=[L[i+j].split() for j in range(r)]; i+=r
                    if fl&15==0 and r>2: o['s'].append((mt,bool(fl&16),bool(fl&32),[(int(a),float(b),float(c)) for a,b,c in R]))
            elif k=='kids':
                n=int(t.split()[1]); i+=1; l=tuple(a+b for a,b in zip(off,o['loc']))
                if o['v']: out.append((o,l))
                for _ in range(n):
                    while not L[i].startswith('OBJECT'): i+=1
                    obj(l)
                return
            else: i+=1
    while i<len(L):
        if L[i].startswith('MATERIAL'): M.append(L[i]); i+=1
        elif L[i].startswith('OBJECT'): obj((0,0,0))
        else: i+=1
    return M,out
def load(path,matf,keep=lambda n:True,coll=None):
    M,out=read(path); R={}
    for o,l in out:
        if not o['s'] or not keep(o['name']): continue
        V=[(-(z+l[2]),-(x+l[0]),y+l[1]) for x,y,z in o['v']]; me=bpy.data.meshes.new(o['name']); F=[[a for a,_,_ in s[3]] for s in o['s']]
        ok=[k for k,f in enumerate(F) if len(set(f))==len(f)]; me.from_pydata(V,[],[F[k] for k in ok]); uv=me.uv_layers.new(name='UV'); q=0
        for k in ok:
            for a,b,c in o['s'][k][3]: uv.data[q].uv=(b,c); q+=1
        me.polygons.foreach_set('use_smooth',[o['s'][k][1] for k in ok]); mats=sorted({o['s'][k][0] for k in ok}); [me.materials.append(matf(o['name'],o['tex'],M[m] if m<len(M) else '')) for m in mats]; me.polygons.foreach_set('material_index',[mats.index(o['s'][k][0]) for k in ok]); me.validate(); me.update()
        try: me.set_sharp_from_angle(angle=math.radians(min(o['crease'],60) if o['crease'] else 45))
        except Exception as e: print(e)
        ob=bpy.data.objects.new(o['name'],me); (coll or bpy.context.scene.collection).objects.link(ob); R[o['name']]=ob
    return R
