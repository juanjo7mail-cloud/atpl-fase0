# -*- coding: utf-8 -*-
"""Empaqueta las figuras para la web: r3d/marsh.bin + marsh.json (posiciones de 16 bits, 48 huesos)."""
import pickle,numpy as np,json
KEEP=['root','head']+[b+'.'+s for s in 'LR' for b in ('clavicle','shoulder01','upperarm01','lowerarm01','lowerarm02','wrist')+tuple(f'finger{i}-{j}' for i in range(1,6) for j in(1,2,3))]
T=lambda p:[p[0],p[2],-p[1]]
buf=bytearray(); meta={'figs':{}}
def put(a):
    global buf
    while len(buf)%4: buf+=b'\0'
    o=len(buf); buf+=a.tobytes(); return o
for name in('sen','pil'):
    d=pickle.load(open(f'/home/claude/mh/out/{name}.pkl','rb')); par={k:v[0] for k,v in d['bones'].items()}
    def up(b):
        if b in('neck02','neck03'): return 'head'
        if b=='upperarm02.L' or b=='upperarm02.R': return 'upperarm01'+b[-2:]
        while b not in KEEP: b=par[b] or 'root'
        return b
    V=np.array([T(p) for p in d['V']]); N=np.array([T(p) for p in d['N']]); C=np.array(d['C']); lo=V.min(0); sc=(V.max(0)-lo).max(); n=len(V)
    I=np.zeros((n,4),np.uint8); Wt=np.zeros((n,4),np.uint8)
    for i,b in enumerate(d['B']):
        q={}
        for k,w in b:
            if k=='neck01': q['root']=q.get('root',0)+w*.5; q['head']=q.get('head',0)+w*.5; continue
            k=up(k); q[k]=q.get(k,0)+w
        l=sorted(q.items(),key=lambda x:-x[1])[:4]; t=sum(w for _,w in l); a=[round(w/t*255) for _,w in l]; a[0]+=255-sum(a)
        for j,(k,_) in enumerate(l): I[i,j]=KEEP.index(k); Wt[i,j]=a[j]
    # orden de triángulos y vértices por primera aparición
    idx=np.array(d['I']).reshape(-1); m={}; 
    for v in idx: m.setdefault(int(v),len(m))
    order=np.array(list(m)); idx=np.array([m[int(v)] for v in idx],np.uint16); V,N,C,I,Wt=V[order],N[order],C[order],I[order],Wt[order]; R=np.array(d['R'])[order]; n=len(V)
    P=np.zeros((n,4),np.uint16); P[:,:3]=np.round((V-lo)/sc*65535); Nn=np.zeros((n,4),np.int8); Nn[:,:3]=np.round(N*127); grey=np.array([.665,.70,.73]); 
    refl=(np.abs(C[:,:3]-np.array([((int(h,16)/255+.055)/1.055)**2.4 for h in('d5','da','de')])).max(1)<.01); Nn[:,3]=np.where(refl,-127,np.round(R*127))
    Cc=np.zeros((n,4),np.uint8); Cc[:,:3]=np.round(np.sqrt(np.clip(C[:,:3],0,1))*255); Cc[:,3]=np.round(np.clip(C[:,3],0,1)*255)
    meta['figs'][name]=dict(v=n,i=len(idx),lo=[round(float(x),5) for x in lo],sc=round(float(sc),6),o=[put(P),put(Nn),put(Cc),put(I),put(Wt),put(idx)])
b=d['bones']; meta['bones']=[[k]+[round(x,4) for x in T(b[k][1])]+[round(x,4) for x in T(b[k][2])] for k in KEEP]
R='/home/claude/atpl-fase0/r3d/'; open(R+'marsh.bin','wb').write(buf); json.dump(meta,open(R+'marsh.json','w'),separators=(',',':')); print(len(buf),{k:(v['v'],v['i']//3) for k,v in meta['figs'].items()})
