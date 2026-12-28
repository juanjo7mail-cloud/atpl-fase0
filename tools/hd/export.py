"""Exporta F-16 y A320neo (FlightGear, GPLv2) al binario del motor r3d: posiciones u16, normales i8, uv u16, índices u16/u32 por pieza."""
import bpy, sys, json, numpy as np; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); import acimp
from mathutils import Vector, Matrix
OUT='/home/claude/atpl-fase0/r3d/'; F='/home/claude/ext/f16/Models/'; A='/home/claude/ext/A320-family/Models/Fuselage/res/'
def go(name,srcs,group,dec={}):
    bpy.ops.wm.read_factory_settings(use_empty=True); mm=bpy.data.materials.new('m'); G={}
    for path,off in srcs:
        for n,o in acimp.load(path,lambda *a:mm).items():
            g=group(n)
            if g: o.location=Vector(o.location)+Vector(off); G.setdefault(g,[]).append(o)
    bpy.context.view_layer.update(); H=[]; buf=bytearray()
    for g,obs in G.items():
        P=[];Nn=[];U=[]; tri=0
        for o in obs:
            r=dec.get(o.name,dec.get(g,1))
            if r<1 and len(o.data.polygons)>150: m=o.modifiers.new('d','DECIMATE'); m.ratio=r; m.use_collapse_triangulate=True
            ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=ev.to_mesh(); me.calc_loop_triangles(); L=len(me.loop_triangles)
            if not L: continue
            li=np.empty(L*3,np.int32); me.loop_triangles.foreach_get('loops',li); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); nr=np.empty(len(me.loops)*3,np.float32); me.corner_normals.foreach_get('vector',nr); nr=nr.reshape(-1,3); uv=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); Mw=np.array(o.matrix_world); P.append(co[vi[li]]@Mw[:3,:3].T+Mw[:3,3]); Nn.append(nr[li]@Mw[:3,:3].T); U.append(uv[li]); tri+=L
        P=np.concatenate(P);Nn=np.concatenate(Nn);U=np.concatenate(U); lo=P.min(0); sc=float((P.max(0)-lo).max()) or 1; ulo=U.min(0); us=float((U.max(0)-ulo).max()) or 1
        q=np.concatenate([np.round((P-lo)/sc*65535),np.round(Nn*63)*2,np.round((U-ulo)/us*65535)],1).astype(np.int32); u,ix=np.unique(q,axis=0,return_inverse=True); ix=ix.reshape(-1); t=ix.reshape(-1,3); t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
        o0=len(buf)
        def put(a):
            buf.extend(a.tobytes()); buf.extend(b'\0'*(-len(buf)%4))
        big=len(u)>65535; put(u[:,:3].astype(np.uint16)); put(u[:,3:6].astype(np.int8)); put(u[:,6:].astype(np.uint16)); put(t.astype(np.uint32 if big else np.uint16)); H.append(dict(n=g,v=len(u),i=int(t.size),off=o0,lo=[round(float(x),5) for x in lo],sc=round(sc,5),ul=[round(float(x),5) for x in ulo],us=round(us,5),b=int(big))); print(name,g,len(u),t.size//3)
    open(OUT+name+'.bin','wb').write(buf); json.dump(H,open(OUT+name+'.json','w'),separators=(',',':')); print(name,len(buf))
def gf(n):
    if n in('ExternalFlame','InternalFlame','Chute','NozzleRing') or any(k in n for k in('Logo','logo','Band','Rect','Inside','RNLAF','Station','Fan','Poly','Link16','ArresterHook','FlashLight','springFast','Torus','paper','mount','patch','Open')): return None
    if n in('Rudder.001','Rudder.002','Rudder.004','Rudder.005','Rudder.006'): return None
    if n.startswith(('L-','LL-','LR-')) or n in('hand','hand.001','thumb','thumb.001','bag','life-jacket','helmet','eye-balls','disk','disk.001','object','cylinder','cylinder.001'): return 'visor' if n=='L-visor' else 'casco' if n in('helmet',) else 'piloto'
    if n.startswith('Canopy') and 'Outside' in n: return 'glass'
    if 'Light' in n and 'Rudder' not in n: return None
    if 'Strut' in n or 'Tire' in n: return 'tren'
    if n in('Turbine','InNozzleR') : return 'turb' if n=='Turbine' else 'tobi'
    if n.startswith('NozzlePetal'): return 'tob'
    if n in('ExternalRightMainDoor','ExternalLeftMainDoor','ExternalFrontGearDoor','InternalFrontGearDoor','BoxRight','BoxLeft','Box'): return 'pozo' if n.startswith('Box') else 'comp'
    return 'piel'
def ga(n):
    if n in('WingtipFence','Rat','Windsheild') or 'Inner' in n or 'Placard' in n or 'Cable' in n or 'Spinning' in n or 'Reverser' in n and 'Inner' in n: return 'glass' if n=='Windsheild' else None
    if 'LEAP' in n: return 'mot'
    if n.startswith(('MLG','NLG','SideStay','Side')): return 'tren'
    return 'piel' if n in PIEL else None
def tx(p):
    M,o=acimp.read(p); return {x['name'] for x,_ in o if x['tex'].endswith('Fuse-Main.png')}
PIEL=tx(A+'A320-216.ac')
if __name__=='__main__':
    go('f16',[(F+'f16.ac',(0,0,0)),(F+'pilot_externalview.ac',(0,0,0)),(F+'nozzle-GE.ac',(-1.482,3.32,1.253))],gf,{'piloto':.22,'visor':.4})
    go('a320',[(A+'A320-216.ac',(0,0,0)),(A+'CFMLEAP1A.ac',(0,0,0))],ga,{'tren':.25,'mot':.7,'Sharklet':.4})
